# agentic-workflow-files

Kit de développement agentique pour Claude Code, OpenCode et Codex, conçu pour les projets **TypeScript / Node.js / React / PostgreSQL**.

Ce repo est la **sauvegarde versionnée** de la config en scope utilisateur de plusieurs harnais (`~/.claude/`, `~/.config/opencode/`) - guidelines de dev communes (`AGENTS.md`), skills, agents. La vraie source de vérité vit dans ces dossiers globaux ; ce repo sert à versionner/cloner cette config sur d'autres machines, aucun projet n'en dépend. Seule exception : une session Claude Code ouverte **dans ce repo** charge son `.claude/` comme config de projet, donc les guidelines y sont lues deux fois. Voir [`STRUCTURE-AGNOSTIQUE.md`](./STRUCTURE-AGNOSTIQUE.md) pour le schéma complet.

---

## Table des matières

- [Stack cible](#stack-cible)
- [Contenu](#contenu)
- [`CLAUDE.md` vs `AGENTS.md`](#claudemd-vs-agentsmd)
- [Installation](#installation)
    - [Prérequis](#prérequis)
    - [Démarrer un nouveau projet de code](#démarrer-un-nouveau-projet-de-code)
- [Configuration](#configuration)
    - [Skills vs MCP vs Plugins - quelle différence ?](#skills-vs-mcp-vs-plugins---quelle-différence-)
    - [Plugins](#plugins)
    - [MCP (Model Context Protocol) - outils externes](#mcp-model-context-protocol---outils-externes)
    - [Context7 - documentation des librairies en temps réel](#context7---documentation-des-librairies-en-temps-réel)
    - [Obsidian skills - gestion des notes de projet](#obsidian-skills---gestion-des-notes-de-projet)
    - [Agents personnalisés](#agents-personnalisés)
- [Design - maquette client avant le code](#design---maquette-client-avant-le-code)
- [Workflow bout-en-bout : Sprint Obsidian → Code → PR GitHub](#workflow-bout-en-bout--sprint-obsidian--code--pr-github)
- [Écrire l'AGENTS.md d'un projet](#écrire-lagentsmd-dun-projet)
- [Skills disponibles](#skills-disponibles)
    - [Évaluer un skill (`claude plugin eval`)](#évaluer-un-skill-claude-plugin-eval)
- [Concepts IA - glossaire et fondamentaux](#concepts-ia---glossaire-et-fondamentaux)
- [Atelier - tester un nouveau modèle open-weight](#atelier---tester-un-nouveau-modèle-open-weight)
- [Licence](#licence)

---

## Stack cible

Node.js/Express/TypeScript/PostgreSQL + React/Vite, monorepo `backend/`+`frontend/`. Détail complet (commandes, architecture, conventions) dans [`.claude/AGENTS.md`](./.claude/AGENTS.md) - c'est la source de vérité, pas ce README.

---

## Contenu

```
agentic-workflow-files/
├── WORKFLOW.md                      ← Workflow bout-en-bout : Sprint Obsidian → Code → PR GitHub
├── CONCEPTS-IA.md                   ← Glossaire et concepts IA (harnais, modèles, tokens, RAG...)
├── STRUCTURE-AGNOSTIQUE.md          ← Schéma de la centralisation Claude Code / OpenCode / Codex
├── TEST-MODELES.md                  ← Cheat-sheet : tester un nouveau modèle open-weight via OpenRouter + OpenCode
├── design/
│   ├── design.md                    ← Charte graphique (Brand Guide) à remplir pour le client
│   └── instructions-maquette.md     ← Instructions de maquettage (écrans, navigation, règles UX)
├── .claude/                         ← backup de ~/.claude/ (scope utilisateur Claude Code)
│   ├── AGENTS.md                    ← Guidelines de dev communes à tous les projets (stack, conventions, sécurité, git)
│   ├── CLAUDE.md                    ← Import `@AGENTS.md`
│   ├── settings.json                ← Permissions MCP (Context7) + plugins activés (Context7, Playwright, Obsidian skills)
│   ├── agents/
│   │   └── obsidian-expert.md       ← Agent custom : expertise Obsidian (notes, plugins, templates)
│   └── skills/                      ← un sous-dossier par skill, `<nom>/SKILL.md` (format standard, aucun fichier plat) :
│                                       debug, refactor, add-entity, write-tests,
│                                       security-audit, prep, prep-check, competitor-benchmark,
│                                       ai-news, veille-cve, learn, init-project, update-docs,
│                                       dependabot
│                                       - 11 d'entre eux ont une suite `evals/` (voir Évaluer un skill, plus bas)
│                                       (détail de chaque commande dans Skills disponibles, plus bas)
└── .opencode/                       ← backup de ~/.config/opencode/ (scope utilisateur OpenCode)
    ├── AGENTS.md                    ← symlink vers ../.claude/AGENTS.md (un seul fichier, agnostique du harnais)
    └── opencode.json               ← config OpenCode : MCP Context7 (clé via {env:CONTEXT7_API_KEY}, pas dans le repo)
```

Chaque projet garde ensuite son propre `AGENTS.md` - voir [Écrire l'AGENTS.md d'un projet](#écrire-lagentsmd-dun-projet).

---

## `CLAUDE.md` vs `AGENTS.md`

Au scope **utilisateur** (global), Claude Code ne lit que `CLAUDE.md`, pas `AGENTS.md` : ce repo utilise donc `CLAUDE.md` → `@AGENTS.md`. OpenCode et les autres outils compatibles [AGENTS.md](https://agents.md/) lisent `AGENTS.md` directement. Explication complète (pourquoi, précédence, symlink vs import) dans [`CONCEPTS-IA.md`](./CONCEPTS-IA.md#le-fichier-dinstructions-racine--claudemd-et-agentsmd).

Au scope **projet**, plus de `CLAUDE.md` : un seul `AGENTS.md` à la racine, lu nativement par Claude Code (v2.1.277+) et partagé avec les autres harnais.

Pour brancher un **nouveau** harnais compatible `AGENTS.md`, crée un symlink vers `~/.claude/AGENTS.md` dans son dossier de config global, comme pour OpenCode (`~/.config/opencode/AGENTS.md`) et Codex (`~/.codex/AGENTS.md`) : rien à refaire après une modif des guidelines. Seule la copie de ce repo (`.claude/AGENTS.md`) se met à jour à la main.

---

## Installation

### Prérequis

- [Claude Code CLI](https://code.claude.com/docs) installé - seul outil obligatoire, le reste de ce repo fonctionne sans les autres.
- OpenCode installé, **seulement** si tu comptes t'en servir en plus de Claude Code - pas fait par ce repo, voir [Setup OpenCode](./TEST-MODELES.md#setup-une-seule-fois) dans `TEST-MODELES.md`.

Ce repo se clone une fois par machine, pour restaurer la config **scope utilisateur** (pas pour être copié dans chaque projet de code) :

```bash
git clone https://github.com/JulienLach/agentic-workflow-files.git
```

⚠️ Si `~/.claude/` a déjà du contenu (une install existante, pas une machine neuve), `cp -r ... ~/.claude/` ci-dessous **écrase** les fichiers de même nom (`settings.json` compris) sans confirmation. Inspecter `~/.claude/` avant, ou fusionner à la main plutôt qu'un `cp -r` aveugle si tu as déjà des réglages spécifiques à cette machine.

```bash
# Restaurer la config Claude Code (scope utilisateur)
cp -r agentic-workflow-files/.claude/* ~/.claude/

# Restaurer la config OpenCode (scope utilisateur) - seulement si OpenCode est installé (voir Prérequis)
mkdir -p ~/.config/opencode
ln -sf ~/.claude/AGENTS.md ~/.config/opencode/AGENTS.md          # symlink, pas une copie
cp agentic-workflow-files/.opencode/opencode.json ~/.config/opencode/opencode.json

# Brancher Codex (scope utilisateur) - seulement si Codex CLI est installé
mkdir -p ~/.codex ~/.agents/skills
ln -sf ~/.claude/AGENTS.md ~/.codex/AGENTS.md
for skill in agentic-workflow-files/.claude/skills/*/; do        # un symlink par skill, à refaire pour chaque nouveau skill
  ln -sfn ~/.claude/skills/"$(basename "$skill")" ~/.agents/skills/"$(basename "$skill")"
done

# Clé API Context7 pour OpenCode (jamais commitée) - dans le fichier de conf de ton shell
# (~/.zshrc pour zsh, ~/.bashrc pour bash...) :
#   export CONTEXT7_API_KEY="ctx7sk-..."   # clé depuis https://context7.com/dashboard
```

Une fois ça fait, `~/.claude/AGENTS.md` (guidelines communes) et les skills et agents sont disponibles automatiquement dans **tous** tes projets, sans rien copier dedans. Pour vérifier que la config a bien été prise en compte, lancer `claude` dans un dossier quelconque et taper `/context` : la liste des **Memory files** doit inclure `~/.claude/CLAUDE.md` (qui importe `AGENTS.md`). Pour Codex, `codex debug prompt-input "test"` affiche ce que le modèle reçoit : les guidelines et la liste des skills doivent y figurer.

Context7 s'authentifie différemment selon le harnais. **Claude Code** : le plugin ne lit pas `CONTEXT7_API_KEY`, la connexion se fait dans le navigateur via `/mcp` → Context7. **OpenCode** : la clé est lue via `{env:CONTEXT7_API_KEY}` dans `opencode.json`. Context7 répond aussi sans authentification, mais avec des limites d'usage plus basses.

### Démarrer un nouveau projet de code

Lancer `/init-project` dans le dossier du projet : il crée le socle complet (structure, middlewares, tests, hooks, Docker, CI) et le squelette de l'`AGENTS.md` du projet, à compléter à la main - voir [Écrire l'AGENTS.md d'un projet](#écrire-lagentsmd-dun-projet) plus bas.

---

## Configuration

### Skills vs MCP vs Plugins - quelle différence ?

Pour ce que sont ces mécanismes conceptuellement, voir [`CONCEPTS-IA.md`](./CONCEPTS-IA.md#skills-plugins-et-subagents) et [`MCP vs Skill - quand choisir quoi`](./CONCEPTS-IA.md#mcp-vs-skill---quand-choisir-quoi). Ici, juste l'essentiel pratique pour ce repo :

|               | **Skills**              | **MCP**                     | **Plugins**               | **Agents**                         |
| ------------- | ----------------------- | --------------------------- | ------------------------- | ---------------------------------- |
| **Invoquer**  | `/nom-du-skill`         | Automatique ou à la demande | `/nom-du-plugin:commande` | Automatique ou via l'outil `Agent` |
| **Installer** | Copier le dossier du skill | `claude mcp add`            | `claude plugin install`   | Copier le fichier `.md`            |

> Ce repo fournit des **skills** et un **agent custom** (`obsidian-expert`). Context7 et les autres plugins s'installent séparément.

---

### Plugins

#### Playwright

Plugin officiel Anthropic (marketplace `claude-plugins-official`, même source que Context7) : navigateur headless scriptable via MCP - utilisé pour vérifier réellement un changement UI/frontend (voir étape 4 du [`WORKFLOW.md`](./WORKFLOW.md)), pas seulement la compilation/les tests unitaires.

```bash
claude plugin install playwright@claude-plugins-official
```

---

### MCP (Model Context Protocol) - outils externes

Concept détaillé dans [`CONCEPTS-IA.md`](./CONCEPTS-IA.md#mcp-model-context-protocol). Côté pratique : un MCP s'installe via CLI et peut être configuré **globalement** (tous tes projets) ou **par projet**. Par défaut, `claude mcp add` installe en scope `local` (dossier courant uniquement) : pour un MCP global, toujours passer `--scope user` (config stockée dans `~/.claude.json`).

#### Installer un MCP globalement

```bash
claude mcp add --scope user <nom> -- <commande-de-lancement>
```

#### Ajouter un MCP distant comme connecteur claude.ai

```bash
claude mcp add --web <nom> <url>
```

Le serveur est ajouté à ton compte claude.ai plutôt qu'à la config de Claude Code : il est alors disponible aussi dans l'app web et Desktop. Nécessite une offre payante.

#### Lister / supprimer les MCP

```bash
claude mcp list
claude mcp remove <nom>
```

---

### Context7 - documentation des librairies en temps réel

Doc à jour des librairies (Express, React, Zod, Vitest, pg...) directement en conversation.

```bash
claude plugin install context7@claude-plugins-official
```

Utilisé automatiquement par Claude, ou explicitement : `Utilise context7 pour...`.

**Permissions :** `.claude/settings.json` autorise déjà Context7 sans confirmation :

```json
{
    "permissions": {
        "allow": ["mcp__plugin_context7_context7__query-docs", "mcp__plugin_context7_context7__resolve-library-id"]
    }
}
```

> Si tu ajoutes d'autres MCP, ajoute leurs permissions dans ce fichier pour éviter les confirmations répétées. Le pattern est `mcp__<nom-du-mcp>__<nom-de-loutil>`.

---

### Obsidian skills - gestion des notes de projet

Pas de MCP Obsidian : la gestion du vault passe par le plugin officiel **[obsidian-skills](https://github.com/obsidianmd/obsidian-skills)** (anciennement `kepano/obsidian-skills`).

```bash
claude plugin marketplace add obsidianmd/obsidian-skills
claude plugin install obsidian@obsidian-skills
# plus tard, pour récupérer les nouveaux skills :
claude plugin update obsidian@obsidian-skills
```

| Skill                        | Usage                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| `obsidian:obsidian-cli`      | Lire/créer/rechercher notes et tâches via le CLI `obsidian` |
| `obsidian:obsidian-markdown` | Wikilinks, embeds, callouts, frontmatter                    |
| `obsidian:obsidian-bases`    | Fichiers `.base` (vues type BDD, kanban)                    |
| `obsidian:json-canvas`       | Fichiers `.canvas` (mind maps, flowcharts)                  |
| `obsidian:defuddle`          | Extraction web → Markdown propre                            |
| `obsidian:obsidian-headless` | Obsidian Sync / Publish en ligne de commande (`ob`)         |
| `obsidian:knap`              | Générer des notes Markdown depuis templates + JSON/CSV      |

> Utilise le [CLI natif `obsidian`](https://help.obsidian.md/cli) via socket local - l'app doit être **lancée**. Sinon, Claude lit/écrit le vault directement (`Read`/`Edit`/`Write`).

---

### Agents personnalisés

Concept et structure de fichier détaillés dans [`CONCEPTS-IA.md`](./CONCEPTS-IA.md#skills-plugins-et-subagents). Ce repo inclut :

| Agent             | Rôle                                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `obsidian-expert` | Expert Obsidian : notes structurées, vues Bases (natif), plugins (Tasks, Advanced Canvas...), templates, organisation du vault |

> Le champ `memory: user` dans le frontmatter (utilisé par `obsidian-expert`) active une mémoire persistante propre à l'agent (dans `~/.claude/agent-memory/<nom-agent>/`), distincte de la mémoire de la session principale - une particularité Claude Code non couverte dans le glossaire général.

**Vs les skills `obsidian:*`** : les skills sont la mécanique (lire/écrire le vault via le CLI) ; l'agent est le jugement + la mémoire persistante propre au vault (conventions, structure) au-dessus, dans un contexte isolé.

**Invoquer** : auto (Claude route si la tâche correspond) ou explicite - *"utilise l'agent obsidian-expert pour..."* force l'agent plutôt qu'un skill.

---

## Design - maquette client avant le code

Avant le code, remplir les deux templates du dossier [`design/`](./design) pour cadrer le projet avec le client :

| Fichier                                                                | Contenu                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| [`design/design.md`](./design/design.md)                               | Charte graphique : identité, palette, typo, composants UI     |
| [`design/instructions-maquette.md`](./design/instructions-maquette.md) | Maquettage : écrans, navigation, règles UX, modèle de données |

```bash
cp agentic-workflow-files/design/design.md mon-projet/design.md
cp agentic-workflow-files/design/instructions-maquette.md mon-projet/instructions-maquette.md
```

Remplir (placeholders `{{...}}`) → donner en contexte à Claude pour générer la maquette → une fois validée par le client, elle sert de référence pour l'implémentation (étape 4 du [`WORKFLOW.md`](./WORKFLOW.md)).

---

## Workflow bout-en-bout : Sprint Obsidian → Code → PR GitHub

Voir [`WORKFLOW.md`](./WORKFLOW.md) : capture des tâches (Obsidian skills) → suivi sprint dans le vault → implémentation → commit/push → PR (`gh`) → revue (`/code-review`) → tâche cochée dans Obsidian.

---

## Écrire l'AGENTS.md d'un projet

`~/.claude/AGENTS.md` (global) ne contient volontairement aucun détail de projet. Chaque projet a son propre `AGENTS.md` à la racine, à écrire à la main, avec ce type de structure :

```markdown
# AGENTS.md

## Vue d'ensemble

Application de gestion des congés pour PME. Utilisateurs : RH (admin) et employés.

## Entités principales

- users, leave_requests, leave_types, departments

## Variables d'environnement

- DATABASE_URL, JWT_SECRET, SMTP_HOST, PORT

## Patterns spécifiques

- Les demandes de congé sont scopées par département (id_department)
- Workflow d'approbation : pending → approved / rejected
```

Les guidelines générales (stack, conventions, sécurité, git...) n'ont pas à être répétées ici - elles sont déjà chargées via `~/.claude/AGENTS.md`.

---

## Skills disponibles

Pas de skill de revue générale : `/code-review`, natif dans Claude Code, s'en charge et applique les règles des `AGENTS.md`. `/security-audit` le complète sur le code sensible.

| Commande          | Description                                                                            |
| ----------------- | -------------------------------------------------------------------------------------- |
| `/debug`          | Débogage structuré : localisation → hypothèses → correction → prévention               |
| `/refactor`       | Refacto sécurisé : plan avant action, vérification que le comportement ne change pas   |
| `/add-entity`     | Création d'une entité full-stack avec checklist complète                               |
| `/write-tests`    | Rédaction de tests unitaires et d'intégration Vitest                                   |
| `/security-audit` | Audit de sécurité OWASP Top 10:2025 : injection, auth, IDOR, supply chain, erreurs     |
| `/prep`           | Prépare une tâche complexe (doc, remise en question, angles morts) avant le plan       |
| `/prep-check`     | Vérifie que `/prep` est complet avant d'entrer en mode plan                            |
| `/ai-news`        | Veille IA quotidienne orientée dev : IA locale et inférence, harnais et agents de code, modèles frontier/API, sécurité des outils LLM |
| `/veille-cve`     | CVE des 72 h filtrées sur ma stack (`stack.txt`) : NVD confirmé par CVE.org, exploitation CISA KEV + ENISA EUVD, tri EPSS, GHSA npm, CERT-FR |
| `/competitor-benchmark` | Benchmark d'une app concurrente (URL) : inventaire de ses features vs celles du projet |
| `/learn`          | Cours express de 10 min sur un sujet dev précis, avec sources fiables et exercice      |
| `/update-docs`    | Met à jour la doc d'un projet (README, `docs/`, schémas, changelog) depuis le code réel, sans toucher au code ; signale les écarts avec le cahier des charges |
| `/dependabot`     | Traite les PR Dependabot : contrôle anti-paquet piégé, fusion locale dans le bon ordre avec tests entre chaque, synthèse des breaking changes ; ne pousse qu'après accord |
| `/init-project`   | Démarre un projet avec tout le socle de l'`AGENTS.md` : monorepo, TypeScript strict, middlewares, tests sur vraie base, hooks, Docker, CI |

### Utilisation

Dans Claude Code, utilise les skills avec `/nom-du-skill` suivi du contexte :

```
/debug La liste des utilisateurs ne se charge plus après le login
/add-entity une entité "department" avec nom, description et un responsable (FK vers users)
/write-tests backend/services/user.services.ts
/security-audit backend/routes/auth.routes.ts
/prep Ajouter un système de notifications temps réel pour les demandes de congé
/prep-check Ajouter un système de notifications temps réel pour les demandes de congé
/competitor-benchmark https://app-concurrente.com
/learn les principes SOLID
/init-project une app de réservation de salles pour PME, données isolées par entreprise
/update-docs le module Échéances
/dependabot all
/veille-cve 168
```

### Évaluer un skill (`claude plugin eval`)

11 des skills ci-dessus ont une suite d'éval sous `evals/` (`prompt.md` + `graders/criteria.md`) - un cas de test qui compare la réponse **avec** le skill vs **sans** (baseline), noté par un juge LLM. Sert à vérifier qu'une modif d'un skill l'améliore plutôt que de le casser, avant de la committer :

```bash
cd .claude/skills/<nom-du-skill>
claude plugin eval . --runs 1 --trust-plugin --no-publish
```

`ai-news`, `veille-cve` et `competitor-benchmark` n'en ont pas : ils dépendent du web en temps réel (non-déterministe, coûteux), pas adaptés à ce genre de test automatisé.

---

## Concepts IA - glossaire et fondamentaux

Voir [`CONCEPTS-IA.md`](./CONCEPTS-IA.md) : glossaire LLM/agents IA (harnais, tokens, contexte, RAG, MCP, choix de modèle) avec exemples concrets.

---

## Atelier - tester un nouveau modèle open-weight

Voir [`TEST-MODELES.md`](./TEST-MODELES.md) : méthode rapide pour tester un modèle open-weight qui vient de sortir (Kimi, Qwen, DeepSeek, GLM...) avec OpenCode comme harnais - via OpenRouter (cloud, sans GPU) ou Ollama (local, avec GPU).

---

## Licence

[MIT](LICENSE)
