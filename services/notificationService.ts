
export class NotificationService {
  private static audioContext: AudioContext | null = null;

  static async requestPermission() {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  private static playSound() {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = this.audioContext;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // Nota Re5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // Sobe para La5

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.warn('Áudio não suportado ou bloqueado pelo navegador');
    }
  }

  static notify(title: string, body: string, type: 'success' | 'alert' | 'info' = 'info') {
    // 1. Som
    this.playSound();

    // 2. Vibração (padrão Android)
    if ('vibrate' in navigator) {
      if (type === 'alert') {
        navigator.vibrate([200, 100, 200]); // Vibração dupla para alertas
      } else {
        navigator.vibrate(100); // Vibração simples
      }
    }

    // 3. Visual (Nativo se permitido)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
        badge: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
        tag: 'rocketswork-alert'
      });
    }
  }
}
