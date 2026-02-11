# 🌪️ DISASTER ZONE - Natural Disaster Survival Game

A thrilling 3D web-based survival game where you must outlast various natural disasters!

## 🎮 Game Overview

**Genre:** Survival / Action  
**Platform:** Web Browser (Desktop)  
**Engine:** Three.js  
**Art Style:** Low-poly 3D

### 🎯 Objective

Survive as long as possible against natural disasters. Each round features a different disaster with unique mechanics. Avoid danger zones, seek safe areas, and beat your high score!

## 🚀 Quick Start

### Installation

```bash
# Extract and navigate to project
cd disaster-survival-3d

# Install dependencies
npm install

# Run development server
npm run dev
```

Game opens automatically at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## 🎮 Controls

| Control | Action |
|---------|--------|
| **W A S D** | Move around |
| **SHIFT** | Sprint (uses stamina) |
| **MOUSE** | Look around (camera follows automatically) |

## 🌪️ Disasters

### 🌊 FLOOD
- **Duration:** 60 seconds
- **Mechanic:** Water rises gradually
- **Strategy:** Climb to high ground
- **Damage:** 15 HP/sec in water

### 🌪️ TORNADO
- **Duration:** 75 seconds
- **Mechanic:** Moving vortex follows a path
- **Strategy:** Keep moving, avoid the funnel
- **Damage:** 25 HP/sec in vortex

### 🌍 EARTHQUAKE
- **Duration:** 45 seconds
- **Mechanic:** Screen shake + falling debris
- **Strategy:** Stay away from buildings
- **Damage:** 10 HP/sec near damaged structures

### ☄️ METEOR SHOWER
- **Duration:** 90 seconds
- **Mechanic:** Warning circles before impact
- **Strategy:** Watch for red circles, move quickly
- **Damage:** 50 HP/sec in impact zones

## 💡 Survival Tips

1. **Green zones are SAFE** - Stand in green circles to heal
2. **Sprint wisely** - Stamina regenerates when not sprinting
3. **Watch the timer** - You just need to survive until time runs out
4. **Move constantly** - Most disasters punish staying still
5. **Learn patterns** - Each disaster has predictable behavior

## 📊 Game Phases

### 1. Warning Phase (10 seconds)
- Disaster type announced
- Time to position yourself
- Plan your escape route

### 2. Active Phase (45-90 seconds)
- Disaster mechanics activate
- Avoid danger zones
- Survive until timer ends

### 3. Victory or Game Over
- Score based on survival time
- New high scores saved locally
- Option to play again or return to menu

## 🏗️ Technical Details

### Architecture

```
Engine
  ├─ SceneManager (Three.js rendering)
  ├─ InputManager (WASD controls)
  ├─ Player (character + physics)
  ├─ WorldManager (map + buildings)
  ├─ RoundManager (disaster lifecycle)
  └─ UIManager (HUD + menus)
```

### Performance

- **Target FPS:** 60
- **No physics engine** - Zone-based collision for performance
- **Optimized rendering** - Minimal draw calls
- **Browser-friendly** - Works on modern browsers

### Project Structure

```
disaster-survival-3d/
├── src/
│   ├── core/           # Engine, Scene, Input
│   ├── entities/       # Player
│   ├── disasters/      # Flood, Tornado, etc.
│   ├── world/          # Map, buildings
│   ├── systems/        # Camera, Rounds
│   ├── ui/             # HUD, menus
│   ├── data/           # Constants, state
│   └── styles/         # CSS
├── index.html
├── package.json
└── vite.config.js
```

## 🎨 Customization

### Add New Disasters

1. Create new disaster class in `src/disasters/`
2. Implement `update()` and `checkDamage()` methods
3. Add to `CONSTANTS.DISASTERS` in `src/data/Constants.js`
4. Register in `RoundManager.js`

Example:
```javascript
// src/disasters/Tsunami.js
export class Tsunami {
  constructor(scene, duration) {
    this.duration = duration;
    // Create wave visual
  }
  
  update(dt) {
    // Move wave forward
    return this.elapsed < this.duration;
  }
  
  checkDamage(playerPos) {
    // Return damage if player caught
    return 0;
  }
  
  cleanup() {
    // Remove from scene
  }
}
```

### Modify Game Balance

Edit `src/data/Constants.js`:

```javascript
PLAYER_SPEED: 8,          // Movement speed
SPRINT_MULTIPLIER: 1.8,   // Sprint boost
MAX_HEALTH: 100,          // Starting HP
STAMINA_DRAIN: 25,        // Sprint cost
```

## 📝 Development Roadmap

- [x] Core engine & rendering
- [x] Player movement & controls
- [x] Flood disaster
- [x] Tornado disaster
- [x] UI/UX system
- [x] Score tracking
- [ ] Earthquake disaster (full implementation)
- [ ] Meteor shower disaster (full implementation)
- [ ] Sound effects & music
- [ ] More disaster types
- [ ] Difficulty progression
- [ ] Mobile controls
- [ ] Multiplayer mode (future)

## 🐛 Known Issues

- Earthquake screen shake may be intense for some users
- No mobile touch controls yet
- Disasters don't combine (yet)

## 📄 License

MIT License - Free to use and modify!

## 👨‍💻 Created By

**AntiGravity Development Team**

Built with ❤️ using Three.js

---

**Ready to survive? Extract, install, and start the game!** 🌪️🔥💧

Good luck surviving the disasters! 🎮
