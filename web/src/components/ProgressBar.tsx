import React, { useEffect, useRef } from 'react';
import './ProgressBar.css';

interface ProgressBarProps {
  percentage: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ percentage }) => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.width = `${percentage}%`;
    }
  }, [percentage]);

  return (
    <div className="progress-bar-container">
      <div ref={barRef} className="progress-bar-fill" />
    </div>
  );
};

export default ProgressBar;
