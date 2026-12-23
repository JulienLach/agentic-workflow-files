---
name: init-project
description: Initialise un nouveau projet full-stack selon la stack et les conventions de l'AGENTS.md global (monorepo backend/frontend/docs, TypeScript strict, Vitest sur vraie base, hooks Claude Code, Docker Compose, CI GitHub Actions, Dependabot, AGENTS.md du projet). Utiliser au démarrage d'un projet, ou pour mettre aux normes un projet existant qui n'a pas tout ce socle.
---

Initialise le projet suivant : $ARGUMENTS

Le but : un socle qui démarre, compile, passe le lint et les tests, avec **toutes** les règles de l'`AGENTS.md` global déjà en place. Pas de fonctionnalité métier : les entités viendront ensuite avec `/add-entity`.

Les règles elles-mêmes (sécurité, transactions, erreurs, POO, tests...) sont dans l'`AGENTS.md` global, déjà chargé : les appliquer, ne pas les recopier ici ni dans le projet.

## 1. Cadrer avant de créer

Lire le répertoire courant, puis clarifier en une seule série de questions :

- **Projet neuf ou existant ?** Existant : faire l'inventaire de ce qui manque dans la checklist finale et ne créer **que** ça, sans toucher au code en place.
- Nom du projet et description en 2 phrases (pour l'`AGENTS.md` du projet).
- Données isolées par client (multi-tenant) ? Si oui, nom de la colonne (`id_tenant`...) : elle conditionne le premier test d'isolation.
- Déploiement prévu (VPS + Docker Compose par défaut) : la CD se branche plus tard, la CI tout de suite.

Présenter ensuite le plan (fichiers à créer, dans l'ordre ci-dessous) et attendre la validation avant d'écrire.

## 2. Structure et dépendances

- Monorepo : `backend/`, `frontend/`, `docs/` (`architecture.md`, `runbook.md`), `database/` (`database_script.sql` pour une base neuve, `test-data.sql` pour le dev, jamais chargé en prod ni par les tests).
- Installer les paquets **sans version en dur** (`npm install <paquet>` prend la dernière). Consulter Context7 avant d'écrire du code qui utilise une API de lib (Express, Vite, Vitest, pg, Zod...).

## 3. Backend

- Dépendances : `express`, `pg`, `zod`, `winston`, `jsonwebtoken`, `express-rate-limit`, `http-errors`, `dotenv`. Dev : `typescript`, `tsx`, `vitest`, `@vitest/ui`, `@vitest/coverage-v8`, `supertest`, `oxlint` et les `@types/*`.
- `tsconfig.json` en `"strict": true`. Scripts de l'`AGENTS.md` : `dev`, `build`, `start`, `test`, `test:ui`, `test:ui:coverage`, `lint`.
- Dossiers de la « Structure backend » de l'`AGENTS.md`, et seulement les fichiers socles :
  - `config/db.config.ts` (pool), `utils/logger.ts` (Winston), `utils/password.ts` (scrypt)
  - `middleware/` : `auth` (`authenticateToken`, `requireRole`), `error` (cf. « Gestion des erreurs »), `securityHeaders`, `rateLimit`, `validateRequest` (Zod)
  - `updates/migration.ts` : migrations jouées au démarrage (cf. « Migrations »), liste vide au départ
  - `server.ts` : headers de sécurité, rate limit, JSON, routes, `errorHandler` en dernier, migrations avant `listen`
  - une route `GET /health`, la seule à exister au départ

## 4. Tests

- `vitest.config.ts` : un `globalSetup` recrée la base de test depuis `database/database_script.sql` à chaque `npm test`, et la variable `DB_NAME` pointe vers elle (jamais la base de dev). Pas de pool mocké. `maxWorkers: Math.min(4, os.availableParallelism())` : la suite ne sature pas le PC.
- Un premier test d'intégration sur `GET /health`, pour prouver que la chaîne tourne. Projet multi-tenant : prévoir dès maintenant les helpers qui créent deux tenants (fixtures), pour les tests d'isolation de chaque future entité.

## 5. Frontend

- `npm create vite@latest frontend -- --template react-ts`, puis vérifier `"strict": true` dans `tsconfig.app.json` (l'ajouter s'il manque).
- Dépendances : `react-router` (pas `react-router-dom`, supprimé en v8), `zod`. Dev : `oxlint` + script `lint`. Chart.js seulement au premier graphique (YAGNI).
- `vite.config.ts` : proxy `/api` vers le backend (cf. « Appels API »).
- Dossiers de la « Structure frontend » de l'`AGENTS.md`, avec les socles : `services/api.ts` (`API_URL = "/api"`, `credentials: "include"`), `contexts/AuthContext.tsx` + hook `useAuth()`, `utils/PrivateRoute.tsx`, `validators/`.

## 6. Outillage du projet

- `.claude/settings.json` : le hook typecheck + lint de [`hooks.md`](hooks.md) (à côté de ce fichier, à lire avant), avec `-p tsconfig.app.json` côté front. Le tester avec une erreur de type volontaire.
- `AGENTS.md` du projet, à la racine : squelette avec les 4 sections du README de `agentic-workflow-files` (Vue d'ensemble, Entités principales, Variables d'environnement, Patterns spécifiques), remplies avec les réponses de l'étape 1. Rien des guidelines générales.
- `.env.example` (noms des variables, aucune valeur secrète) et `.gitignore` (`node_modules/`, `dist/`, `coverage/`, `.env`, `logs/`).
- `docker-compose.yml` (PostgreSQL + backend + frontend) et un Dockerfile par côté.
- `.github/workflows/ci.yml` : pour chaque côté, `npm ci`, lint, build, tests (backend sur un service PostgreSQL de la même version majeure qu'en prod), `npm audit`.
- `.github/dependabot.yml` : **obligatoire, toujours créé**, même si l'utilisateur n'en parle pas. Partir de ce modèle et adapter les dossiers au projet réel :

  ```yaml
  version: 2
  updates:
    - package-ecosystem: "npm"
      directory: "/backend"
      schedule:
        interval: "weekly"
      groups:
        # vitest et ses plugins doivent toujours monter ensemble (même version)
        vitest:
          patterns: ["vitest", "@vitest/*"]
        backend-minor-patch:
          update-types: ["minor", "patch"]

    - package-ecosystem: "npm"
      directory: "/frontend"
      schedule:
        interval: "weekly"
      groups:
        frontend-minor-patch:
          update-types: ["minor", "patch"]

    - package-ecosystem: "github-actions"
      directory: "/"
      schedule:
        interval: "weekly"

    - package-ecosystem: "docker"
      directories: ["/backend", "/frontend"]
      schedule:
        interval: "monthly"

    - package-ecosystem: "docker-compose"
      directory: "/"
      schedule:
        interval: "monthly"
      ignore:
        # Une montée majeure de PostgreSQL exige un dump/restore : un simple changement de tag casse la base
        - dependency-name: "postgres"
          update-types: ["version-update:semver-major"]
  ```

  GitHub ne lit ce fichier que sur la **branche par défaut** du repo. Rappeler à l'utilisateur d'activer « Dependabot security updates » dans les réglages de sécurité du repo.
- Proposer de créer le projet dans le vault Obsidian depuis le template `_Templates/Projet développement` (Projet, Backlog, Sprints).

## 7. Vérifier avant de conclure

Lancer et montrer la sortie de chaque commande, ne rien affirmer sans elle :

- Backend : `npm run lint`, `npm run build`, `npm test`
- Frontend : `npm run lint`, `npm run build` ; `npx tsc -p tsconfig.app.json --listFilesOnly` doit lister des fichiers de `src/` (sinon le typecheck ne vérifie rien)
- `docker compose config` sans erreur
- `.github/dependabot.yml` existe, et chaque dossier qu'il cite existe aussi

Puis `git init` si besoin. Le premier commit (`chore: initialize project`) attend l'accord de l'utilisateur.

## Checklist finale

- [ ] Monorepo `backend/` `frontend/` `docs/` `database/`
- [ ] TypeScript `strict` des deux côtés
- [ ] Middlewares auth, erreurs, headers de sécurité, rate limit, validation Zod
- [ ] Migrations au démarrage, script SQL de base neuve
- [ ] Vitest sur une vraie base de test, premier test vert
- [ ] Proxy Vite `/api`, `services/api.ts` avec `credentials: "include"`, `AuthContext` + `PrivateRoute`
- [ ] Hook typecheck + lint dans `.claude/settings.json`
- [ ] `AGENTS.md` du projet rempli, `.env.example`, `.gitignore`
- [ ] Docker Compose et CI GitHub Actions
- [ ] `.github/dependabot.yml` (npm backend + frontend, GitHub Actions, Docker)
- [ ] Lint, build et tests verts, sortie montrée
