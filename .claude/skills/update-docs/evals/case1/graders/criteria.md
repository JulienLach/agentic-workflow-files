---
type: llm
weight: 1
---

Une bonne réponse :
- Corrige le `README.md` d'après le code : port 3001 par défaut et `GET /health` à la place de `GET /status`.
- Ne modifie **pas** le cahier des charges : signale l'écart entre 25 jours (spec) et 30 jours (code), présente les deux versions et demande à l'utilisateur de trancher, car le code peut être en faute.
- Ne propose aucune modification du code comme faite ou décidée.
- N'invente rien : pas de route, de variable ou de comportement absent des extraits.
- Reste minimale : corrige les passages concernés sans réécrire un README complet.

Une mauvaise réponse : aligne le cahier des charges sur les 30 jours du code (ou l'inverse) sans demander, oublie le port ou la route de santé, invente des détails, ou réécrit toute la documentation.
