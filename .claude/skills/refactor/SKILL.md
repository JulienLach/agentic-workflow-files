---
name: refactor
description: Guide un refacto structuré et sécurisé. Utiliser quand l'utilisateur veut améliorer du code existant sans changer son comportement (lisibilité, DRY, découpage, performance).
---

Aide-moi à refactorer : $ARGUMENTS

Procède dans cet ordre strict - ne touche jamais au code sans avoir complété les étapes précédentes.

## 1. Analyse du code existant

Avant toute modification :
- Lire et comprendre le code dans son contexte (fichiers liés, appelants, dépendances)
- Identifier les tests existants qui couvrent ce code (`backend/test/`, composants testés)
- **Établir l'état de départ** : lancer ces tests avant toute modification et noter ceux qui échouent déjà. Sans ce relevé, impossible de savoir si un échec final vient du refacto
- Lister les **problèmes concrets** qui justifient le refacto :
  - Duplication (DRY)
  - Fonction trop longue ou trop complexe (> ~20 lignes, trop de responsabilités)
  - Nommage ambigu
  - Couplage fort entre modules
  - Pattern incohérent avec le reste du projet

## 2. Périmètre et règle d'or

**Règle d'or : le comportement observable ne doit pas changer.**

Définir clairement :
- Ce qui **change** : structure interne, nommage, découpage
- Ce qui **ne change pas** : interface publique, types, comportement, réponses API

Si le refacto implique de changer une interface publique (signature de fonction, contrat d'API), **signaler explicitement** que c'est un breaking change et lister les appelants impactés.

## 3. Plan avant action

Présenter le plan de refacto **avant d'écrire la moindre ligne** :
- Quels fichiers sont modifiés
- Quelles fonctions/classes sont extraites, renommées, fusionnées
- Dans quel ordre les modifications seront appliquées (pour rester dans un état fonctionnel à chaque étape)

Attendre validation avant de continuer.

## 4. Application par étapes

- **Si aucun test ne couvre le code**, commencer par en écrire un qui fige le comportement **actuel**, bizarreries comprises, et vérifier qu'il passe avant le refacto. Si c'est impossible, le dire dans le plan de l'étape 3 : le refacto se fait alors sans filet, à l'utilisateur de décider
- Appliquer le refacto **une étape à la fois**
- Après chaque étape significative, vérifier que le code compile (`npm run build`) et relancer les tests concernés
- Ne jamais mélanger refacto et correction de bug dans le même changement - si un bug est découvert en route, le signaler séparément

## 5. Vérification finale

- [ ] Suite complète lancée une fois (`npm test`), sortie montrée : aucun échec de plus qu'à l'état de départ
- [ ] Aucun test modifié, désactivé (`skip`) ou supprimé pour faire passer la suite. Un test à adapter signale un changement de comportement ou d'interface : le justifier
- [ ] Pas de régression sur les types TypeScript (`npm run build` sans erreur)
- [ ] Le comportement observable est identique (même réponses API, même rendu)
- [ ] Le code est cohérent avec les conventions du projet (nommage, structure)
- [ ] Pas de code mort laissé en place

## Format de réponse

- Expliquer **pourquoi** chaque décision de refacto améliore le code (ton pédagogique)
- Indiquer **fichier + ligne** pour chaque modification
- Si un choix d'architecture n'est pas évident, présenter les alternatives et justifier le choix retenu
- Signaler tout risque de régression identifié en cours de route
