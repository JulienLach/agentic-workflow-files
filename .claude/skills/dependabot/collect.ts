// Inventaire des PR Dependabot ouvertes du repo courant, avec les signaux de risque que Dependabot n'affiche pas.
// Lecture seule : aucun paquet installé, aucune PR modifiée. Usage : node collect.ts   (dans un repo cloné, gh connecté)
import { execFileSync } from "node:child_process";

const REGISTRY = "https://registry.npmjs.org";
const MIN_AGE_DAYS = 7;
const DAY_MS = 86_400_000;
const MAX_BUFFER = 256 * 1024 * 1024;
const BOT_EMAIL = /dependabot\[bot\]@users\.noreply\.github\.com$/;
// Seuls fichiers qu'une PR Dependabot a une raison de toucher
const EXPECTED_FILE =
    /(^|\/)(package(-lock)?\.json|npm-shrinkwrap\.json|[^/]*dockerfile[^/]*|(docker-)?compose[^/]*\.ya?ml)$|^\.github\/workflows\/[^/]+\.ya?ml$/i;

type LockEntry = { version?: string; resolved?: string; hasInstallScript?: boolean; dev?: boolean; link?: boolean };
type Manifest = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
type Change = { name: string; from: string | null; to: string; entry: LockEntry; installScriptAdded: boolean };
type NpmVersion = { _npmUser?: { name: string }; dist?: { attestations?: unknown }; deprecated?: string; engines?: { node?: string } };
type NpmPackage = { time: Record<string, string>; versions: Record<string, NpmVersion> };
type PullRequest = {
    number: number; title: string; url: string; baseRefName: string; headRefOid: string; mergeable: string;
    isCrossRepository: boolean; files: { path: string }[]; statusCheckRollup: { conclusion?: string; state?: string }[];
};

const run = (command: string, args: string[]): string =>
    execFileSync(command, args, { encoding: "utf8", maxBuffer: MAX_BUFFER, stdio: ["ignore", "pipe", "pipe"] });

function readJson<T>(commit: string, path: string): T | null {
    try {
        return JSON.parse(run("git", ["show", `${commit}:${path}`])) as T;
    } catch {
        return null; // fichier absent de ce commit
    }
}

const packageName = (path: string): string => path.slice(path.lastIndexOf("node_modules/") + "node_modules/".length);

function lockChanges(base: string, head: string, path: string): Change[] {
    const before = readJson<{ packages?: Record<string, LockEntry> }>(base, path)?.packages ?? {};
    const after = readJson<{ packages?: Record<string, LockEntry> }>(head, path)?.packages ?? {};
    const changes = new Map<string, Change>();
    for (const [key, entry] of Object.entries(after)) {
        if (!key.includes("node_modules/") || entry.link || !entry.version) continue;
        const old = before[key];
        if (old?.version === entry.version && old.resolved === entry.resolved) continue;
        const name = packageName(key);
        changes.set(`${name}@${entry.version}`, {
            name, from: old?.version ?? null, to: entry.version, entry,
            installScriptAdded: Boolean(entry.hasInstallScript) && !old?.hasInstallScript,
        });
    }
    return [...changes.values()];
}

const npmCache = new Map<string, Promise<NpmPackage | null>>();
function npmPackage(name: string): Promise<NpmPackage | null> {
    const cached = npmCache.get(name);
    if (cached) return cached;
    const request = fetch(`${REGISTRY}/${name.replace("/", "%2F")}`, { signal: AbortSignal.timeout(20_000) })
        .then(async (response) => (response.ok ? ((await response.json()) as NpmPackage) : null))
        .catch(() => null);
    npmCache.set(name, request);
    return request;
}

// 0.x : un changement de mineure peut casser, comme une majeure (semver)
function level(from: string | null, to: string): string {
    if (!from) return "nouveau";
    const [a, b] = [from, to].map((version) => version.split(/[-+]/)[0]!.split(".").map(Number));
    if (a![0] !== b![0]) return "MAJEURE";
    if (a![1] !== b![1]) return a![0] === 0 ? "MAJEURE (0.x)" : "mineure";
    return "patch";
}

async function signals(change: Change): Promise<string[]> {
    const alerts: string[] = [];
    if (change.entry.resolved && !change.entry.resolved.startsWith(`${REGISTRY}/`)) {
        alerts.push(`téléchargé hors du registre npm : ${change.entry.resolved}`);
    }
    if (change.installScriptAdded) alerts.push("script d'installation ajouté");
    const info = await npmPackage(change.name);
    const next = info?.versions[change.to];
    if (!info || !next) return [...alerts, "version introuvable sur npm (retirée, privée ou npm injoignable)"];
    const ageDays = Math.floor((Date.now() - Date.parse(info.time[change.to]!)) / DAY_MS);
    if (ageDays < MIN_AGE_DAYS) alerts.push(`publiée il y a ${ageDays} j (< ${MIN_AGE_DAYS})`);
    if (next.deprecated) alerts.push(`dépréciée : ${next.deprecated}`);
    const previous = change.from ? info.versions[change.from] : undefined;
    if (previous?._npmUser && next._npmUser && previous._npmUser.name !== next._npmUser.name) {
        alerts.push(`éditeur npm différent : ${previous._npmUser.name} -> ${next._npmUser.name}`);
    }
    if (previous?.dist?.attestations && !next.dist?.attestations) alerts.push("attestation de provenance perdue");
    if (next.engines?.node && next.engines.node !== previous?.engines?.node) alerts.push(`Node requis : ${next.engines.node}`);
    return alerts;
}

function integrity(pr: PullRequest, base: string): string[] {
    const alerts: string[] = [];
    if (pr.isCrossRepository) alerts.push("PR venue d'un fork");
    for (const line of run("git", ["log", "--no-merges", "--format=%h %ae", `${base}..${pr.headRefOid}`]).trim().split("\n")) {
        if (!line) continue;
        // L'email d'un auteur se falsifie, la signature vérifiée par GitHub non
        const sha = line.split(" ")[0]!;
        const verified = run("gh", ["api", `repos/{owner}/{repo}/commits/${sha}`, "-q", ".commit.verification.verified"]).trim();
        if (!BOT_EMAIL.test(line)) alerts.push(`commit qui n'est pas de Dependabot : ${line}`);
        else if (verified !== "true") alerts.push(`commit non signé : ${line}`);
    }
    for (const { path } of pr.files) if (!EXPECTED_FILE.test(path)) alerts.push(`fichier inattendu : ${path}`);
    return alerts;
}

function ciState(pr: PullRequest): string {
    const states = pr.statusCheckRollup.map((check) => check.conclusion || check.state || "EN COURS");
    if (states.length === 0) return "aucune";
    const failed = states.filter((state) => !["SUCCESS", "SKIPPED", "NEUTRAL"].includes(state));
    return failed.length === 0 ? "verte" : failed.join(", ");
}

function printAlerts(): void {
    try {
        const query = '.[] | "  [\\(.security_advisory.severity)] \\(.dependency.package.name) (\\(.dependency.manifest_path)) \\(.security_advisory.ghsa_id), corrigé : \\(.security_vulnerability.first_patched_version.identifier // "aucune version")"';
        const alerts = run("gh", ["api", "--paginate", "repos/{owner}/{repo}/dependabot/alerts?state=open", "-q", query]);
        console.log(`Alertes de sécurité ouvertes :\n${alerts.trimEnd() || "  aucune"}`);
    } catch (error) {
        const reason = String((error as { stderr?: string }).stderr ?? error);
        console.log(`[!] Alertes de sécurité illisibles : ${/disabled/i.test(reason) ? "DÉSACTIVÉES sur ce repo" : reason.split("\n")[0]}`);
    }
}

async function printPullRequest(pr: PullRequest): Promise<void> {
    const base = run("git", ["merge-base", `origin/${pr.baseRefName}`, pr.headRefOid]).trim();
    console.log(`\n#${pr.number} ${pr.title}\n  ${pr.url}\n  base ${pr.baseRefName} | CI ${ciState(pr)} | fusion ${pr.mergeable}`);
    for (const alert of integrity(pr, base)) console.log(`  [!] ${alert}`);
    const locks = pr.files.filter(({ path }) => path.endsWith("package-lock.json"));
    if (locks.length === 0) console.log("  pas de lockfile npm : lire le diff");
    for (const { path } of locks) {
        const manifest = readJson<Manifest>(pr.headRefOid, path.replace("package-lock.json", "package.json")) ?? {};
        const isDirect = (name: string) => Boolean(manifest.dependencies?.[name] ?? manifest.devDependencies?.[name]);
        const changes = lockChanges(base, pr.headRefOid, path);
        const results = await Promise.all(changes.map(async (change) => ({ change, alerts: await signals(change) })));
        console.log(`  ${path} : ${changes.length} paquet(s) modifié(s)`);
        for (const { change, alerts } of results) {
            const direct = isDirect(change.name);
            if (!direct && alerts.length === 0) continue; // dépendance indirecte sans signal : comptée, pas listée
            const scope = `${direct ? "directe" : "indirecte"}, ${change.entry.dev ? "dev" : "prod"}`;
            console.log(`    ${change.name} ${change.from ?? "(absent)"} -> ${change.to} | ${level(change.from, change.to)} | ${scope}`);
            for (const alert of alerts) console.log(`      [!] ${alert}`);
        }
    }
}

run("git", ["fetch", "--quiet", "origin"]);
const fields = "number,title,url,baseRefName,headRefOid,mergeable,isCrossRepository,files,statusCheckRollup";
const pullRequests = JSON.parse(
    run("gh", ["pr", "list", "--author", "app/dependabot", "--state", "open", "--limit", "100", "--json", fields]),
) as PullRequest[];
console.log(`${run("gh", ["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]).trim()} : ${pullRequests.length} PR Dependabot ouverte(s)`);
printAlerts();
for (const pr of pullRequests.sort((a, b) => a.number - b.number)) await printPullRequest(pr);
