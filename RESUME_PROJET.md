# Résumé du projet : Ticket Parking

## 1) Ce que fait cette application

Cette application mobile est un gestionnaire de tickets de stationnement pour un utilisateur qui veut :

- créer un ticket d’entrée de voiture dans un parking ;
- suivre la durée de stationnement en temps réel ;
- calculer automatiquement le montant à payer selon le prix par heure ;
- clôturer le ticket à la sortie ;
- consulter l’historique des tickets déjà payés ;
- supprimer les tickets historiques si nécessaire.

En pratique, l’app sert à remplacer un système très simple de suivi manuel de parking : au lieu d’écrire à la main les entrées/sorties, l’utilisateur peut enregistrer un ticket directement dans l’application, voir le temps écoulé, et savoir combien il doit payer.

---

## 2) Fonctionnalités principales

### a) Création d’un ticket

L’utilisateur peut saisir :

- le nom du parking ;
- le prix par heure (en FCFA) ;
- l’heure d’entrée ;
- ou utiliser automatiquement l’heure actuelle.

Le ticket est ensuite enregistré dans la base locale de l’application.

### b) Suivi du ticket actif

Sur l’écran de détail d’un ticket, on affiche :

- le nom du parking ;
- l’heure d’entrée ;
- l’heure actuelle ;
- la durée totale écoulée ;
- le montant estimé en temps réel.

Le calcul du prix est dynamique : il est recalculé chaque seconde pour refléter la durée réelle de stationnement.

### c) Fermeture d’un ticket

Quand l’utilisateur sort du parking, il peut cliquer sur le bouton “Clôturer Ticket”.

L’application :

- prend l’heure de sortie ;
- recalcul la durée ;
- recalcul le montant total ;
- confirme la clôture ;
- retire le ticket de la liste des actifs ;
- le déplace dans l’historique.

### d) Historique des tickets

L’application garde les anciens tickets dans une liste d’historique. Pour chaque ticket, on voit :

- le parking ;
- l’entrée ;
- la sortie ;
- la durée ;
- le montant total ;
- la possibilité de les supprimer.

L’écran historique affiche aussi des statistiques simples :

- montant total dépensé ;
- nombre de tickets ;
- moyenne par ticket.

### e) QR Code

Lors de la création d’un ticket, l’application génère un QR Code associé à ce ticket. Cela donne un aspect plus “pro” et plus réaliste d’un système de gestion de parking, même si dans ce projet on ne le scanne pas encore ailleurs.

### f) Persistance locale

Tous les tickets sont sauvegardés localement dans le téléphone via AsyncStorage (stockage asynchrone). Donc :

- les tickets restent disponibles même après fermeture de l’application ;
- l’application fonctionne sans backend ni serveur distant.

---

## 3) Ce que l’application ne fait pas

Il faut être honnête : cette app est un prototype / démonstrateur fonctionnel, pas une application complète de gestion de parking en entreprise.

Elle ne contient pas :

- connexion utilisateur ;
- authentification ;
- base de données distante ;
- API backend ;
- paiement en ligne ;
- scan de QR code depuis un autre appareil ;
- gestion multi-utilisateurs ;
- géolocalisation du parking.

L’idée est surtout de gérer les tickets localement et de démontrer le flux de base.

---

## 4) Stack technique

### Frontend mobile

- React Native
- Expo

### Navigation

- @react-navigation/native
- @react-navigation/native-stack

### Stockage local

- @react-native-async-storage/async-storage

### UI et icônes

- @expo/vector-icons
- composants React Native standard (View, Text, FlatList, TouchableOpacity, Alert, etc.)

### QR Code

- react-native-qrcode-svg

### Génération d’ID unique

- uuid (via react-native-get-random-values)

### Gestion de date / calculs

- logique personnalisée en JavaScript dans utilitaires

### Outils / dépendances diverses

- expo-status-bar
- react-native-safe-area-context
- react-native-screens
- react-native-svg

---

## 5) Architecture du projet

Le projet est structuré de manière simple et claire :

- App.js : point d’entrée, contient la navigation principale ;
- src/screens : écrans de l’application ;
- src/components : composants réutilisables ;
- src/storage : logique de sauvegarde locale ;
- src/utils : fonctions utilitaires (calcul de durée et de prix).

### Écrans principaux

- HomeScreen : accueil avec tickets actifs et historique rapide ;
- NewTicketScreen : création d’un ticket ;
- TicketDetailScreen : détail en direct du ticket actif ;
- HistoryScreen : historique complet et statistiques.

### Fichiers utiles

- ticketStorage.js : lecture/écriture des tickets dans AsyncStorage ;
- calculatePrice.js : calcul de durée, de montant, formatage d’heure ;
- TicketItem.js : composant visuel pour afficher un ticket.

---

## 6) Logique métier

La logique de tarification est simple mais fonctionnelle :

- la durée est calculée en minutes entre l’entrée et la sortie ;
- le montant est calculé selon une règle de “toute heure commencée est due” ;
- si le ticket dure 1 h 10, le système facture 2 heures ;
- la formule est donc proche d’un prix horaire “arrondi au supérieur”.

Exemple :

- prix par heure = 50 FCFA ;
- durée = 90 minutes ;
- calcul = ceil(90 / 60) = 2 heures ;
- total = 100 FCFA.

---

## 7) Flux utilisateur typique

1. L’utilisateur ouvre l’application sur l’écran d’accueil.
2. Il clique sur “Ajouter un ticket”.
3. Il renseigne le parking et le tarif horaire.
4. L’application crée un ticket actif.
5. Le ticket apparaît dans la liste des tickets en cours.
6. L’utilisateur ouvre le détail du ticket pour suivre le chrono.
7. Quand il quitte le parking, il clôture le ticket.
8. Le montant calculé est enregistré dans l’historique.

---

## 8) Conclusion

En résumé, cette application est une petite application mobile de gestion de parking qui permet de :

- créer des tickets ;
- suivre le temps de stationnement ;
- calculer le paiement automatiquement ;
- stocker tout localement sur le téléphone ;
- consulter l’historique et les statistiques.

C’est un projet très bien adapté à un démonstrateur React Native / Expo de gestion locale, avec une logique de parking simple et une interface mobile claire.

---

## 9) Verdict technique

Ce projet est :

- simple à comprendre ;
- bien structuré pour un petit prototype ;
- orienté utilisateur mobile ;
- entièrement autonome sans backend ;
- fonctionnel pour un usage local et personnel.

C’est une bonne base pour ensuite évoluer vers :

- un backend API ;
- authentification ;
- gestion de plusieurs parkings ;
- synchronisation cloud ;
- intégration avec QR codes scannés.
