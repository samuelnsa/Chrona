// Service de gestion des sons pour les notifications
export class SoundService {
  private static audioContext: AudioContext | null = null;
  private static isMuted = false;

  // Initialiser le contexte audio
  static initialize() {
    if (!this.audioContext && 'AudioContext' in window) {
      this.audioContext = new AudioContext();
    }
  }

  // Activer/désactiver le son
  static setMuted(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('chrona-sound-muted', muted.toString());
  }

  static isSoundMuted(): boolean {
    const stored = localStorage.getItem('chrona-sound-muted');
    return stored === 'true';
  }

  // Jouer un son de notification (beep doux et agréable)
  static async playNotificationSound(type: 'info' | 'warning' | 'urgent' = 'info') {
    if (this.isMuted || this.isSoundMuted()) return;

    this.initialize();
    if (!this.audioContext) return;

    try {
      const ctx = this.audioContext;
      
      // Fréquences selon le type
      const frequencies = {
        info: [523.25, 659.25], // Do - Mi (doux et accueillant)
        warning: [659.25, 783.99], // Mi - Sol (attention)
        urgent: [783.99, 1046.50], // Sol - Do aigu (urgent)
      };

      const [freq1, freq2] = frequencies[type];
      
      // Premier ton
      const oscillator1 = ctx.createOscillator();
      const gainNode1 = ctx.createGain();
      
      oscillator1.connect(gainNode1);
      gainNode1.connect(ctx.destination);
      
      oscillator1.frequency.value = freq1;
      oscillator1.type = 'sine';
      
      gainNode1.gain.setValueAtTime(0, ctx.currentTime);
      gainNode1.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
      gainNode1.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
      
      oscillator1.start(ctx.currentTime);
      oscillator1.stop(ctx.currentTime + 0.2);

      // Deuxième ton (après une courte pause)
      setTimeout(() => {
        const oscillator2 = ctx.createOscillator();
        const gainNode2 = ctx.createGain();
        
        oscillator2.connect(gainNode2);
        gainNode2.connect(ctx.destination);
        
        oscillator2.frequency.value = freq2;
        oscillator2.type = 'sine';
        
        gainNode2.gain.setValueAtTime(0, ctx.currentTime);
        gainNode2.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
        gainNode2.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
        
        oscillator2.start(ctx.currentTime);
        oscillator2.stop(ctx.currentTime + 0.25);
      }, 100);

    } catch (error) {
      console.error('Erreur lors de la lecture du son:', error);
    }
  }

  // Son de célébration (pour tâche complétée)
  static async playCelebrationSound() {
    if (this.isMuted || this.isSoundMuted()) return;

    this.initialize();
    if (!this.audioContext) return;

    try {
      const ctx = this.audioContext;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // Do Mi Sol Do aigu

      notes.forEach((freq, index) => {
        setTimeout(() => {
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          oscillator.frequency.value = freq;
          oscillator.type = 'sine';
          
          gainNode.gain.setValueAtTime(0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.02);
          gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
          
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.15);
        }, index * 80);
      });
    } catch (error) {
      console.error('Erreur lors de la lecture du son de célébration:', error);
    }
  }

  // Son d'alerte (pour tâche manquée)
  static async playAlertSound() {
    if (this.isMuted || this.isSoundMuted()) return;

    this.initialize();
    if (!this.audioContext) return;

    try {
      const ctx = this.audioContext;
      
      // Son de descente (alerte)
      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          oscillator.frequency.setValueAtTime(800, ctx.currentTime);
          oscillator.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.2);
          oscillator.type = 'sawtooth';
          
          gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
          
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.2);
        }, i * 250);
      }
    } catch (error) {
      console.error('Erreur lors de la lecture du son d\'alerte:', error);
    }
  }
}
