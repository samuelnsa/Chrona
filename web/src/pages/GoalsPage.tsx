import React, { useState } from 'react';
import { useAppContext, Goal, GoalPeriod, Milestone } from '../context/AppContext';
import { v4 as uuidv4 } from 'uuid';
import './GoalsPage.css';

const GoalsPage: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal, updateGoalProgress, toggleMilestone } = useAppContext();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [filterPeriod, setFilterPeriod] = useState<GoalPeriod | 'all'>('all');

  // Formulaire
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [goalPeriod, setGoalPeriod] = useState<GoalPeriod>('monthly');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [goalCategory, setGoalCategory] = useState('');
  const [milestones, setMilestones] = useState<string[]>(['']);

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalTitle(goal.title);
    setGoalDescription(goal.description);
    setGoalPeriod(goal.period);
    setGoalTargetDate(goal.targetDate || '');
    setGoalCategory(goal.category || '');
    setMilestones(goal.milestones.map(m => m.title));
    setShowAddModal(true);
  };

  const handleSaveGoal = () => {
    if (!goalTitle.trim()) {
      alert('Veuillez entrer un titre pour l\'objectif');
      return;
    }

    const goalMilestones: Milestone[] = milestones
      .filter(m => m.trim())
      .map(title => ({
        id: uuidv4(),
        title,
        isCompleted: false,
      }));

    if (editingGoal) {
      updateGoal(editingGoal.id, {
        title: goalTitle,
        description: goalDescription,
        period: goalPeriod,
        targetDate: goalTargetDate || undefined,
        category: goalCategory || undefined,
        milestones: goalMilestones,
      });
    } else {
      addGoal({
        title: goalTitle,
        description: goalDescription,
        period: goalPeriod,
        targetDate: goalTargetDate || undefined,
        category: goalCategory || undefined,
        progress: 0,
        milestones: goalMilestones,
        isCompleted: false,
      });
    }

    resetForm();
    setShowAddModal(false);
    setEditingGoal(null);
  };

  const resetForm = () => {
    setGoalTitle('');
    setGoalDescription('');
    setGoalPeriod('monthly');
    setGoalTargetDate('');
    setGoalCategory('');
    setMilestones(['']);
  };

  const handleDeleteGoal = (goalId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet objectif ?')) {
      deleteGoal(goalId);
    }
  };

  const addMilestoneField = () => {
    setMilestones([...milestones, '']);
  };

  const updateMilestoneField = (index: number, value: string) => {
    const updated = [...milestones];
    updated[index] = value;
    setMilestones(updated);
  };

  const removeMilestoneField = (index: number) => {
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const calculateProgress = (goal: Goal) => {
    if (goal.milestones.length === 0) return goal.progress;
    const completed = goal.milestones.filter(m => m.isCompleted).length;
    return Math.round((completed / goal.milestones.length) * 100);
  };

  const getPeriodLabel = (period: GoalPeriod) => {
    const labels = {
      daily: '📆 Quotidien',
      weekly: '📅 Hebdomadaire',
      monthly: '📋 Mensuel',
      quarterly: '🗓️ Trimestriel',
      yearly: '📊 Annuel',
      'long-term': '🎯 Long terme',
    };
    return labels[period];
  };

  const getPeriodColor = (period: GoalPeriod) => {
    const colors = {
      daily: '#3b82f6',
      weekly: '#10b981',
      monthly: '#f59e0b',
      quarterly: '#8b5cf6',
      yearly: '#ef4444',
      'long-term': '#6366f1',
    };
    return colors[period];
  };

  const filteredGoals = filterPeriod === 'all' 
    ? goals 
    : goals.filter(g => g.period === filterPeriod);

  const sortedGoals = [...filteredGoals].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    return b.updatedAt - a.updatedAt;
  });

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <h2>🎯 Mes Objectifs</h2>
          <p className="subtitle">Définissez et suivez vos objectifs à court et long terme</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          ➕ Nouvel objectif
        </button>
      </div>

      <div className="filter-section">
        <button
          className={`filter-btn ${filterPeriod === 'all' ? 'active' : ''}`}
          onClick={() => setFilterPeriod('all')}
        >
          Tous
        </button>
        <button
          className={`filter-btn ${filterPeriod === 'daily' ? 'active' : ''}`}
          onClick={() => setFilterPeriod('daily')}
        >
          📆 Quotidien
        </button>
        <button
          className={`filter-btn ${filterPeriod === 'weekly' ? 'active' : ''}`}
          onClick={() => setFilterPeriod('weekly')}
        >
          📅 Hebdo
        </button>
        <button
          className={`filter-btn ${filterPeriod === 'monthly' ? 'active' : ''}`}
          onClick={() => setFilterPeriod('monthly')}
        >
          📋 Mensuel
        </button>
        <button
          className={`filter-btn ${filterPeriod === 'long-term' ? 'active' : ''}`}
          onClick={() => setFilterPeriod('long-term')}
        >
          🎯 Long terme
        </button>
      </div>

      <div className="goals-grid">
        {sortedGoals.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">🎯</p>
            <p className="empty-title">Aucun objectif pour le moment</p>
            <p className="empty-subtitle">Commencez par créer votre premier objectif</p>
            <button className="btn btn-primary" onClick={openAddModal}>
              ➕ Créer un objectif
            </button>
          </div>
        ) : (
          sortedGoals.map((goal) => {
            const progress = calculateProgress(goal);
            return (
              <div 
                key={goal.id} 
                className={`goal-card ${goal.isCompleted ? 'completed' : ''}`}
              >
                <div className="goal-card-header">
                  <span 
                    className="goal-period-badge"
                    style={{ backgroundColor: getPeriodColor(goal.period) }}
                  >
                    {getPeriodLabel(goal.period)}
                  </span>
                  <div className="goal-actions">
                    <button
                      className="btn-icon"
                      onClick={() => openEditModal(goal)}
                      title="Modifier"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteGoal(goal.id)}
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <h3 className="goal-title">{goal.title}</h3>
                {goal.description && (
                  <p className="goal-description">{goal.description}</p>
                )}

                {goal.category && (
                  <div className="goal-category">🏷️ {goal.category}</div>
                )}

                {goal.targetDate && (
                  <div className="goal-target-date">
                    🗓️ Échéance: {new Date(goal.targetDate).toLocaleDateString('fr-FR')}
                  </div>
                )}

                <div className="goal-progress-section">
                  <div className="progress-header">
                    <span className="progress-label">Progression</span>
                    <span className="progress-value">{progress}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fg"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="progress-controls">
                    <button
                      className="progress-btn"
                      onClick={() => updateGoalProgress(goal.id, Math.max(0, progress - 10))}
                    >
                      -10%
                    </button>
                    <button
                      className="progress-btn"
                      onClick={() => updateGoalProgress(goal.id, Math.min(100, progress + 10))}
                    >
                      +10%
                    </button>
                    {progress === 100 && (
                      <button
                        className="complete-btn"
                        onClick={() => updateGoal(goal.id, { isCompleted: !goal.isCompleted })}
                      >
                        {goal.isCompleted ? '↩️ Réactiver' : '✅ Marquer terminé'}
                      </button>
                    )}
                  </div>
                </div>

                {goal.milestones.length > 0 && (
                  <div className="milestones-section">
                    <h4 className="milestones-title">Étapes clés</h4>
                    <div className="milestones-list">
                      {goal.milestones.map((milestone) => (
                        <div key={milestone.id} className="milestone-item">
                          <input
                            type="checkbox"
                            checked={milestone.isCompleted}
                            onChange={() => toggleMilestone(goal.id, milestone.id)}
                            className="milestone-checkbox"
                            title="Marquer comme terminé"
                          />
                          <span className={milestone.isCompleted ? 'milestone-completed' : ''}>
                            {milestone.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingGoal ? '✏️ Modifier l\'objectif' : '➕ Nouvel objectif'}</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <input
                type="text"
                placeholder="Titre de l'objectif *"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="input-field"
              />

              <textarea
                placeholder="Description détaillée (optionnel)"
                value={goalDescription}
                onChange={(e) => setGoalDescription(e.target.value)}
                className="input-field"
                rows={4}
              />

              <select
                value={goalPeriod}
                onChange={(e) => setGoalPeriod(e.target.value as GoalPeriod)}
                className="input-field"
                title="Période"
              >
                <option value="daily">📆 Quotidien</option>
                <option value="weekly">📅 Hebdomadaire</option>
                <option value="monthly">📋 Mensuel</option>
                <option value="quarterly">🗓️ Trimestriel</option>
                <option value="yearly">📊 Annuel</option>
                <option value="long-term">🎯 Long terme</option>
              </select>

              <input
                type="date"
                value={goalTargetDate}
                onChange={(e) => setGoalTargetDate(e.target.value)}
                className="input-field"
                placeholder="Date cible (optionnel)"
              />

              <input
                type="text"
                placeholder="Catégorie (ex: Santé, Carrière, Finance)"
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value)}
                className="input-field"
              />

              <div className="milestones-form-section">
                <h4>Étapes clés (optionnel)</h4>
                {milestones.map((milestone, index) => (
                  <div key={index} className="milestone-input-row">
                    <input
                      type="text"
                      placeholder={`Étape ${index + 1}`}
                      value={milestone}
                      onChange={(e) => updateMilestoneField(index, e.target.value)}
                      className="input-field"
                    />
                    {milestones.length > 1 && (
                      <button
                        className="remove-milestone-btn"
                        onClick={() => removeMilestoneField(index)}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button className="add-milestone-btn" onClick={addMilestoneField}>
                  ➕ Ajouter une étape
                </button>
              </div>

              <button className="btn btn-success" onClick={handleSaveGoal}>
                {editingGoal ? '💾 Enregistrer' : '➕ Créer l\'objectif'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsPage;
