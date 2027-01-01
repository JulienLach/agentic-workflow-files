---
name: debug
description: Guide un débogage structuré. Utiliser quand l'utilisateur a un bug, une erreur, un comportement inattendu ou un crash à résoudre.
---

Aide-moi à déboguer le problème suivant : $ARGUMENTS

Procède dans cet ordre :

## 1. Compréhension du problème

- Reformule le **comportement attendu** vs le **comportement observé**
- Identifie le périmètre : backend / frontend / base de données / réseau / configuration
- Si le problème n'est pas clair, pose les questions de clarification nécessaires avant de continuer

## 2. Localisation du bug

Trace le flux d'exécution selon l'architecture :

**Backend** : `Route → Middleware (auth) → Validator (Zod) → Service → Data model → PostgreSQL`

**Frontend** : `Composant → Hook → services/api.ts → Backend`

- Identifie les fichiers et fonctions suspects avec leur chemin (`fichier:ligne`)
- Vérifie les logs (Winston côté backend, console côté frontend)
- Vérifie les réponses réseau dans l'onglet Network des DevTools si applicable

## 3. Hypothèses et vérifications

- Liste les causes possibles, de la plus probable à la moins probable
- Pour chaque hypothèse, indique comment la confirmer ou l'infirmer :
  - Log à ajouter temporairement
  - Valeur à inspecter dans le debugger
  - Requête SQL à tester directement en base
  - Appel API à reproduire dans un client REST (curl, Postman)

## 4. Reproduire avant de corriger

- Écris un test qui **échoue à cause du bug**, et lance-le : il doit échouer pour la bonne raison (le symptôme décrit, pas une erreur d'import ou de configuration)
- Si un test n'est pas adapté (configuration, infrastructure, affichage), utilise une autre reproduction répétable : requête `curl`, requête SQL, parcours dans le navigateur
- Si le bug n'est pas reproductible, dis-le et n'annonce pas de correction certaine : ajoute de quoi l'observer (log ciblé) ou demande ce qui manque

Pourquoi : un test écrit après la correction passe du premier coup, donc il ne prouve pas qu'il aurait détecté le bug.

## 5. Correction

- Propose la **correction minimale** qui résout le problème sans effet de bord
- Explique **pourquoi** ça corrige le bug (ton pédagogique - comprendre, pas juste corriger)
- Si la correction touche des données ou une migration SQL, signaler clairement le risque et prévoir un rollback
- Ne pas refactorer du code hors du périmètre du bug : un défaut voisin se signale, il ne se corrige pas au passage
- Ne pas masquer le symptôme (`try/catch` qui avale l'erreur, valeur de repli silencieuse)
- Relance la reproduction de l'étape 4 : elle doit maintenant passer. Lance ensuite la suite complète une fois, et montre la sortie

## 6. Prévention

- Garde le test de l'étape 4 dans la suite : c'est lui qui empêche la régression. S'il n'y en a pas, explique pourquoi
- Identifie si c'est un pattern récurrent à surveiller ailleurs dans le projet

## Format de réponse

- Ton pédagogique : explique les concepts si nécessaire pour que l'utilisateur comprenne
- Toujours indiquer **fichier + ligne** pour chaque élément mentionné
- Va chercher toi-même le code, les logs et les données accessibles ; ne demande à l'utilisateur que ce que tu ne peux pas obtenir (accès, reproduction sur son poste)
- Si la cause n'est pas confirmée, dis-le, avec l'hypothèse la plus probable et la vérification qui la trancherait
