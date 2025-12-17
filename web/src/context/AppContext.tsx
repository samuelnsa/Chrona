import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Types pour la gestion de journée et planification
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in-progress' | 'completed' | 'cancelled' | 'missed';
export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'long-term';

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string; // Format: YYYY-MM-DD
  timeSlot?: string; // Format: HH:MM (optionnel)
  duration?: number; // En minutes
  priority: TaskPriority;
  status: TaskStatus;
  category?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  // Notifications
  notifyBefore?: number; // Minutes avant pour notifier
  hasNotified?: boolean; // Si déjà notifié
}

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string; // Format: YYYY-MM-DD
  endDate: string; // Format: YYYY-MM-DD
  startTime?: string; // Format: HH:MM
  endTime?: string; // Format: HH:MM
  location?: string;
  category?: string;
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  createdAt: number;
  // Notifications
  notifyBefore?: number; // Minutes avant pour notifier
  hasNotified?: boolean; // Si déjà notifié
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  period: GoalPeriod;
  targetDate?: string; // Format: YYYY-MM-DD
  progress: number; // 0-100
  milestones: Milestone[];
  category?: string;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
  // Notifications
  notifyDaysBefore?: number; // Jours avant l'échéance pour notifier
  hasNotifiedDeadline?: boolean; // Si notifié de l'échéance
}

export interface Milestone {
  id: string;
  title: string;
  isCompleted: boolean;
  completedAt?: number;
}

interface AppContextType {
  // Tâches
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  getTasksByDate: (date: string) => Task[];
  checkAndMarkMissedTasks: () => void;
  getHistoryTasks: () => Task[];
  
  // Événements
  events: Event[];
  addEvent: (event: Omit<Event, 'id' | 'createdAt'>) => void;
  updateEvent: (id: string, updates: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  getEventsByDate: (date: string) => Event[];
  
  // Objectifs
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  
  // Utilitaires
  loadData: () => void;
  clearAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // Charger les données depuis localStorage
  const loadData = () => {
    try {
      const tasksData = localStorage.getItem('no-forget-tasks');
      const eventsData = localStorage.getItem('no-forget-events');
      const goalsData = localStorage.getItem('no-forget-goals');

      if (tasksData) setTasks(JSON.parse(tasksData));
      if (eventsData) setEvents(JSON.parse(eventsData));
      if (goalsData) setGoals(JSON.parse(goalsData));
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Vérifier et marquer automatiquement les tâches manquées
  useEffect(() => {
    checkAndMarkMissedTasks();
    
    // Vérifier toutes les 5 minutes
    const interval = setInterval(() => {
      checkAndMarkMissedTasks();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [tasks]);

  // Gestion des tâches
  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    localStorage.setItem('no-forget-tasks', JSON.stringify(updated));
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const updated = tasks.map(task =>
      task.id === id ? { ...task, ...updates, updatedAt: Date.now() } : task
    );
    setTasks(updated);
    localStorage.setItem('no-forget-tasks', JSON.stringify(updated));
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(task => task.id !== id);
    setTasks(updated);
    localStorage.setItem('no-forget-tasks', JSON.stringify(updated));
  };

  const toggleTaskStatus = (id: string) => {
    const updated = tasks.map(task => {
      if (task.id === id) {
        const newStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
        return {
          ...task,
          status: newStatus,
          completedAt: newStatus === 'completed' ? Date.now() : undefined,
          updatedAt: Date.now(),
        };
      }
      return task;
    });
    setTasks(updated);
    localStorage.setItem('no-forget-tasks', JSON.stringify(updated));
  };

  const getTasksByDate = (date: string) => {
    // Exclure les tâches terminées, manquées et annulées (qui sont dans l'historique)
    return tasks.filter(task => 
      task.date === date && 
      task.status !== 'completed' && 
      task.status !== 'missed' && 
      task.status !== 'cancelled'
    );
  };

  // Gestion des événements
  const addEvent = (eventData: Omit<Event, 'id' | 'createdAt'>) => {
    const newEvent: Event = {
      ...eventData,
      id: uuidv4(),
      createdAt: Date.now(),
    };
    const updated = [...events, newEvent];
    setEvents(updated);
    localStorage.setItem('no-forget-events', JSON.stringify(updated));
  };

  const updateEvent = (id: string, updates: Partial<Event>) => {
    const updated = events.map(event =>
      event.id === id ? { ...event, ...updates } : event
    );
    setEvents(updated);
    localStorage.setItem('no-forget-events', JSON.stringify(updated));
  };

  const deleteEvent = (id: string) => {
    const updated = events.filter(event => event.id !== id);
    setEvents(updated);
    localStorage.setItem('no-forget-events', JSON.stringify(updated));
  };

  const getEventsByDate = (date: string) => {
    return events.filter(event => {
      return event.startDate <= date && event.endDate >= date;
    });
  };

  // Gestion des objectifs
  const addGoal = (goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [...goals, newGoal];
    setGoals(updated);
    localStorage.setItem('no-forget-goals', JSON.stringify(updated));
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    const updated = goals.map(goal =>
      goal.id === id ? { ...goal, ...updates, updatedAt: Date.now() } : goal
    );
    setGoals(updated);
    localStorage.setItem('no-forget-goals', JSON.stringify(updated));
  };

  const deleteGoal = (id: string) => {
    const updated = goals.filter(goal => goal.id !== id);
    setGoals(updated);
    localStorage.setItem('no-forget-goals', JSON.stringify(updated));
  };

  const updateGoalProgress = (id: string, progress: number) => {
    const updated = goals.map(goal =>
      goal.id === id
        ? { ...goal, progress: Math.min(100, Math.max(0, progress)), updatedAt: Date.now() }
        : goal
    );
    setGoals(updated);
    localStorage.setItem('no-forget-goals', JSON.stringify(updated));
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    const updated = goals.map(goal => {
      if (goal.id === goalId) {
        const updatedMilestones = goal.milestones.map(milestone =>
          milestone.id === milestoneId
            ? {
                ...milestone,
                isCompleted: !milestone.isCompleted,
                completedAt: !milestone.isCompleted ? Date.now() : undefined,
              }
            : milestone
        );
        return { ...goal, milestones: updatedMilestones, updatedAt: Date.now() };
      }
      return goal;
    });
    setGoals(updated);
    localStorage.setItem('no-forget-goals', JSON.stringify(updated));
  };

  // Vérifier et marquer les tâches manquées
  const checkAndMarkMissedTasks = () => {
    const now = new Date();
    let hasChanges = false;

    const updated = tasks.map(task => {
      // Si la tâche est déjà terminée, annulée ou manquée, on ne fait rien
      if (task.status === 'completed' || task.status === 'cancelled' || task.status === 'missed') {
        return task;
      }

      // Construire la date/heure limite de la tâche
      const taskDate = new Date(task.date);
      
      if (task.timeSlot) {
        const [hours, minutes] = task.timeSlot.split(':').map(Number);
        taskDate.setHours(hours, minutes, 0, 0);
      } else {
        // Si pas d'heure spécifique, considérer la fin de journée (23:59)
        taskDate.setHours(23, 59, 59, 999);
      }

      // Si la date/heure est passée, marquer comme manquée
      if (taskDate < now) {
        hasChanges = true;
        return {
          ...task,
          status: 'missed' as TaskStatus,
          updatedAt: Date.now(),
        };
      }

      return task;
    });

    if (hasChanges) {
      setTasks(updated);
      localStorage.setItem('no-forget-tasks', JSON.stringify(updated));
    }
  };

  // Récupérer toutes les tâches de l'historique (terminées, annulées, manquées)
  const getHistoryTasks = () => {
    return tasks
      .filter(task => 
        task.status === 'completed' || 
        task.status === 'cancelled' || 
        task.status === 'missed'
      )
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); // Trier par date de modification (plus récent d'abord)
  };

  const clearAllData = () => {
    setTasks([]);
    setEvents([]);
    setGoals([]);
    localStorage.removeItem('no-forget-tasks');
    localStorage.removeItem('no-forget-events');
    localStorage.removeItem('no-forget-goals');
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        getTasksByDate,
        checkAndMarkMissedTasks,
        getHistoryTasks,
        events,
        addEvent,
        updateEvent,
        deleteEvent,
        getEventsByDate,
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
        updateGoalProgress,
        toggleMilestone,
        loadData,
        clearAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
