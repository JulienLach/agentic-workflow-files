# Structure agnostique du harnais - Claude Code / OpenCode / Codex

Une seule source de vérité (`~/.claude/AGENTS.md`), lue par les trois harnais actuellement branchés dessus, sauvegardée à part.

```mermaid
flowchart LR
    SRC["~/.claude/AGENTS.md<br/><b>source unique</b><br/>guidelines communes à tous les projets"]

    CC["Claude Code<br/>~/.claude/<br/>CLAUDE.md → @AGENTS.md"]
    OC["OpenCode<br/>~/.config/opencode/<br/>AGENTS.md (symlink)"]
    BACKUP["agentic-workflow-files/<br/>.claude/ et .opencode/<br/>backup git, cloné sur les autres machines"]
    PROJ["Chaque projet<br/>son propre AGENTS.md, spécifique"]
    CX["Codex CLI<br/>~/.codex/AGENTS.md (symlink)<br/>~/.agents/skills/ (symlinks)"]
    NEW["Nouveau harnais<br/>son dossier de config global"]

    SRC -->|lu par| CC
    SRC -. symlink .-> OC
    SRC -. symlink .-> CX
    SRC -. copie manuelle .-> BACKUP
    CC -. "skills, agents, settings partageables" .-> BACKUP
    OC -. "opencode.json" .-> BACKUP
    SRC -. "symlink à créer" .-> NEW
    CC -->|+ complété par| PROJ
    OC -->|+ complété par| PROJ
    CX -->|+ complété par| PROJ
```

## Légende

- **`SRC`** : le seul endroit où on édite les guidelines générales (stack, conventions, sécurité, git, hooks, skills).
- **`CC` / `OC` / `CX`** : chaque harnais lit `SRC`, Claude Code par import, OpenCode et Codex par symlink - un seul fichier, trois points de lecture. Les skills sont aussi partagés : OpenCode lit `~/.claude/skills/` directement ; Codex lit `~/.agents/skills/`, qui contient un symlink par skill vers `~/.claude/skills/` (**à ajouter pour chaque nouveau skill**). Chacun garde sa propre config dans son dossier global.
- **`BACKUP`** : sauvegarde versionnée (git), **sans lien vivant** avec `SRC` et lue par aucun harnais, sauf par une session ouverte dans ce repo - à resynchroniser à la main après une modif. `.claude/` contient `AGENTS.md`, les skills, les agents et un `settings.json` partageable, sans les réglages propres à la machine. `.opencode/` contient `opencode.json` et un symlink vers `.claude/AGENTS.md`.
- **`NEW`** : pour brancher un harnais supplémentaire, créer un symlink vers `~/.claude/AGENTS.md` dans son dossier de config global - pas de copie dédiée, donc rien à resynchroniser.
- **`PROJ`** : un projet n'a que ses propres détails (entités, schéma, patterns) - jamais les guidelines générales, déjà chargées via `SRC`.
