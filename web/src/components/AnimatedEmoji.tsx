import React, { useState } from 'react';
import './AnimatedEmoji.css';

interface AnimatedEmojiProps {
  emoji: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  animation?: 'bounce' | 'spin' | 'pulse' | 'shake' | 'wave' | 'float';
  onClick?: () => void;
  tooltip?: string;
  interactive?: boolean;
}

const AnimatedEmoji: React.FC<AnimatedEmojiProps> = ({
  emoji,
  size = 'medium',
  animation = 'pulse',
  onClick,
  tooltip,
  interactive = true,
}) => {
  const [isClicked, setIsClicked] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    if (!interactive) return;

    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 600);

    // Créer des particules d'explosion
    const rect = e.currentTarget.getBoundingClientRect();
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }));
    
    setParticles(newParticles);
    setTimeout(() => setParticles([]), 1000);

    if (onClick) onClick();
  };

  const className = [
    'animated-emoji',
    `size-${size}`,
    `animation-${animation}`,
    interactive && 'interactive',
    isClicked && 'clicked',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="animated-emoji-wrapper">
      <span
        className={className}
        onClick={handleClick}
        title={tooltip}
        {...(interactive && { role: 'button', tabIndex: 0 })}
      >
        {emoji}
      </span>
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="emoji-particle"
          style={{
            left: `${particle.x}px`,
            top: `${particle.y}px`,
          }}
        >
          ✨
        </span>
      ))}
    </div>
  );
};

export default AnimatedEmoji;

// Composant pour des célébrations
export const CelebrationEmoji: React.FC<{ show: boolean; onComplete?: () => void }> = ({
  show,
  onComplete,
}) => {
  React.useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="celebration-overlay">
      <div className="celebration-emojis">
        {['🎉', '✨', '🎊', '🌟', '💫', '⭐', '🎈', '🏆'].map((emoji, i) => (
          <span
            key={i}
            className="celebration-emoji"
            style={{
              animationDelay: `${i * 0.1}s`,
              left: `${10 + i * 10}%`,
            }}
          >
            {emoji}
          </span>
        ))}
      </div>
    </div>
  );
};

// Composant pour afficher l'humeur/énergie
export const MoodIndicator: React.FC<{ 
  mood: 'happy' | 'neutral' | 'tired' | 'motivated';
  label?: string;
}> = ({ mood, label }) => {
  const moodEmojis = {
    happy: '😊',
    neutral: '😐',
    tired: '😴',
    motivated: '🔥',
  };

  const moodAnimations = {
    happy: 'bounce',
    neutral: 'pulse',
    tired: 'float',
    motivated: 'shake',
  };

  return (
    <div className="mood-indicator">
      <AnimatedEmoji
        emoji={moodEmojis[mood]}
        animation={moodAnimations[mood] as any}
        size="large"
        tooltip={label}
      />
      {label && <span className="mood-label">{label}</span>}
    </div>
  );
};
