# ⏰ Chrona - Maîtrisez votre temps

**Chrona** est une application web moderne de gestion du temps et d'organisation personnelle, conçue pour vous aider à rester productif et à ne jamais oublier vos tâches importantes.

🎉 **Version 2.0** avec interface barre latérale, notifications avancées et historique complet !

## ✨ Fonctionnalités Principales

### 📅 Aujourd'hui (Dashboard)
- Aperçu intelligent de votre journée
- Tâches actives avec priorités visuelles
- Événements à venir
- Statistiques en temps réel
- Vue filtrée (pas de tâches archivées)

### 📋 Planification
- Vue hebdomadaire/mensuelle complète
- Gestion avancée des tâches
- Création rapide avec raccourcis
- Événements récurrents
- Calendrier interactif moderne

### 🎯 Objectifs
- Objectifs à court et long terme
- Suivi de progression visuel avec barres
- Jalons pour décomposer les objectifs
- Catégories et tags personnalisés
- Notifications d'échéance

### 📚 Historique (NOUVEAU !)
- **Archive automatique** des tâches terminées/manquées
- **Statistiques détaillées** : taux de réussite, tendances
- **Filtres avancés** : par statut, date, catégorie
- **Recherche instantanée** dans tout l'historique
- **Suppression en masse** avec mode sélection
- **Restauration** de tâches manquées

### 🔔 Système de Notifications **NOUVEAU**
- **Rappels automatiques** pour tâches et événements
- **Notifications personnalisables** (délai avant l'échéance)
- **Alertes d'échéance** pour les objectifs
- **Célébrations animées** quand vous terminez une tâche
- **Support natif** du navigateur (Notification API)

## 📱 Déploiement Mobile (PWA)

**Utilisez No Forget sur votre téléphone en 10 minutes !**

### Option 1 : PWA ⭐ **RECOMMANDÉ**

La solution la plus simple pour avoir l'app sur votre téléphone.

**Avantages** :
- ✅ Installation en 2 clics
- ✅ Fonctionne comme une app native
- ✅ Notifications push
- ✅ Fonctionne hors ligne
- ✅ Données sauvegardées localement
- ✅ **Gratuit à 100%**

**Guide rapide** : Voir `QUICKSTART_DEPLOY.md`  
**Guide complet** : Voir `DEPLOYMENT.md`

**En résumé** :
1. `npm run build` dans le dossier web
2. Déployer sur Netlify (glisser-déposer)
3. "Ajouter à l'écran d'accueil" sur mobile
4. **C'est tout ! 🎉**

## 📚 Documentation

- **`DEPLOY.md`** - Guide complet de déploiement (Netlify, Vercel, GitHub Pages)
- **`web/README.md`** - Documentation technique détaillée

## 🚀 Installation et Démarrage

### Version Web (Pour développement)

1. **Naviguer vers le dossier web**
   ```bash
   cd "No Forget app/web"
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

4. **Ouvrir dans le navigateur**
   ```
   http://localhost:5173
   ```

### Version Mobile (React Native)

#### Prérequis
- Node.js 14+ et npm
- Android Studio (pour Android)
- Xcode (pour iOS, macOS uniquement)
- React Native CLI

#### Étapes

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Lancer le Metro Bundler**
   ```bash
   npm start
   ```

3. **Lancer sur Android** (dans un autre terminal)
   ```bash
   npm run android
   ```

4. **Lancer sur iOS** (macOS uniquement)
   ```bash
   npm run ios
   ```

## 📁 Structure du Projet

### Version Web
```
web/
├── src/
│   ├── App.tsx                   # Composant principal avec navigation
│   ├── App.css                   # Styles globaux
│   ├── context/
│   │   └── AppContext.tsx        # Gestion d'état (Tasks, Events, Goals)
│   └── pages/
│       ├── DashboardPage.tsx     # 📅 Vue quotidienne
│       ├── DashboardPage.css
│       ├── PlanningPage.tsx      # 📋 Vue hebdomadaire
│       ├── PlanningPage.css
│       ├── GoalsPage.tsx         # 🎯 Objectifs long terme
│       └── GoalsPage.css
├── index.html
├── vite.config.ts
└── package.json
```

### Version Mobile
```
src/
├── App.tsx                       # Navigation React Native
├── context/
│   └── AppContext.tsx            # Même logique que la version web
└── screens/
    ├── DashboardScreen.tsx
    ├── PlanningScreen.tsx
    └── GoalsScreen.tsx
```

## 🛠️ Technologies Utilisées

### Frontend Web
- **React 18** avec TypeScript
- **Vite** - Build tool moderne et rapide
- **Context API** - Gestion d'état
- **LocalStorage** - Persistance des données

### Frontend Mobile
- **React Native 0.73** avec TypeScript
- **React Navigation 6** - Navigation entre écrans
- **AsyncStorage** - Stockage persistant
- **UUID** - Génération d'identifiants uniques

### Design
- **CSS3** avec variables CSS
- **Responsive Design** - Mobile First
- **Animations CSS** pour les transitions

## 💡 Guide d'Utilisation Quotidienne

### Routine du Matin (5 minutes)
1. **Ouvrez l'onglet "Aujourd'hui"**
2. Vérifiez vos tâches programmées
3. Ajustez les priorités si nécessaire
4. Cochez les tâches rapides déjà faites

### Pendant la Journée
1. **Ajoutez les tâches** dès qu'elles arrivent
2. **Mettez à jour le statut** des tâches en cours
3. **Cochez les tâches terminées** pour voir votre progression
4. Consultez les événements de la semaine dans "Planification"

### Routine du Soir (10 minutes)
1. **Revoyez votre journée** - Qu'avez-vous accompli ?
2. **Planifiez demain** - Ajoutez les tâches de demain
3. **Mettez à jour vos objectifs** - Progression, milestones
4. Célébrez vos victoires ! 🎉

### Planification Hebdomadaire (Dimanche soir)
1. Ouvrez l'onglet **"Planification"**
2. Vue d'ensemble de la semaine à venir
3. Répartissez vos tâches équitablement
4. Ajoutez les événements importants

### Revue Mensuelle
1. Onglet **"Objectifs"**
2. Évaluez vos objectifs mensuels
3. Créez de nouveaux objectifs pour le mois prochain
4. Ajustez vos objectifs à long terme

## 🚀 Fonctionnalités à Venir

- ✅ **Drag & Drop** pour réorganiser les tâches
- 🔔 **Notifications push** pour les rappels
- 📊 **Statistiques avancées** (productivité, temps passé)
- 🌙 **Mode sombre** pour le confort visuel
- 🏷️ **Tags personnalisés** et filtres avancés
- 🔍 **Recherche globale** dans toutes les données
- ☁️ **Synchronisation cloud** multi-appareils
- 📤 **Export PDF/CSV** de vos planifications
- 🎨 **Thèmes personnalisables**
- 🤝 **Partage de tâches** avec d'autres utilisateurs
- 📈 **Graphiques de progression** pour les objectifs

## 💾 Stockage des Données

### Version Web
- **LocalStorage** du navigateur
- Données stockées localement sur votre ordinateur
- Aucune connexion serveur requise
- Confidentialité totale de vos données

### Version Mobile
- **AsyncStorage** pour React Native
- Stockage local sécurisé sur l'appareil
- Les données ne quittent jamais votre téléphone
- Sauvegarde automatique à chaque modification

### Effacer les données
Pour réinitialiser l'application :
```javascript
// Dans la console du navigateur
localStorage.removeItem('no-forget-tasks');
localStorage.removeItem('no-forget-events');
localStorage.removeItem('no-forget-goals');
```

## 🐛 Dépannage

### Version Web

**L'application ne démarre pas**
```bash
# Vérifier que les dépendances sont installées
cd web && npm install

# Nettoyer le cache
rm -rf node_modules
npm install

# Relancer
npm run dev
```

**Les données ne se sauvegardent pas**
- Vérifiez que LocalStorage n'est pas désactivé dans votre navigateur
- Essayez en mode navigation privée pour tester
- Videz le cache du navigateur

### Version Mobile

**Metro Bundler ne démarre pas**
```bash
npx react-native start --reset-cache
```

**Erreur de build**
```bash
# Android
cd android && ./gradlew clean
cd .. && npm run android

# iOS
cd ios && pod install
cd .. && npm run ios
```

## 🎨 Personnalisation

Les couleurs principales sont définies dans `App.css` :
```css
:root {
  --primary: #3b82f6;      /* Bleu principal */
  --success: #10b981;      /* Vert succès */
  --danger: #ef4444;       /* Rouge alerte */
  --warning: #f59e0b;      /* Orange attention */
}
```

## 🤝 Contribution

Ce projet est personnel mais ouvert aux suggestions :
1. Identifiez un bug ou une amélioration
2. Créez une issue détaillée
3. Proposez une solution

## 📝 Licence

MIT License - Libre d'utilisation et de modification

## 📧 Contact & Support

Pour toute question :
- 📖 Consultez ce README
- 🐛 Signalez les bugs via les issues
- 💡 Partagez vos idées d'amélioration

---

<div align="center">

**✨ Créé avec passion pour vous aider à organiser votre vie ✨**

*No Forget - Planifiez, Organisez, Réussissez*

🌟 Si cette app vous aide, partagez-la ! 🌟

</div>
