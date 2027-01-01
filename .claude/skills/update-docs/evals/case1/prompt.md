---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Utilise le skill `update-docs`. Je n'ai pas de repo sous la main : donne-moi directement les passages de doc corrigés dans ta réponse.

Code actuel (`backend/server.ts`) :

```ts
const PORT = Number(process.env.PORT ?? 3001);
app.use("/api/leaves", authenticateToken, leaveRoutes);
app.get("/health", (_req, res) => res.json({ status: "ok" }));
```

Code actuel (`backend/services/leave.services.ts`) :

```ts
const MAX_DAYS_PER_REQUEST = 30;
if (days > MAX_DAYS_PER_REQUEST) throw createError(409, "Demande trop longue");
```

`README.md` :

> L'API écoute sur le port 3000 par défaut (variable `PORT`). Vérifier qu'elle tourne avec `GET /status`.

`docs/cahier-des-charges.md` :

> Une demande de congé ne peut pas dépasser 25 jours.
