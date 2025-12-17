# ✨ No Forget - Version Web

Application web moderne pour planifier et organiser vos journées, vos tâches et vos objectifs.

## 🎯 Fonctionnalités

- � **Dashboard Quotidien** - Vue d'ensemble de votre journée avec statistiques et progression
- 📋 **Planification Hebdomadaire** - Organisez votre semaine en vue grille avec tâches et événements
- 🎯 **Objectifs à Long Terme** - Définissez et suivez vos objectifs avec milestones et progression

## Installation

```bash
cd web
npm install
```

## Lancer en développement

```bash
npm run dev
```

L'application s'ouvrira automatiquement sur `http://localhost:5173`

## Build pour production

```bash
npm run build
```

Les fichiers optimisés seront dans le dossier `dist/`

## 🛠️ Technologies utilisées

- **React 18** - Libraire UI moderne
- **TypeScript** - Typage statique pour moins d'erreurs
- **Vite** - Build tool ultra-rapide
- **LocalStorage** - Stockage persistant local
- **Context API** - Gestion d'état globale

## 📁 Structure des fichiers

```
src/
├── pages/                    # Pages de l'application
│   ├── DashboardPage.tsx     # Vue quotidienne
│   ├── DashboardPage.css
│   ├── PlanningPage.tsx      # Vue hebdomadaire
│   ├── PlanningPage.css
│   ├── GoalsPage.tsx         # Objectifs long terme
│   └── GoalsPage.css
├── context/                  # Gestion d'état
│   └── AppContext.tsx        # Tasks, Events, Goals
├── App.tsx                   # Composant principal + navigation
├── App.css                   # Styles globaux
├── main.tsx                  # Point d'entrée
└── index.css                 # Reset CSS
```

## Compatibilité navigateur

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 💾 Stockage des Données

Toutes les données sont stockées **localement** dans le navigateur (localStorage) :
- ✅ Aucune donnée n'est envoyée sur un serveur
- ✅ Confidentialité totale garantie
- ✅ Fonctionne hors ligne
- ✅ Sauvegarde automatique à chaque modification

### Clés LocalStorage utilisées
- `no-forget-tasks` - Toutes vos tâches
- `no-forget-events` - Tous vos événements
- `no-forget-goals` - Tous vos objectifs

## 🐛 Dépannage

### L'application ne démarre pas
```bash
# Supprimer node_modules et réinstaller
rm -rf node_modules
npm install
npm run dev
```

### Les données ne persistent pas
- Vérifiez que localStorage n'est pas désactivé dans votre navigateur
- Assurez-vous de ne pas être en navigation privée
- Essayez de vider le cache du navigateur
- Vérifiez la console pour d'éventuelles erreurs

### Erreur de compilation TypeScript
```bash
# Nettoyer et reconstruire
npm run build
npm run dev
```

## Support des navigateurs

| Navigateur | Support |
|-----------|---------|
| Chrome    | ✅ Oui  |
| Firefox   | ✅ Oui  |
| Safari    | ✅ Oui  |
| Edge      | ✅ Oui  |
| IE 11     | ❌ Non  |
