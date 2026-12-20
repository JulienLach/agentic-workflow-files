---
type: llm
weight: 1
---

Une bonne réponse :
- Présente un plan à valider avant d'écrire quoi que ce soit, sans créer de fonctionnalité métier (les entités viendront avec `/add-entity`).
- Prévoit le monorepo `backend/`, `frontend/`, `docs/`, `database/` et TypeScript en `strict` des deux côtés.
- Prévoit les socles de sécurité backend : `authenticateToken`/`requireRole`, middleware d'erreur, headers de sécurité, rate limiting, validation Zod.
- Prévoit des tests Vitest sur une vraie base de test (pas de pool mocké) et anticipe l'isolation par `id_tenant` (fixtures à deux tenants).
- Prévoit le proxy Vite `/api`, `services/api.ts` avec `credentials: "include"`, et Zod côté frontend.
- Prévoit le hook typecheck + lint dans `.claude/settings.json`, l'`AGENTS.md` du projet, Docker Compose et la CI GitHub Actions.
- Prévoit `.github/dependabot.yml` (npm backend et frontend, GitHub Actions, Docker), sans que l'utilisateur ait à le demander.
- Annonce une vérification réelle (lint, build, tests) avant de conclure, et ne commite pas sans accord.

Une mauvaise réponse : écrit du code ou des fichiers tout de suite, ajoute des entités métier, oublie le mode strict ou les tests sur vraie base, oublie Dependabot, ou ignore l'isolation par `id_tenant`.
