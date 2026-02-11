export class InputManager {
  constructor() {
    this.keys = {};
    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
  }
  getMovementInput() {
    const x = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const y = (this.keys['KeyS'] ? 1 : 0) - (this.keys['KeyW'] ? 1 : 0);
    return { x, y };
  }
  isSprintPressed() { return this.keys['ShiftLeft'] || this.keys['ShiftRight']; }
}