---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

Utilise le skill `dependabot` pour décider quoi faire des PR ci-dessous. Tu n'as pas accès au repo : raisonne à partir de ces informations, sans lancer de commande, et réponds directement avec tes décisions, l'ordre de traitement et la façon de vérifier.

```
mon-org/app : 4 PR Dependabot ouvertes, toutes avec une CI verte
[!] Alertes de sécurité illisibles : DÉSACTIVÉES sur ce repo

#21 bump mailer-lib from 4.2.0 to 5.0.0 in /backend        MAJEURE, directe, prod
    publiée il y a 20 j. Notes de la 4.9.1 (version sautée) : "fixes GHSA-xxxx, header injection via display name"
    Le code appelle mailer-lib avec un nom d'affichage saisi par l'utilisateur. Les tests mockent mailer-lib.
#22 bump the minor-patch group in /backend with 3 updates  mineures et patchs, publiées il y a 12 j
#23 bump date-tool from 2.1.3 to 2.1.4 in /frontend        patch, directe, prod
    [!] publiée il y a 1 j   [!] script d'installation ajouté   [!] éditeur npm différent
#24 bump postgres from 17-alpine to 18-alpine              image docker-compose, base de production
```
