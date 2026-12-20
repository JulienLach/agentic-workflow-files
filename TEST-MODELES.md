# Atelier - tester un nouveau modèle open-weight en 10 minutes

Nouveau modèle open-weight qui sort (Cohere, Moonshot/Kimi, Qwen, DeepSeek...) ? Ce guide donne une méthode rapide pour le tester : via un fournisseur cloud si pas de GPU sous la main (OpenRouter), ou en local si tu as un GPU correct (Ollama) - dans les deux cas avec le même harnais agentique, OpenCode.

> **Document vivant.** Les tags Ollama et les commandes OpenCode (v2) ci-dessous ont été vérifiés le 20 décembre 2026. Les fournisseurs sortent de nouvelles versions en continu : pour OpenRouter, repartir de la liste à jour sur [openrouter.ai/models](https://openrouter.ai/models).

Complète [`CONCEPTS-IA.md`](./CONCEPTS-IA.md) (concept de "harnais") et [`WORKFLOW.md`](./WORKFLOW.md) (workflow Claude Code) pour un usage ponctuel : "un modèle sort, je le teste vite".

---

## Les deux briques

- **OpenRouter** (fournisseur) : une seule clé API, un seul point d'entrée, accès à des dizaines de modèles open-weight (et propriétaires) hébergés par des tiers. Facturation au token consommé, pas de GPU à gérer. Beaucoup de modèles ont aussi une variante **`:free`** (rate-limitée, pratique pour un premier test sans dépenser de crédits) - filtre "Free" sur [openrouter.ai/models](https://openrouter.ai/models).
- **OpenCode** (harnais) : CLI agentique open source, dans le même esprit que Claude Code (boucle agentique, tool use, lecture/édition de fichiers). Compatible avec n'importe quel fournisseur qui expose une API de type OpenAI/Anthropic - donc branchable directement sur OpenRouter.

Le repo a déjà un `.opencode/AGENTS.md` (backup du scope utilisateur `~/.config/opencode/`) - ce guide s'appuie sur cette même install.

---

## Setup (une seule fois)

1. **Compte OpenRouter** : créer un compte sur [openrouter.ai](https://openrouter.ai), aller dans *Credits* et créditer un petit montant (5-10$ suffisent largement pour tester plusieurs modèles).
2. **Clé API** : dans [openrouter.ai/keys](https://openrouter.ai/keys), *Create Key* - fixer une limite de crédit sur la clé elle-même (sécurité). La copier immédiatement, elle ne sera plus jamais affichée.
3. **Installer OpenCode** (si pas déjà fait) :
   ```bash
   curl -fsSL https://opencode.ai/install | bash
   # ou : npm install -g @opencode/cli
   ```
4. **Connecter OpenRouter à OpenCode** - deux méthodes équivalentes :
   ```bash
   opencode auth login
   # choisir "openrouter" dans la liste, coller la clé API
   ```
   ou variable d'environnement :
   ```bash
   export OPENROUTER_API_KEY=sk-or-v1-...
   ```

---

## Boucle de test à chaque nouveau modèle

1. **Trouver le slug du modèle** sur [openrouter.ai/models](https://openrouter.ai/models) (format `organisation/modele`).

2. **Lancer OpenCode dessus**, en préfixant avec `openrouter/` :
   ```bash
   opencode run --model openrouter/<organisation>/<modele> "ton prompt de test"
   ```
   Ou en mode interactif : `opencode`, puis `/models` pour choisir le modèle dans la liste et switcher en cours de session sans tout reconfigurer.

3. **Toujours utiliser le même repo/prompt étalon** pour comparer les modèles entre eux de façon reproductible - idéalement une tâche déjà résolue dont on connaît la bonne réponse (un bug corrigé, un refacto fait) ou une codebase de test avec un `AGENTS.md` représentatif de tes conventions habituelles.

4. **Observer** :
   - qualité et pertinence du diff produit
   - respect des instructions du `AGENTS.md`/`CLAUDE.md` du repo de test
   - usage correct des tools (lecture/édition de fichiers, recherche)
   - coût : `opencode stats --cost --models --days 0` (usage du jour, par modèle)

---

## Modèles open-weight courants à tester

| Famille | Point fort | Où chercher le slug exact |
|---|---|---|
| Kimi (Moonshot AI) | Long-context, orchestration multi-agents | `moonshotai/` sur openrouter.ai/models |
| Command A+ (Cohere) | RAG, function calling | `cohere/` sur openrouter.ai/models |
| Qwen (Alibaba) | Bon rapport perf/prix, multilingue | `qwen/` sur openrouter.ai/models |
| DeepSeek | Raisonnement, code | `deepseek/` sur openrouter.ai/models |
| GLM (Z.ai) | Code, usage agentique | `z-ai/` sur openrouter.ai/models |
| Muse (Meta) | Agents, code ; Glimmer est pensé pour le local | `meta/` sur openrouter.ai/models |

Table volontairement sans version figée - toujours repartir de la liste à jour sur OpenRouter plutôt que de ce tableau.

---

## Variante avec un GPU local : Ollama

Si tu as un GPU avec assez de VRAM, **Ollama** remplace OpenRouter comme fournisseur - gratuit, illimité, privé (rien ne part vers un tiers). Le harnais (OpenCode) et la boucle de test (repo/prompt étalon) restent identiques, seul le provider change.

### Installer et lancer un modèle

```bash
curl -fsSL https://ollama.com/install.sh | sh   # macOS/Linux ; installeur dédié sous Windows

ollama pull qwen3.5:9b     # télécharge le modèle
ollama run qwen3.5:9b      # chat interactif rapide, pour un premier smoke test
```

### Combien de VRAM pour quelle taille de modèle

D'après les tailles affichées par Ollama, ordres de grandeur à confirmer sur ta machine :

| VRAM dispo | Taille de modèle confortable | Exemples |
|---|---|---|
| 8 Go | Environ 9B, tendu à 12B | `qwen3.5:9b` (7-8 Go), `gemma4:12b` (8 Go) |
| 12 Go | 9-12B confortable | `qwen3.5:9b`, `gemma4:12b` |
| 16-24 Go | 26-35B selon la VRAM | `gemma4:26b` (16-19 Go), `qwen3.8:27b` (18-19 Go), `qwen4:35b-a3b` (carte de 24 Go, voir note) |

> `qwen4:35b-a3b` pèse 37 Go en téléchargement, mais occupe environ 21-22 Go de VRAM : le reste est surtout une table de n-grams lue hors du GPU (voir [`CONCEPTS-IA.md`](./CONCEPTS-IA.md#vram-ram-et-ssd--où-vivent-les-poids-dun-modèle)).

Au-delà de la VRAM dispo, une partie du modèle passe en RAM système. Un modèle dense devient alors très lent : redescendre d'un cran de taille. Un MoE (`-a3b`, `-a4b`) ralentit aussi, mais reste souvent utilisable. `ollama ps` montre la répartition CPU/GPU.

### Brancher Ollama sur OpenCode

Le plus simple, une commande fournie par Ollama qui configure et lance OpenCode sur le modèle choisi :

```bash
ollama launch opencode
```

Sinon, rien à déclarer : OpenCode v2 détecte Ollama sur `http://127.0.0.1:11434` et ajoute ses modèles à `/models`. Pour fixer un modèle par défaut, dans `~/.config/opencode/opencode.json` :

```json
{
  "$schema": "https://opencode.ai/config.json",
  "model": "ollama/qwen3.5:9b"
}
```

**Attention contexte** : OpenCode a besoin d'un contexte d'au moins 64k tokens, alors qu'Ollama se limite par défaut à 4k sous 24 Go de VRAM, et à 32k entre 24 et 48 Go. L'augmenter au lancement : `OLLAMA_CONTEXT_LENGTH=64000 ollama serve`. Un contexte plus grand consomme plus de VRAM.

---

## Astuces rapides

- Plafonner les crédits **par clé API** (pas juste sur le compte) pour éviter une mauvaise surprise si un run part en boucle.
- Comparer coût ET qualité - un modèle 3x moins cher qui fait la tâche correctement bat souvent le plus gros modèle.
- Pas besoin de lancer `opencode serve` pour enchaîner les tests : OpenCode v2 garde un serveur partagé en arrière-plan. `--standalone` force un serveur isolé.
