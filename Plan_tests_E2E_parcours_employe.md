# Plan de test End-to-End — Parcours Employé

**Application :** Billed — Gestion des notes de frais
**Parcours testé :** Employé
**Testeur :** Leïla (QA)
**Date :** Mars 2026
**Environnement :** Chrome (dernière version stable), back-end sur `http://localhost:5678`, front-end sur `http://127.0.0.1:8080`

---

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Employé | employee@test.tld | employee |

---

## Scénario 1 — Connexion employé

| N° | Description | Étapes | Résultat attendu | Statut |
|----|-------------|--------|-----------------|--------|
| 1.1 | Connexion réussie | 1. Aller sur `http://127.0.0.1:8080` <br> 2. Saisir `employee@test.tld` dans le champ email <br> 3. Saisir `employee` dans le champ mot de passe <br> 4. Cliquer sur le bouton « Se connecter Employé » | L'employé est redirigé vers la page « Mes notes de frais » | |
| 1.2 | Connexion avec email invalide | 1. Saisir `notanemail` dans le champ email <br> 2. Saisir n'importe quel mot de passe <br> 3. Cliquer sur « Se connecter Employé » | La connexion échoue, l'utilisateur reste sur la page Login | |
| 1.3 | Connexion avec mot de passe incorrect | 1. Saisir `employee@test.tld` dans le champ email <br> 2. Saisir `mauvaismdp` dans le champ mot de passe <br> 3. Cliquer sur « Se connecter Employé » | La connexion échoue, l'utilisateur reste sur la page Login | |

---

## Scénario 2 — Consultation de la liste des notes de frais

| N° | Description | Étapes | Résultat attendu | Statut |
|----|-------------|--------|-----------------|--------|
| 2.1 | Affichage de la liste | 1. Se connecter en tant qu'employé (cf. 1.1) | La page affiche un tableau avec les notes de frais existantes et leurs données : nom, date, montant, statut | |
| 2.2 | Ordre d'affichage antichronologique | 1. Se connecter en tant qu'employé <br> 2. Observer l'ordre des lignes du tableau | Les notes de frais sont affichées de la plus récente à la plus ancienne | |
| 2.3 | Affichage du statut | 1. Vérifier les colonnes « Statut » du tableau | Chaque note affiche l'un des statuts : « En attente », « Accepté » ou « Refused » | |
| 2.4 | Visualisation du justificatif (image) | 1. Cliquer sur l'icône œil 👁 d'une note dont le justificatif est une image (jpg/png) | Une modale s'ouvre et affiche l'image du justificatif | |
| 2.5 | Navigation vers NewBill | 1. Cliquer sur le bouton « Nouvelle note de frais » | L'employé est redirigé vers le formulaire de création de note de frais | |

---

## Scénario 3 — Création d'une nouvelle note de frais

| N° | Description | Étapes | Résultat attendu | Statut |
|----|-------------|--------|-----------------|--------|
| 3.1 | Affichage du formulaire | 1. Se connecter en tant qu'employé <br> 2. Cliquer sur « Nouvelle note de frais » | Le formulaire s'affiche avec tous les champs : type de dépense, nom, date, montant, TVA, %, commentaire, justificatif | |
| 3.2 | Envoi d'une note valide (justificatif jpg) | 1. Remplir tous les champs du formulaire <br> 2. Joindre un fichier `.jpg` comme justificatif <br> 3. Cliquer sur « Envoyer » | L'employé est redirigé vers « Mes notes de frais » ; la nouvelle note apparaît dans le tableau avec le statut « En attente » | |
| 3.3 | Envoi d'une note valide (justificatif png) | 1. Remplir tous les champs du formulaire <br> 2. Joindre un fichier `.png` comme justificatif <br> 3. Cliquer sur « Envoyer » | L'employé est redirigé vers « Mes notes de frais » ; la nouvelle note apparaît dans le tableau avec le statut « En attente » | |
| 3.4 | Envoi d'une note valide (justificatif jpeg) | 1. Remplir tous les champs du formulaire <br> 2. Joindre un fichier `.jpeg` comme justificatif <br> 3. Cliquer sur « Envoyer » | L'employé est redirigé vers « Mes notes de frais » ; la nouvelle note apparaît dans le tableau avec le statut « En attente » | |
| 3.5 | Justificatif avec extension invalide (pdf) | 1. Remplir tous les champs du formulaire <br> 2. Tenter de joindre un fichier `.pdf` | Le champ justificatif est vidé ; aucun upload n'est effectué ; l'employé ne peut pas envoyer le formulaire avec ce fichier | |
| 3.6 | Justificatif avec extension invalide (txt) | 1. Tenter de joindre un fichier `.txt` | Le champ justificatif est vidé ; aucun upload n'est effectué | |
| 3.7 | Champ obligatoire manquant | 1. Laisser le champ « Montant » vide <br> 2. Remplir tous les autres champs <br> 3. Cliquer sur « Envoyer » | Le formulaire n'est pas soumis ; une indication de champ obligatoire est affichée | |

---

## Scénario 4 — Navigation et persistance de session

| N° | Description | Étapes | Résultat attendu | Statut |
|----|-------------|--------|-----------------|--------|
| 4.1 | Retour arrière depuis NewBill | 1. Se connecter en tant qu'employé <br> 2. Cliquer sur « Nouvelle note de frais » <br> 3. Cliquer sur le bouton « Retour » du navigateur | L'employé reste connecté et se retrouve sur la page « Mes notes de frais » | |
| 4.2 | Retour arrière depuis la liste des notes de frais | 1. Se connecter en tant qu'employé <br> 2. Sur la page « Mes notes de frais », cliquer sur le bouton « Retour » du navigateur | L'employé reste connecté ; il ne peut pas retourner à la page Login via le bouton retour | |
| 4.3 | Déconnexion | 1. Se connecter en tant qu'employé <br> 2. Cliquer sur l'icône « Se déconnecter » | L'employé est redirigé vers la page Login | |