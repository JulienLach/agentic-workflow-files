---
name: update-docs
description: Met à jour la documentation d'un projet (README, docs/architecture.md, docs/runbook.md, doc d'API, schémas Mermaid, CHANGELOG) à partir du code réel et de l'historique git, sans jamais toucher au code. Utiliser avant une PR qui change l'architecture, l'API, la configuration ou le déploiement, ou quand l'utilisateur demande d'écrire, de vérifier ou de rafraîchir la doc d'un projet.
---

Mets à jour la documentation pour : $ARGUMENTS

Objectif : la doc dit ce que le code fait **aujourd'hui**. Une doc périmée est pire que pas de doc, parce qu'on la croit.

## Règles

- **Ne documenter que ce qui a été lu ou exécuté.** Pas de paramètre supposé, pas de valeur par défaut devinée. Si un comportement n'est pas clair : le vérifier, ou ne pas l'écrire et le signaler. Jamais de formulation vague pour masquer un doute.
- **Ne jamais modifier le code**, même un commentaire ou une faute de frappe. Un défaut repéré se signale.
- **Ne pas modifier `AGENTS.md` ni `CLAUDE.md`** : ce sont des instructions pour les agents, écrites à la main. Si leur contenu est faux, le signaler avec la correction proposée.
- **Pas de nouveau fichier de doc sans accord.** Compléter d'abord les fichiers existants.
- **Jamais de secret** (mot de passe, token, clé) : écrire le nom de la variable et où la trouver.

## 1. Délimiter

- Si une cible est donnée (fichier, module, feature), s'y tenir.
- Sinon, partir de ce qui a changé sur la branche courante par rapport à sa branche de base (`develop` ou `main`), modifications non commitées comprises : `git log`, `git diff --stat`, puis lecture des fichiers concernés.
- Sur la branche principale sans modification en cours, demander la cible plutôt que de relire tout le projet.

Lire l'`AGENTS.md` du projet : il peut imposer des règles de doc (quel fichier mettre à jour, quand).

## 2. Repérer la doc touchée

Lister les fichiers de doc existants, puis chercher dedans (`grep`) les noms modifiés : routes, tables, variables, commandes, services.

| Changement dans le code | Doc à vérifier |
| --- | --- |
| Entité, table, flux, service, intégration externe | `docs/architecture.md` et ses schémas Mermaid |
| Déploiement, variable d'environnement, cron, sauvegarde, secret | `docs/runbook.md`, doc de déploiement, `README.md` |
| Route ajoutée, modifiée ou supprimée | Doc d'API si elle existe |
| Installation, commandes, prérequis | `README.md` |
| Changement visible par l'utilisateur | `CHANGELOG.md` s'il existe, dans son format |

Un refacto interne sans effet sur ces points ne demande en général **aucune** mise à jour : le dire et s'arrêter là.

## 3. Traiter les écarts entre la doc et le code

- **Doc technique** (architecture, runbook, README, API) : elle décrit l'existant. Si elle est périmée dans le périmètre, la corriger ; hors périmètre, la signaler.
- **Doc d'intention** (cahier des charges, spec, règles métier) : elle décrit ce qui est **voulu**. Ne jamais l'aligner sur le code : un écart peut être un bug. Présenter les deux versions et laisser l'utilisateur trancher.
- Même règle si on ne sait pas qui a raison entre le code et la doc.

## 4. Écrire

- Modification minimale : mettre à jour les passages concernés, ne pas réécrire le document.
- Suivre le document en place : langue, ton, niveau de détail, numérotation. Mettre à jour la table des matières, les liens internes et la date de mise à jour s'il y en a.
- **Expliquer le pourquoi** d'un choix seulement s'il est établi (commit, spec, échange avec l'utilisateur). Sinon, poser la question.
- Supprimer ce qui n'existe plus, au lieu d'ajouter la nouvelle version à côté de l'ancienne.
- Schémas en Mermaid dans le Markdown, jamais en image. Un label qui contient un point se met entre guillemets (`A["api.ts"]`).
- Runbook : des commandes à copier telles quelles, dans l'ordre, avec le résultat attendu.

## 5. Vérifier

- Chaque chemin, commande, route, variable et table cité existe dans le code (`grep`, `ls`).
- Les commandes sans effet de bord sont lancées. Celles qui touchent la production, des données ou des secrets ne sont **jamais** exécutées : les relire seulement, et les lister comme non testées.
- Les liens internes et les ancres fonctionnent.
- `git diff --stat` : ce skill n'a modifié que des fichiers de documentation.

## Format de réponse

- **Mis à jour** : `fichier:ligne` + ce qui change, en une phrase
- **Vérifié** : ce qui a été lancé ou contrôlé, et ce qui n'a pas pu l'être
- **Écarts à trancher** : ce que dit la doc, ce que fait le code, la question à régler
- **Non documenté** : ce qui reste incertain, et ce qu'il faudrait pour le savoir

Omettre les sections vides. Ne pas recopier la doc dans la réponse : elle est sur le disque.
