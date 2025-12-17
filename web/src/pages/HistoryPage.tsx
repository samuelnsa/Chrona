import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Task, TaskStatus } from '../context/AppContext';
import AnimatedEmoji from '../components/AnimatedEmoji';
import './HistoryPage.css';

const HistoryPage: React.FC = () => {
  const { getHistoryTasks, updateTask, deleteTask } = useAppContext();
  const [filterStatus, setFilterStatus] = useState<'all' | TaskStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  const historyTasks = getHistoryTasks();

  // Filtrer les tâches
  const filteredTasks = historyTasks.filter(task => {
    const matchesFilter = filterStatus === 'all' || task.status === filterStatus;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Statistiques
  const stats = {
    completed: historyTasks.filter(t => t.status === 'completed').length,
    missed: historyTasks.filter(t => t.status === 'missed').length,
    cancelled: historyTasks.filter(t => t.status === 'cancelled').length,
    total: historyTasks.length,
  };

  const completionRate = stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100) 
    : 0;

  const getStatusInfo = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return { emoji: '✅', label: 'Terminée', color: '#10b981', bg: '#d1fae5' };
      case 'missed':
        return { emoji: '❌', label: 'Manquée', color: '#ef4444', bg: '#fee2e2' };
      case 'cancelled':
        return { emoji: '🚫', label: 'Annulée', color: '#6b7280', bg: '#f3f4f6' };
      default:
        return { emoji: '📋', label: status, color: '#3b82f6', bg: '#dbeafe' };
    }
  };

  const formatDate = (dateString: string, timeSlot?: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    if (timeSlot) {
      return `${day}/${month}/${year} à ${timeSlot}`;
    }
    return `${day}/${month}/${year}`;
  };

  const restoreTask = (task: Task) => {
    updateTask(task.id, { status: 'todo' });
  };

  const toggleTaskSelection = (taskId: string) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  };

  const selectAll = () => {
    if (selectedTasks.size === filteredTasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(filteredTasks.map(t => t.id)));
    }
  };

  const deleteSelected = () => {
    if (selectedTasks.size === 0) return;
    
    if (window.confirm(`Supprimer définitivement ${selectedTasks.size} tâche(s) ?`)) {
      selectedTasks.forEach(taskId => deleteTask(taskId));
      setSelectedTasks(new Set());
      setSelectionMode(false);
    }
  };

  return (
    <div className="history-page">
      <div className="history-header">
        <div className="header-title">
          <AnimatedEmoji emoji="📚" size="large" animation="bounce" />
          <div>
            <h1>Historique</h1>
            <p className="subtitle">Toutes vos tâches terminées, manquées et annulées</p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="stats-grid">
        <div className="stat-card completed">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Terminées</span>
          </div>
        </div>

        <div className="stat-card missed">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <span className="stat-value">{stats.missed}</span>
            <span className="stat-label">Manquées</span>
          </div>
        </div>

        <div className="stat-card cancelled">
          <div className="stat-icon">🚫</div>
          <div className="stat-info">
            <span className="stat-value">{stats.cancelled}</span>
            <span className="stat-label">Annulées</span>
          </div>
        </div>

        <div className="stat-card rate">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <span className="stat-value">{completionRate}%</span>
            <span className="stat-label">Taux de réussite</span>
          </div>
        </div>
      </div>

      {/* Actions en masse */}
      {filteredTasks.length > 0 && (
        <div className="bulk-actions">
          <button
            className={`selection-mode-btn ${selectionMode ? 'active' : ''}`}
            onClick={() => {
              setSelectionMode(!selectionMode);
              setSelectedTasks(new Set());
            }}
          >
            {selectionMode ? '❌ Annuler sélection' : '☑️ Mode sélection'}
          </button>
          
          {selectionMode && (
            <>
              <button className="select-all-btn" onClick={selectAll}>
                {selectedTasks.size === filteredTasks.length ? '❎ Désélectionner tout' : '✅ Sélectionner tout'}
              </button>
              
              {selectedTasks.size > 0 && (
                <button className="delete-selected-btn" onClick={deleteSelected}>
                  🗑️ Supprimer ({selectedTasks.size})
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Filtres */}
      <div className="filters-section">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Rechercher une tâche..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-buttons">
          <button
            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            Toutes ({stats.total})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('completed')}
          >
            ✅ Terminées ({stats.completed})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'missed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('missed')}
          >
            ❌ Manquées ({stats.missed})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'cancelled' ? 'active' : ''}`}
            onClick={() => setFilterStatus('cancelled')}
          >
            🚫 Annulées ({stats.cancelled})
          </button>
        </div>
      </div>

      {/* Liste des tâches */}
      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <AnimatedEmoji emoji="📭" size="xlarge" animation="float" />
            <h3>Aucune tâche trouvée</h3>
            <p>
              {searchQuery 
                ? "Aucune tâche ne correspond à votre recherche"
                : "Votre historique est vide pour ce filtre"}
            </p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const statusInfo = getStatusInfo(task.status);
            return (
              <div key={task.id} className={`history-task-card ${task.status} ${selectedTasks.has(task.id) ? 'selected' : ''}`}>
                {selectionMode && (
                  <input
                    type="checkbox"
                    className="task-checkbox"
                    checked={selectedTasks.has(task.id)}
                    onChange={() => toggleTaskSelection(task.id)}
                    aria-label={`Sélectionner ${task.title}`}
                  />
                )}
                
                <div className="task-status-badge" style={{ background: statusInfo.bg, color: statusInfo.color }}>
                  <span>{statusInfo.emoji}</span>
                  <span>{statusInfo.label}</span>
                </div>

                <div className="task-content">
                  <h3 className="task-title">{task.title}</h3>
                  {task.description && <p className="task-description">{task.description}</p>}
                  
                  <div className="task-meta">
                    <span className="task-date">
                      📅 {formatDate(task.date, task.timeSlot)}
                    </span>
                    {task.priority && (
                      <span className={`task-priority priority-${task.priority}`}>
                        {task.priority === 'urgent' && '🔥'}
                        {task.priority === 'high' && '⚡'}
                        {task.priority === 'medium' && '📌'}
                        {task.priority === 'low' && '💡'}
                        {task.priority}
                      </span>
                    )}
                  </div>
                </div>

                <div className="task-actions">
                  {(task.status === 'missed' || task.status === 'cancelled') && (
                    <button
                      className="restore-btn"
                      onClick={() => restoreTask(task)}
                      title="Restaurer cette tâche"
                    >
                      ↩️ Restaurer
                    </button>
                  )}
                  <button
                    className="delete-btn"
                    onClick={() => {
                      if (window.confirm(`Supprimer définitivement "${task.title}" ?`)) {
                        deleteTask(task.id);
                      }
                    }}
                    title="Supprimer définitivement"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
