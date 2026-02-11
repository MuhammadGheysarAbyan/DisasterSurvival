import { CONSTANTS } from '../data/Constants.js';

export class UIManager {
  constructor(engine) {
    this.engine = engine;
    this.gameState = engine.gameState;
    this.player = engine.player;
    this.setupEventListeners();
    this.updateBestTime();
  }

  setupEventListeners() {
    document.getElementById('btn-start').addEventListener('click', () => this.startGame());
    document.getElementById('btn-instructions').addEventListener('click', () => this.showInstructions());
    document.getElementById('btn-back').addEventListener('click', () => this.showMenu());
    document.getElementById('btn-restart').addEventListener('click', () => this.restartGame());
    document.getElementById('btn-menu').addEventListener('click', () => this.returnToMenu());
    document.getElementById('btn-next-round').addEventListener('click', () => this.nextRound());
    document.getElementById('btn-end').addEventListener('click', () => this.returnToMenu());
  }

  startGame() {
    this.hideAllScreens();
    document.getElementById('hud').style.display = 'block';
    this.gameState.isPlaying = true;
    this.gameState.phase = 'warning';
    this.gameState.round = 1;
    this.gameState.totalScore = 0;
    this.player.reset();
    this.updateRoundDisplay();
    this.updateScoreDisplay();
    this.engine.roundManager.startRound();
  }

  showInstructions() {
    this.hideAllScreens();
    document.getElementById('instructions-screen').style.display = 'flex';
  }

  showMenu() {
    this.hideAllScreens();
    document.getElementById('main-menu').style.display = 'flex';
  }

  restartGame() {
    this.hideAllScreens();
    this.startGame();
  }

  nextRound() {
    this.hideAllScreens();
    document.getElementById('hud').style.display = 'block';
    this.gameState.round++;
    this.player.reset();
    this.updateRoundDisplay();
    this.engine.roundManager.startRound();
  }

  returnToMenu() {
    this.hideAllScreens();
    this.gameState.isPlaying = false;
    this.showMenu();
  }

  hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    document.getElementById('hud').style.display = 'none';
  }

  updateRoundDisplay() {
    const el = document.getElementById('round-number');
    if (el) el.textContent = this.gameState.round;
  }

  updateScoreDisplay() {
    const el = document.getElementById('score-value');
    if (el) el.textContent = Math.floor(this.gameState.totalScore || 0);
  }

  update(dt) {
    if (!this.gameState.isPlaying) return;

    const hp = this.player.health;
    const maxHp = CONSTANTS.MAX_HEALTH;
    const hpPercent = (hp / maxHp) * 100;

    // Dynamic health bar color
    const healthFill = document.getElementById('health-fill');
    healthFill.style.width = `${hpPercent}%`;
    if (hpPercent > 60) {
      healthFill.style.background = 'linear-gradient(90deg, #4CAF50, #66BB6A)';
      healthFill.style.boxShadow = '0 0 8px rgba(76, 175, 80, 0.4)';
    } else if (hpPercent > 30) {
      healthFill.style.background = 'linear-gradient(90deg, #FBC02D, #FFD54F)';
      healthFill.style.boxShadow = '0 0 8px rgba(251, 192, 45, 0.4)';
    } else {
      healthFill.style.background = 'linear-gradient(90deg, #FF1744, #FF5252)';
      healthFill.style.boxShadow = '0 0 8px rgba(255, 23, 68, 0.4)';
      healthFill.style.animation = 'healthPulse 0.5s infinite';
    }
    if (hpPercent > 30) healthFill.style.animation = '';

    document.getElementById('health-text').textContent = `${Math.floor(hp)}`;

    const st = this.player.stamina;
    const stPercent = (st / CONSTANTS.MAX_STAMINA) * 100;
    document.getElementById('stamina-fill').style.width = `${stPercent}%`;
    document.getElementById('stamina-text').textContent = `${Math.floor(st)}%`;

    // Survival timer (now at top)
    const time = this.gameState.survivalTime;
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    document.getElementById('survival-time').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    // Update score (time survived * round multiplier)
    this.gameState.totalScore = (this.gameState.totalScore || 0);
    if (this.gameState.phase === 'active') {
      // Accumulate score based on survival
      const roundMultiplier = this.gameState.round || 1;
      this.gameState.totalScore += dt * 10 * roundMultiplier;
      // Bonus for low health survival
      if (hp < 30) this.gameState.totalScore += dt * 5;
      this.updateScoreDisplay();
    }
  }

  showWarning(name, message, timer) {
    const warningEl = document.getElementById('disaster-warning');
    warningEl.style.display = 'block';
    warningEl.classList.add('animate-in');
    document.getElementById('disaster-active').style.display = 'none';
    document.getElementById('disaster-name').textContent = name;
    document.getElementById('disaster-message').textContent = message;
  }

  updateWarningTimer(seconds) {
    document.getElementById('warning-timer').textContent = `⏱️ Starting in ${seconds}s`;
  }

  showDisasterActive(icon, name) {
    const warningEl = document.getElementById('disaster-warning');
    warningEl.style.display = 'none';
    warningEl.classList.remove('animate-in');

    const activeEl = document.getElementById('disaster-active');
    activeEl.style.display = 'block';
    activeEl.classList.add('animate-in');
    document.getElementById('active-disaster-icon').textContent = icon;
    document.getElementById('active-disaster-name').textContent = name;
  }

  updateDisasterTimer(seconds) {
    const timerEl = document.getElementById('disaster-timer');
    timerEl.textContent = `${seconds}s remaining`;

    if (seconds <= 10) {
      timerEl.style.color = '#FF1744';
      timerEl.style.animation = 'timerPulse 0.5s infinite';
    } else if (seconds <= 20) {
      timerEl.style.color = '#FFC107';
      timerEl.style.animation = '';
    } else {
      timerEl.style.color = '#FFD700';
      timerEl.style.animation = '';
    }
  }

  showDamage() {
    const vignette = document.getElementById('damage-vignette');
    vignette.classList.add('active');
    setTimeout(() => vignette.classList.remove('active'), 200);
  }

  showSafeZone() {
    const indicator = document.getElementById('safe-zone-indicator');
    indicator.classList.add('show');
    setTimeout(() => indicator.classList.remove('show'), 1000);
  }

  showHealing() {
    const indicator = document.getElementById('safe-zone-indicator');
    indicator.textContent = '💚 HEALING...';
    indicator.classList.add('show', 'healing');
    clearTimeout(this._healTimeout);
    this._healTimeout = setTimeout(() => {
      indicator.classList.remove('show', 'healing');
      indicator.textContent = '✅ SAFE ZONE';
    }, 600);
  }

  showGameOver(time, disaster) {
    document.getElementById('hud').style.display = 'none';
    const screen = document.getElementById('game-over-screen');
    screen.style.display = 'flex';
    screen.classList.add('animate-in');

    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    document.getElementById('final-time').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('final-disaster').textContent = CONSTANTS.DISASTERS[disaster].name;
    document.getElementById('final-rounds').textContent = Math.max(0, (this.gameState.round || 1) - 1);
    document.getElementById('final-score').textContent = Math.floor(this.gameState.totalScore || 0);
    const isNewRecord = this.gameState.updateBestTime(time);
    document.getElementById('new-record').style.display = isNewRecord ? 'block' : 'none';
    this.updateBestTime();
  }

  showVictory(time, disaster) {
    document.getElementById('hud').style.display = 'none';
    const screen = document.getElementById('victory-screen');
    screen.style.display = 'flex';
    screen.classList.add('animate-in');

    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    document.getElementById('victory-time').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('victory-disaster').textContent = CONSTANTS.DISASTERS[disaster].name;

    // Round score bonus
    const roundBonus = Math.floor((this.gameState.round || 1) * 100 + time * 10);
    this.gameState.totalScore = (this.gameState.totalScore || 0) + roundBonus;
    document.getElementById('victory-score').textContent = Math.floor(roundBonus);

    this.gameState.updateBestTime(time);
    this.updateBestTime();
  }

  updateBestTime() {
    const time = this.gameState.bestTime;
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    document.getElementById('best-time').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}