import React, { useState, useEffect } from 'react';
import { useAppContext, Task, Event } from '../context/AppContext';
import ProgressBar from '../components/ProgressBar';
import './DashboardPage.css';

const DashboardPage: React.FC = () => {
  const {
    tasks,
    events,
    addTask,
    addEvent,
    updateTask,
    deleteTask,
    deleteEvent,
    toggleTaskStatus,
  } = useAppContext();

  const [currentDate, setCurrentDate] = useState<string>('');
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemType, setItemType] = useState<'task' | 'event'>('task');
  
  // Formulaire commun
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  
  // Tâche spécifique
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  // Événement spécifique
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    setCurrentDate(dateStr);
  }, []);

  useEffect(() => {
    if (currentDate) {
      updateAllData();
    }
  }, [tasks, events, currentDate]);

  const updateAllData = () => {
    // Afficher toutes les tâches actives (non terminées, non annulées, non manquées)
    const activeTasks = tasks.filter(task => 
      task.status !== 'completed' && 
      task.status !== 'missed' && 
      task.status !== 'cancelled'
    ).sort((a, b) => {
      // Tri par date puis par heure
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      if (!a.timeSlot) return 1;
      if (!b.timeSlot) return -1;
      return a.timeSlot.localeCompare(b.timeSlot);
    });

    // Afficher tous les événements à venir ou en cours
    const now = new Date().toISOString().split('T')[0];
    const activeEvents = events.filter(event => event.endDate >= now)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    
    console.log(`📅 Mise à jour du Dashboard (Que fais-tu?):`, {
      tâches: activeTasks.length,
      événements: activeEvents.length
    });
    
    setAllTasks(activeTasks);
    setAllEvents(activeEvents);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      alert('Veuillez entrer un titre');
      return;
    }

    if (!date) {
      alert('Veuillez sélectionner une date');
      return;
    }

    if (itemType === 'task') {
      if (editingTask) {
        updateTask(editingTask.id, {
          title,
          description,
          date,
          timeSlot: timeSlot || undefined,
          priority,
        });
        setEditingTask(null);
      } else {
        addTask({
          title,
          description,
          date,
          timeSlot: timeSlot || undefined,
          priority,
          status: 'todo',
          tags: [],
        });
      }
    } else {
      addEvent({
        title,
        description,
        startDate: date,
        endDate: endDate || date,
        startTime: timeSlot || undefined,
        endTime: endTime || undefined,
        location: location || undefined,
        isRecurring: false,
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate('');
    setTimeSlot('');
    setPriority('medium');
    setEndDate('');
    setEndTime('');
    setLocation('');
    setShowAddModal(false);
    setEditingTask(null);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setItemType('task');
    setTitle(task.title);
    setDescription(task.description);
    setDate(task.date);
    setTimeSlot(task.timeSlot || '');
    setPriority(task.priority);
    setShowAddModal(true);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      deleteTask(taskId);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#3b82f6';
      case 'low': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent': return '🔥 Urgent';
      case 'high': return '⚡ Haute';
      case 'medium': return '📌 Moyenne';
      case 'low': return '💡 Basse';
      default: return priority;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const completedCount = allTasks.filter(t => t.status === 'completed').length;
  const totalCount = allTasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="date-section">
          <h2 className="current-date">Que fais-tu?</h2>
          <p className="date-subtitle">Vue d'ensemble de tes tâches et événements</p>
        </div>
        <div className="stats-section">
          <div className="stat-card">
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Tâches</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{completedCount}</div>
            <div className="stat-label">Terminées</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{completionPercentage}%</div>
            <div className="stat-label">Progression</div>
          </div>
        </div>
      </div>

      {completionPercentage > 0 && (
        <ProgressBar percentage={completionPercentage} />
      )}

      <div className="dashboard-content">
        {/* Section création unifiée */}
        <div className="create-section">
          <div className="section-header">
            <h3>✨ Créer</h3>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddModal(!showAddModal)}
            >
              {showAddModal ? '❌ Annuler' : '➕ Nouveau'}
            </button>
          </div>

          {showAddModal && (
            <div className="unified-form">
              {/* Type selector */}
              <div className="type-selector">
                <button
                  className={`type-btn ${itemType === 'task' ? 'active' : ''}`}
                  onClick={() => setItemType('task')}
                  type="button"
                >
                  ✅ Tâche
                </button>
                <button
                  className={`type-btn ${itemType === 'event' ? 'active' : ''}`}
                  onClick={() => setItemType('event')}
                  type="button"
                >
                  📅 Événement
                </button>
              </div>

              {/* Champs communs */}
              <input
                type="text"
                placeholder={itemType === 'task' ? 'Titre de la tâche *' : 'Titre de l\'événement *'}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
              />
              
              <textarea
                placeholder="Description (optionnel)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field textarea-field"
                rows={3}
              />

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="date-input">📅 Date *</label>
                  <input
                    id="date-input"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="time-input">🕐 Heure {itemType === 'task' ? '' : 'début'}</label>
                  <input
                    id="time-input"
                    type="time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Champs spécifiques aux tâches */}
              {itemType === 'task' && (
                <div className="form-group">
                  <label htmlFor="priority-select">⚡ Priorité</label>
                  <select
                    id="priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="input-field"
                  >
                    <option value="low">💡 Basse</option>
                    <option value="medium">📌 Moyenne</option>
                    <option value="high">⚡ Haute</option>
                    <option value="urgent">🔥 Urgent</option>
                  </select>
                </div>
              )}

              {/* Champs spécifiques aux événements */}
              {itemType === 'event' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="end-date-input">📅 Date fin</label>
                      <input
                        id="end-date-input"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="input-field"
                        placeholder={date}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="end-time-input">🕐 Heure fin</label>
                      <input
                        id="end-time-input"
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="location-input">📍 Lieu</label>
                    <input
                      id="location-input"
                      type="text"
                      placeholder="Lieu (optionnel)"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </>
              )}

              <button 
                className="btn btn-success"
                onClick={handleSubmit}
                type="button"
              >
                {editingTask ? '💾 Enregistrer' : `➕ Créer ${itemType === 'task' ? 'la tâche' : 'l\'événement'}`}
              </button>
            </div>
          )}

        </div>

        {/* Section tâches */}
        <div className="tasks-section">
          <h3>✅ Tâches en cours</h3>
          <div className="tasks-list">
            {allTasks.length === 0 ? (
              <div className="empty-state">
                <p>🎉 Aucune tâche en cours</p>
                <p className="empty-subtitle">Crée une tâche pour commencer</p>
              </div>
            ) : (
              allTasks.map((task) => (
                <div 
                  key={task.id} 
                  className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}
                >
                  <div className="task-main">
                    <div className="task-content">
                      <h4 className="task-title">{task.title}</h4>
                      {task.description && (
                        <p className="task-description">{task.description}</p>
                      )}
                      <div className="task-meta">
                        <span className="task-date">📅 {formatDate(task.date)}</span>
                        {task.timeSlot && (
                          <span className="task-time">🕐 {task.timeSlot}</span>
                        )}
                        <span 
                          className={`task-priority priority-${task.priority}`}
                        >
                          {getPriorityLabel(task.priority)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      className="btn-icon"
                      onClick={() => handleEditTask(task)}
                      title="Modifier"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteTask(task.id)}
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {allEvents.length > 0 && (
          <div className="events-section">
            <h3>📅 Événements à venir</h3>
            <div className="events-list">
              {allEvents.map((event) => (
                <div key={event.id} className="event-card">
                  <div className="event-content">
                    <h4>{event.title}</h4>
                    {event.description && <p>{event.description}</p>}
                    <div className="event-meta">
                      <span className="event-date">
                        📅 {formatDate(event.startDate)}
                        {event.startDate !== event.endDate && ` → ${formatDate(event.endDate)}`}
                      </span>
                      {event.startTime && (
                        <span className="event-time">
                          🕐 {event.startTime}
                          {event.endTime && ` - ${event.endTime}`}
                        </span>
                      )}
                      {event.location && (
                        <span className="event-location">📍 {event.location}</span>
                      )}
                    </div>
                  </div>
                  <button
                    className="btn-icon delete-event-btn"
                    onClick={() => {
                      if (window.confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
                        deleteEvent(event.id);
                      }
                    }}
                    title="Supprimer"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
