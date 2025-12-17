import React, { useState, useEffect } from 'react';
import { useAppContext, Task, Event } from '../context/AppContext';
import Toast from '../components/Toast';
import './PlanningPage.css';

const PlanningPage: React.FC = () => {
  const { tasks, events, addTask, addEvent, deleteTask, deleteEvent, toggleTaskStatus } = useAppContext();

  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentWeek, setCurrentWeek] = useState<Date[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<'task' | 'event'>('task');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Formulaire tâche
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [taskTime, setTaskTime] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');

  // Formulaire événement
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventStartDate, setEventStartDate] = useState('');
  const [eventEndDate, setEventEndDate] = useState('');
  const [eventStartTime, setEventStartTime] = useState('');
  const [eventEndTime, setEventEndTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');

  useEffect(() => {
    generateWeekDates();
  }, []);

  const generateWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const diff = currentDay === 0 ? -6 : 1 - currentDay; // Lundi = début de semaine
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + diff);
    
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      week.push(day);
    }
    setCurrentWeek(week);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = currentWeek.map(date => {
      const newDate = new Date(date);
      newDate.setDate(date.getDate() + (direction === 'next' ? 7 : -7));
      return newDate;
    });
    setCurrentWeek(newWeek);
  };

  const getTasksForDate = (date: Date): Task[] => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(task => task.date === dateStr)
      .sort((a, b) => {
        if (!a.timeSlot) return 1;
        if (!b.timeSlot) return -1;
        return a.timeSlot.localeCompare(b.timeSlot);
      });
  };

  const getEventsForDate = (date: Date): Event[] => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => 
      event.startDate <= dateStr && event.endDate >= dateStr
    );
  };

  const openAddModal = (type: 'task' | 'event', date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setAddType(type);
    setSelectedDate(dateStr);
    setTaskDate(dateStr);
    setEventStartDate(dateStr);
    setEventEndDate(dateStr);
    setShowAddModal(true);
  };

  const handleAddTask = () => {
    if (!taskTitle.trim()) {
      alert('Veuillez entrer un titre');
      return;
    }

    if (!taskDate) {
      alert('Veuillez sélectionner une date');
      return;
    }

    addTask({
      title: taskTitle,
      description: taskDescription,
      date: taskDate,
      timeSlot: taskTime || undefined,
      priority: taskPriority,
      status: 'todo',
      tags: [],
    });

    // Message de confirmation
    const today = new Date().toISOString().split('T')[0];
    if (taskDate === today) {
      setToastMessage(`✅ Tâche "${taskTitle}" ajoutée pour aujourd'hui !`);
      setShowToast(true);
    } else {
      const dateObj = new Date(taskDate);
      const formattedDate = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      setToastMessage(`✅ Tâche "${taskTitle}" ajoutée pour le ${formattedDate}`);
      setShowToast(true);
    }

    resetTaskForm();
    setShowAddModal(false);
  };

  const handleAddEvent = () => {
    if (!eventTitle.trim()) {
      alert('Veuillez entrer un titre');
      return;
    }

    addEvent({
      title: eventTitle,
      description: eventDescription,
      startDate: eventStartDate,
      endDate: eventEndDate,
      startTime: eventStartTime || undefined,
      endTime: eventEndTime || undefined,
      location: eventLocation || undefined,
      isRecurring: false,
    });

    // Message de confirmation
    const today = new Date().toISOString().split('T')[0];
    if (eventStartDate === today) {
      setToastMessage(`📅 Événement "${eventTitle}" ajouté pour aujourd'hui !`);
      setShowToast(true);
    } else {
      const dateObj = new Date(eventStartDate);
      const formattedDate = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      setToastMessage(`📅 Événement "${eventTitle}" ajouté pour le ${formattedDate}`);
      setShowToast(true);
    }

    resetEventForm();
    setShowAddModal(false);
  };

  const resetTaskForm = () => {
    setTaskTitle('');
    setTaskDescription('');
    setTaskTime('');
    setTaskPriority('medium');
  };

  const resetEventForm = () => {
    setEventTitle('');
    setEventDescription('');
    setEventStartTime('');
    setEventEndTime('');
    setEventLocation('');
  };

  const formatDayName = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { weekday: 'short' });
  };

  const formatDayNumber = (date: Date) => {
    return date.getDate();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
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

  return (
    <div className="planning-page">
      <div className="planning-header">
        <h2>📋 Planification</h2>
        <div className="view-controls">
          <button
            className={`view-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            📅 Semaine
          </button>
        </div>
      </div>

      <div className="week-navigation">
        <button className="nav-btn" onClick={() => navigateWeek('prev')}>
          ← Semaine précédente
        </button>
        <span className="week-label">
          {currentWeek[0]?.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </span>
        <button className="nav-btn" onClick={() => navigateWeek('next')}>
          Semaine suivante →
        </button>
      </div>

      <div className="week-grid">
        {currentWeek.map((date, index) => {
          const dayTasks = getTasksForDate(date);
          const dayEvents = getEventsForDate(date);
          const completedTasks = dayTasks.filter(t => t.status === 'completed').length;

          return (
            <div 
              key={index} 
              className={`day-column ${isToday(date) ? 'today' : ''}`}
            >
              <div className="day-header">
                <div className="day-info">
                  <span className="day-name">{formatDayName(date)}</span>
                  <span className="day-number">{formatDayNumber(date)}</span>
                </div>
                {dayTasks.length > 0 && (
                  <div className="day-stats">
                    {completedTasks}/{dayTasks.length}
                  </div>
                )}
              </div>

              <div className="day-content">
                {dayEvents.length > 0 && (
                  <div className="day-events">
                    {dayEvents.map((event) => (
                      <div key={event.id} className="event-item">
                        <div className="event-title">📅 {event.title}</div>
                        {event.startTime && (
                          <div className="event-time">{event.startTime}</div>
                        )}
                        <button
                          className="delete-btn"
                          onClick={() => deleteEvent(event.id)}
                          title="Supprimer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="day-tasks">
                  {dayTasks.map((task) => (
                    <div 
                      key={task.id} 
                      className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={task.status === 'completed'}
                        onChange={() => toggleTaskStatus(task.id)}
                        className="task-checkbox-small"
                        title="Marquer comme terminé"
                      />
                      <div className="task-info">
                        <div className="task-title-small">{task.title}</div>
                        {task.timeSlot && (
                          <div className="task-time-small">🕐 {task.timeSlot}</div>
                        )}
                      </div>
                      <div 
                        className="priority-dot"
                        style={{ backgroundColor: getPriorityColor(task.priority) }}
                        title={task.priority}
                      ></div>
                      <button
                        className="delete-btn"
                        onClick={() => deleteTask(task.id)}
                        title="Supprimer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="add-buttons">
                  <button
                    className="add-task-btn"
                    onClick={() => openAddModal('task', date)}
                    title="Ajouter une tâche"
                  >
                    ➕ Tâche
                  </button>
                  <button
                    className="add-event-btn"
                    onClick={() => openAddModal('event', date)}
                    title="Ajouter un événement"
                  >
                    ➕ Événement
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{addType === 'task' ? '➕ Nouvelle tâche' : '📅 Nouvel événement'}</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
            </div>

            {addType === 'task' ? (
              <div className="modal-body">
                <input
                  type="text"
                  placeholder="Titre de la tâche *"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="input-field"
                />
                <textarea
                  placeholder="Description (optionnel)"
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  className="input-field"
                  rows={3}
                />
                <input
                  type="date"
                  value={taskDate}
                  onChange={(e) => setTaskDate(e.target.value)}
                  className="input-field"
                  aria-label="Date de la tâche"
                />
                <input
                  type="time"
                  value={taskTime}
                  onChange={(e) => setTaskTime(e.target.value)}
                  className="input-field"
                  placeholder="Heure (optionnel)"
                  aria-label="Heure de la tâche"
                />
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as any)}
                  className="input-field"
                  title="Priorité"
                >
                  <option value="low">💡 Basse</option>
                  <option value="medium">📌 Moyenne</option>
                  <option value="high">⚡ Haute</option>
                  <option value="urgent">🔥 Urgent</option>
                </select>
                <button 
                  type="button"
                  className="btn btn-success" 
                  onClick={handleAddTask}
                >
                  ➕ Ajouter la tâche
                </button>
              </div>
            ) : (
              <div className="modal-body">
                <input
                  type="text"
                  placeholder="Titre de l'événement *"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="input-field"
                />
                <textarea
                  placeholder="Description (optionnel)"
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  className="input-field"
                  rows={3}
                />
                <div className="form-row">
                  <input
                    type="date"
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="input-field"
                    placeholder="Date début"
                  />
                  <input
                    type="date"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    className="input-field"
                    placeholder="Date fin"
                  />
                </div>
                <div className="form-row">
                  <input
                    type="time"
                    value={eventStartTime}
                    onChange={(e) => setEventStartTime(e.target.value)}
                    className="input-field"
                    placeholder="Heure début"
                  />
                  <input
                    type="time"
                    value={eventEndTime}
                    onChange={(e) => setEventEndTime(e.target.value)}
                    className="input-field"
                    placeholder="Heure fin"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Lieu (optionnel)"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="input-field"
                />
                <button 
                  type="button"
                  className="btn btn-success" 
                  onClick={handleAddEvent}
                >
                  ➕ Ajouter l'événement
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showToast && (
        <Toast 
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
};

export default PlanningPage;
