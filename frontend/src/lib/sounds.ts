"use client";

// アラート音を再生するためのユーティリティ
// ブラウザのAudio APIを使用してアラート音を生成

class AlertSoundPlayer {
  private audioContext: AudioContext | null = null;
  private isInitialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
    }
  }

  private async initialize() {
    if (this.isInitialized || !this.audioContext) return;

    // AudioContextを有効化（ブラウザの自動再生ポリシー対応）
    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
    this.isInitialized = true;
  }

  // 緊急アラート音（転倒検知用）
  async playAlert() {
    await this.initialize();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    // 3回のビープ音を鳴らす
    for (let i = 0; i < 3; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // 周波数設定（警告音として認識されやすい高音）
      oscillator.frequency.setValueAtTime(880, now + i * 0.3); // A5
      oscillator.type = "sine";

      // 音量設定（フェードイン・フェードアウト）
      gainNode.gain.setValueAtTime(0, now + i * 0.3);
      gainNode.gain.linearRampToValueAtTime(0.3, now + i * 0.3 + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, now + i * 0.3 + 0.2);

      oscillator.start(now + i * 0.3);
      oscillator.stop(now + i * 0.3 + 0.2);
    }
  }

  // 通知音（軽微なイベント用）
  async playNotification() {
    await this.initialize();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(523, now); // C5
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.15);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }

  // 接続音
  async playConnect() {
    await this.initialize();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(440, now); // A4
    oscillator.frequency.linearRampToValueAtTime(880, now + 0.1); // A5
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.2);

    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }

  // 切断音
  async playDisconnect() {
    await this.initialize();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(880, now); // A5
    oscillator.frequency.linearRampToValueAtTime(440, now + 0.1); // A4
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.2);

    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }
}

// シングルトンインスタンス
export const alertSoundPlayer =
  typeof window !== "undefined" ? new AlertSoundPlayer() : null;
