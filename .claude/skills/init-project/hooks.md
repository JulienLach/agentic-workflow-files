# Hooks typecheck + lint d'un projet

Une consigne écrite dans un `.md` est "molle" : si le contexte est chargé, Claude peut l'oublier. Un **hook** est une commande que Claude Code lance **automatiquement** sur un évènement (ici : après chaque édition de fichier) - déterministe, jamais oubliée. Pour ce qui doit passer **à chaque fois** (typecheck, lint), un hook vaut mieux qu'une phrase.

Les hooks vivent dans le `.claude/settings.json` **du projet** (jamais ici : ils dépendent de l'arborescence du projet). Set minimal recommandé - après une modif de code, typechecker le côté touché :

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "if": "Edit(backend/**/*.ts)",
            "command": "cd backend && npx tsc --noEmit 1>&2 || exit 2",
            "timeout": 120
          },
          {
            "type": "command",
            "if": "Write(backend/**/*.ts)",
            "command": "cd backend && npx tsc --noEmit 1>&2 || exit 2",
            "timeout": 120
          },
          {
            "type": "command",
            "if": "Edit(frontend/**/*.ts*)",
            "command": "cd frontend && { npx tsc -p tsconfig.app.json --noEmit && npm run lint; } 1>&2 || exit 2",
            "timeout": 120
          },
          {
            "type": "command",
            "if": "Write(frontend/**/*.ts*)",
            "command": "cd frontend && { npx tsc -p tsconfig.app.json --noEmit && npm run lint; } 1>&2 || exit 2",
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

- `matcher` filtre sur l'outil (`Edit`/`Write`) ; `if` filtre en plus sur le chemin (syntaxe des règles de permission). **Une seule règle par `if`** : `Edit(...)|Write(...)` ne correspond à rien et le hook ne part jamais, d'où un bloc par outil.
- Le hook s'exécute depuis la racine du projet : adapter les `cd` et les commandes au projet réel (projet mono-package : enlever le `cd backend`/`cd frontend`).
- **Frontend Vite : ne jamais lancer `npx tsc --noEmit` seul.** Le `tsconfig.json` généré par Vite est un fichier racine vide (`"files": []` + `references` vers `tsconfig.app.json` et `tsconfig.node.json`) : `tsc --noEmit` sort sans erreur sans avoir vérifié un seul fichier, et le hook passe toujours. Cibler `-p tsconfig.app.json` (ou `tsc -b`, comme `npm run build`). En cas de doute, `--listFilesOnly` montre les fichiers réellement analysés.
- Code de sortie **2** = l'erreur est renvoyée à Claude qui la corrige ; **0** = silencieux ; tout autre code (dont le 1 d'oxlint) n'est pas transmis à Claude, d'où `|| exit 2`. Claude ne reçoit que **stderr**, alors que `tsc` et oxlint écrivent sur stdout, d'où `1>&2`. Après la mise en place, introduire une erreur de type volontaire pour vérifier que Claude la voit.
- Trop lent à chaque édition ? Déplacer le même bloc sous l'évènement `Stop` (déclenché quand Claude a fini de répondre) au lieu de `PostToolUse`.
- Ne pas mettre en hook ce qu'un test d'intégration couvre déjà mieux. La suite de tests complète reste manuelle ou en CI.
