import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { NotificationService, calculateTimeLeft, getActiveReminder } from '../utils/notificationService';
import { SoundService } from '../utils/soundService';
import AnimatedEmoji from './AnimatedEmoji';
import './NotificationManager.css';

const NotificationManager: React.FC = () => {
  const { tasks, events, goals, updateTask, updateEvent, updateGoal } = useAppContext();
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [showSettings, setShowSettings] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(SoundService.isSoundMuted());

  useEffect(() => {
    // Initialiser le service
    NotificationService.initialize();
    
    // Vérifier la permission initiale
    const currentStatus = NotificationService.getPermissionStatus();
    setPermissionStatus(currentStatus);
    
    console.log('Statut des notifications:', currentStatus);
    
    // Si permission par défaut, afficher automatiquement le modal pour inciter l'utilisateur
    if (currentStatus === 'default') {
      // Afficher le modal après 2 secondes pour laisser l'app se charger
      const timer = setTimeout(() => {
        setShowSettings(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Vérifier les notifications toutes les minutes
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();

      // Vérifier les tâches avec rappels progressifs
      tasks.forEach(task => {
        if (task.status !== 'completed' && task.status !== 'missed' && task.status !== 'cancelled' && task.timeSlot) {
          const notifyBefore = task.notifyBefore || 30; // Par défaut 30 minutes
          
          const activeReminder = getActiveReminder(
            task.date, 
            task.timeSlot, 
            notifyBefore,
            task.hasNotified ? task.updatedAt : undefined
          );
          
          if (activeReminder !== null) {
            const { formatted } = calculateTimeLeft(task.date, task.timeSlot);
            NotificationService.notifyTask(task.title, formatted, task.priority);
            
            // Mettre à jour le timestamp de la dernière notification
            updateTask(task.id, { hasNotified: true, updatedAt: Date.now() });
          }
        }
      });

      // Vérifier les événements avec rappels progressifs
      events.forEach(event => {
        if (event.startTime) {
          const notifyBefore = event.notifyBefore || 60; // Par défaut 60 minutes
          
          const activeReminder = getActiveReminder(
            event.startDate, 
            event.startTime, 
            notifyBefore,
            event.hasNotified ? event.createdAt : undefined
          );
          
          if (activeReminder !== null) {
            const { formatted } = calculateTimeLeft(event.startDate, event.startTime);
            NotificationService.notifyEvent(event.title, formatted, event.location);
            
            // Mettre à jour
            updateEvent(event.id, { hasNotified: true });
          }
        }
      });

      // Vérifier les échéances d'objectifs
      goals.forEach(goal => {
        if (goal.targetDate && !goal.isCompleted && !goal.hasNotifiedDeadline) {
          const notifyDaysBefore = goal.notifyDaysBefore || 7; // Par défaut 7 jours
          const { days } = calculateTimeLeft(goal.targetDate);
          
          if (days >= 0 && days <= notifyDaysBefore) {
            NotificationService.notifyGoalDeadline(goal.title, days);
            
            // Marquer comme notifié
            updateGoal(goal.id, { hasNotifiedDeadline: true });
          }
        }
      });
    };

    // Vérifier immédiatement
    checkNotifications();

    // Puis toutes les minutes
    const interval = setInterval(checkNotifications, 60000);

    return () => clearInterval(interval);
  }, [tasks, events, goals, updateTask, updateEvent, updateGoal]);

  const requestNotificationPermission = async () => {
    setIsRequesting(true);
    
    try {
      console.log('Demande de permission de notification...');
      const granted = await NotificationService.requestPermission();
      console.log('Permission accordée:', granted);
      
      const newStatus = NotificationService.getPermissionStatus();
      setPermissionStatus(newStatus);
      
      if (granted) {
        // Petite pause pour s'assurer que la permission est bien enregistrée
        setTimeout(() => {
          // Son de bienvenue
          SoundService.playCelebrationSound();
          
          // Notification de test/bienvenue
          const testNotif = NotificationService.sendNotification(
            '🎉 Notifications Chrona activées !',
            {
              body: 'Vous recevrez des rappels progressifs pour vos tâches et événements',
              icon: '/logo-chrona.svg',
            }
          );
          
          if (testNotif) {
            console.log('Notification de test envoyée avec succès');
          } else {
            console.warn('Impossible d\'envoyer la notification de test');
          }
        }, 500);
      } else {
        console.warn('Permission refusée');
      }
    } catch (error) {
      console.error('Erreur lors de la demande de permission:', error);
    } finally {
      setIsRequesting(false);
    }
  };
  
  const toggleSound = () => {
    const newMuted = !isSoundMuted;
    SoundService.setMuted(newMuted);
    setIsSoundMuted(newMuted);
    
    // Jouer un son de test si on active
    if (!newMuted) {
      SoundService.playNotificationSound('info');
    }
  };

  const getStatusEmoji = () => {
    switch (permissionStatus) {
      case 'granted':
        return { emoji: '🔔', text: 'Activées', color: '#10b981' };
      case 'denied':
        return { emoji: '🔕', text: 'Bloquées', color: '#ef4444' };
      default:
        return { emoji: '🔕', text: 'Non activées', color: '#f59e0b' };
    }
  };

  const status = getStatusEmoji();

  return (
    <div className="notification-manager">
      <button
        className="notification-status-btn"
        onClick={() => setShowSettings(!showSettings)}
        title="Gérer les notifications"
        data-status={permissionStatus}
      >
        <AnimatedEmoji 
          emoji={status.emoji}
          size="medium"
          animation={permissionStatus === 'default' ? 'shake' : 'pulse'}
        />
        <span style={{ color: status.color }}>{status.text}</span>
      </button>

      {showSettings && (
        <div className="notification-settings-modal">
          <div className="notification-settings-content">
            <div className="settings-header">
              <h3>⚙️ Paramètres de notification</h3>
              <button onClick={() => setShowSettings(false)}>✕</button>
            </div>

            <div className="settings-body">
              {permissionStatus === 'granted' ? (
                <div className="permission-granted">
                  <AnimatedEmoji emoji="✅" size="xlarge" animation="bounce" />
                  <h4>Notifications activées</h4>
                  <p>Vous recevrez des rappels progressifs pour :</p>
                  <ul>
                    <li>🎯 Tâches - Rappels à 30min, 15min, 5min avant</li>
                    <li>📅 Événements - Rappels à 60min, 15min, 5min avant</li>
                    <li>🏆 Échéances d'objectifs (7 jours avant)</li>
                  </ul>
                  
                  <div className="sound-control">
                    <button 
                      className="sound-toggle-btn"
                      onClick={toggleSound}
                      title={isSoundMuted ? "Activer le son" : "Couper le son"}
                    >
                      {isSoundMuted ? '🔇' : '🔊'} {isSoundMuted ? 'Son coupé' : 'Son activé'}
                    </button>
                  </div>
                  
                  <p className="info-note">
                    💡 Conseil : Gardez l'onglet ouvert pour recevoir les notifications
                  </p>
                </div>
              ) : permissionStatus === 'denied' ? (
                <div className="permission-denied">
                  <AnimatedEmoji emoji="🚫" size="xlarge" animation="shake" />
                  <h4>Notifications bloquées</h4>
                  <p>Pour activer les notifications :</p>
                  <ol>
                    <li>Cliquez sur l'icône 🔒 dans la barre d'adresse</li>
                    <li>Autorisez les notifications pour ce site</li>
                    <li>Rechargez la page</li>
                  </ol>
                </div>
              ) : (
                <div className="permission-default">
                  <AnimatedEmoji emoji="🔔" size="xlarge" animation="wave" />
                  <h4>🎯 Ne manquez plus rien !</h4>
                  <p style={{ fontSize: '1.1rem', marginBottom: '15px' }}>
                    Activez les notifications pour recevoir des rappels automatiques
                  </p>
                  <div className="benefits-list">
                    <p>✅ Alertes avant vos tâches importantes</p>
                    <p>✅ Rappels pour vos événements</p>
                    <p>✅ Notifications d'échéances</p>
                  </div>
                  <button 
                    className="btn btn-primary btn-large"
                    onClick={requestNotificationPermission}
                    disabled={isRequesting}
                    style={{ 
                      fontSize: '1.1rem', 
                      padding: '16px 32px',
                      marginTop: '20px',
                      animation: isRequesting ? 'none' : 'pulse-glow 2s ease-in-out infinite',
                      opacity: isRequesting ? 0.7 : 1,
                    }}
                  >
                    {isRequesting ? '⌛ Activation en cours...' : '🔔 Activer maintenant'}
                  </button>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '15px' }}>
                    👆 Cliquez pour autoriser les notifications dans votre navigateur
                  </p>
                </div>
              )}

              {permissionStatus === 'granted' && (
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    NotificationService.sendNotification(
                      '✨ Test de notification Chrona',
                      {
                        body: 'Si vous voyez ce message, les notifications fonctionnent parfaitement ! 🎉',
                        icon: '/logo-chrona.svg',
                      }
                    );
                  }}
                  style={{ marginTop: '15px', width: '100%' }}
                >
                  🧪 Envoyer une notification de test
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationManager;
