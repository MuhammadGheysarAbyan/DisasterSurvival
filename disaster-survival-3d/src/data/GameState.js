export class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentDisaster = null;
    this.disasterType = null;
    this.phase = 'menu';
    this.survivalTime = 0;
    this.warningTime = 0;
    this.disasterTime = 0;
    this.bestTime = parseFloat(localStorage.getItem('bestTime') || 0);
    this.round = 1;
    this.totalScore = 0;
  }

  updateBestTime(time) {
    if (time > this.bestTime) {
      this.bestTime = time;
      localStorage.setItem('bestTime', time.toString());
      return true;
    }
    return false;
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
