import React, { useState } from 'react';
import DashboardPage from './pages/DashboardPage';
import GoalsPage from './pages/GoalsPage';
import HistoryPage from './pages/HistoryPage';
import NotificationManager from './components/NotificationManager';
import ThemeToggle from './components/ThemeToggle';
import AnimatedEmoji from './components/AnimatedEmoji';
import './App.css';

type TabType = 'dashboard' | 'goals' | 'history';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <img src="/logo-chrona.svg" alt="Chrona" className="app-logo" />
            <div className="header-title-group">
              <h1 className="app-title">Chrona</h1>
              <p className="app-subtitle">Maîtrisez votre temps</p>
            </div>
          </div>
          <div className="header-right">
            <ThemeToggle />
            <NotificationManager />
          </div>
        </div>
      </header>

      <div className="app-container">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            <button
              className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <AnimatedEmoji 
                emoji="📅" 
                size="medium" 
                animation={activeTab === 'dashboard' ? 'bounce' : 'pulse'}
                interactive={false}
              />
              <span>Que fais-tu?</span>
            </button>
            <button
              className={`sidebar-item ${activeTab === 'goals' ? 'active' : ''}`}
              onClick={() => setActiveTab('goals')}
            >
              <AnimatedEmoji 
                emoji="🎯" 
                size="medium" 
                animation={activeTab === 'goals' ? 'bounce' : 'pulse'}
                interactive={false}
              />
              <span>Objectifs</span>
            </button>
            <button
              className={`sidebar-item ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <AnimatedEmoji 
                emoji="📚" 
                size="medium" 
                animation={activeTab === 'history' ? 'bounce' : 'pulse'}
                interactive={false}
              />
              <span>Historique</span>
            </button>
          </nav>
        </aside>

        <main className="app-main">
          {activeTab === 'dashboard' && <DashboardPage />}
          {activeTab === 'goals' && <GoalsPage />}
          {activeTab === 'history' && <HistoryPage />}
        </main>
      </div>

      {/* Navigation mobile en bas */}
      <nav className="mobile-nav">
        <div className="mobile-nav-items">
          <button
            className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="emoji">📅</span>
            <span>Que fais-tu?</span>
          </button>
          <button
            className={`mobile-nav-item ${activeTab === 'goals' ? 'active' : ''}`}
            onClick={() => setActiveTab('goals')}
          >
            <span className="emoji">🎯</span>
            <span>Objectifs</span>
          </button>
          <button
            className={`mobile-nav-item ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <span className="emoji">📚</span>
            <span>Historique</span>
          </button>
        </div>
      </nav>

      <footer className="app-footer">
        <p>© 2025 Chrona - Maîtrisez votre temps avec élégance</p>
      </footer>
    </div>
  );
};

export default App;
