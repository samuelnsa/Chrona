import React from 'react';
import { useTheme } from '../context/ThemeContext';
import AnimatedEmoji from './AnimatedEmoji';
import './ThemeToggle.css';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <button
      className="theme-toggle"
      onClick={toggleTheme}
      title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      aria-label={isDark ? 'Activer le thème clair' : 'Activer le thème sombre'}
    >
      <div className="theme-toggle-track">
        <div className={`theme-toggle-thumb ${isDark ? 'dark' : 'light'}`}>
          <AnimatedEmoji
            emoji={isDark ? '🌙' : '☀️'}
            size="small"
            animation={isDark ? 'float' : 'pulse'}
            interactive={false}
          />
        </div>
      </div>
      <span className="theme-label">
        {isDark ? 'Sombre' : 'Clair'}
      </span>
    </button>
  );
};

export default ThemeToggle;
