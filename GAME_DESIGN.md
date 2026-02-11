# 🎮 GAME DESIGN DOCUMENT

## 📋 Overview

**Title:** DISASTER ZONE  
**Genre:** Survival / Action  
**Platform:** Web Browser  
**Session Length:** 3-5 minutes per round  
**Target Audience:** Casual to mid-core gamers, ages 13+

## 🎯 Core Gameplay Loop

```
START ROUND
    ↓
WARNING PHASE (10s) - Player sees disaster type & prepares
    ↓
ACTIVE PHASE (45-90s) - Disaster mechanics run, player survives
    ↓
VICTORY (survived) → Next round with different disaster
    OR
GAME OVER (died) → Show score, restart
```

## 🌪️ Disaster Mechanics

### Design Philosophy
- **Zone-based** - No heavy physics for browser performance
- **Visual clarity** - Clear danger vs safe zones
- **Fair but challenging** - Predictable patterns, requires skill
- **Unique strategies** - Each disaster feels different

### Flood 🌊
**Core Mechanic:** Rising water level (elevation-based danger)

- Water starts at Y = -10, rises to Y = 5 over 60 seconds
- Player takes damage if position.y < waterLevel
- Buildings provide high ground (roof access)
- Green zones on elevated platforms

**Challenge Progression:**
- Early: Slow rise, easy to escape
- Mid: Water at ground level, need platforms
- Late: Most ground covered, only rooftops safe

### Tornado 🌪️
**Core Mechanic:** Moving circular danger zone

- Tornado follows circular path around map
- Damage if player within radius (8-10 units)
- Path: `x = cos(t) * 25, z = sin(t) * 25`
- Radius pulses between 8-12 units

**Challenge Progression:**
- Early: Slow movement, easy to dodge
- Mid: Faster movement, tighter circles
- Late: Unpredictable speed changes

### Earthquake 🌍
**Core Mechanic:** Screen shake + falling debris zones

- Camera shake: `offset = sin(time * 10) * intensity`
- Debris spawns randomly near buildings
- Damage zones appear where debris falls
- Buildings become temporary danger zones

**Challenge Progression:**
- Early: Light shake, sparse debris
- Mid: Heavy shake, frequent debris
- Late: Constant shake, debris everywhere

### Meteor Shower ☄️
**Core Mechanic:** Predictive warning circles

- Red circles appear 3 seconds before impact
- Impact creates damage zone for 2 seconds
- 3-5 meteors can be active simultaneously
- Pattern: Random positions weighted toward center

**Challenge Progression:**
- Early: 1-2 meteors, large warning time
- Mid: 3 meteors, shorter warning
- Late: 5 meteors, rapid fire

## 👤 Player Design

### Stats
- **Health:** 100 HP (dies at 0)
- **Stamina:** 100 (drains while sprinting)
- **Speed:** 8 units/sec (base), 14.4 units/sec (sprint)

### Stamina System
```javascript
if (sprinting && moving) {
  stamina -= 25/sec
} else {
  stamina += 20/sec
}
```

**Design Goal:** Encourage tactical sprinting, not constant running

### Movement Feel
- Instant acceleration (arcade style)
- Smooth rotation toward movement direction
- No momentum/friction (precise control)
- Clamped to map bounds (40x40 units)

## 🗺️ World Design

### Map Layout
- **Size:** 80x80 units (40 radius from center)
- **Buildings:** 8 static structures (6-20 units tall)
- **Safe Zones:** 3 green circles (6-unit radius)
- **Ground:** Low-poly terrain with elevation variation

### Building Placement
```
Grid positions:
[-20, -20] → 12 units tall
[20, -20]  → 15 units tall
[-20, 20]  → 10 units tall
[20, 20]   → 18 units tall
[0, -25]   → 20 units tall (tallest)
[-25, 0]   → 14 units tall
[25, 0]    → 16 units tall
[0, 25]    → 12 units tall
```

**Design Rationale:**
- Symmetrical for fairness
- Varied heights for flood gameplay
- Spacing allows tornado movement
- Central tall building = risk/reward

### Safe Zones
- Position [0, 0] → Central, contested
- Position [-30, -30] → Corner, safer but far
- Position [30, 30] → Corner, safer but far

**Design:**
- Heal 5 HP/sec when standing inside
- Visual: Green glowing cylinder
- Risk: Must leave to explore/escape disasters

## 🎨 Visual Design

### Art Style
- Low-poly 3D (performance + readability)
- High contrast colors for clarity
- Emissive materials for danger/safe zones
- Minimal textures (solid colors)

### Color Language
- 🟢 **Green** = Safe zones, healing
- 🔴 **Red** = Danger, damage
- 🟡 **Yellow** = Warning, caution
- ⚪ **White/Gray** = Neutral structures
- 🔵 **Blue** = Water, flood

### Camera
- **Type:** Third-person, high angle
- **Position:** Offset (0, 20, 25) from player
- **Behavior:** Smooth lerp follow (0.1 factor)
- **Look:** Always at player position

## 🎵 Audio Design (Future)

### Sound Effects
- **Disaster start:** Dramatic rumble
- **Damage taken:** Impact + pain sound
- **Safe zone:** Healing chime
- **Stamina low:** Heartbeat
- **Victory:** Triumphant fanfare

### Music
- **Menu:** Calm, ambient
- **Warning:** Tension building
- **Active:** Intense, pulse-pounding
- **Game Over:** Sad, reflective

## 📊 Progression & Difficulty

### Round System
Each round features one disaster type (random or sequential)

### Difficulty Scaling (Future)
- **Round 1-3:** Normal duration, normal damage
- **Round 4-6:** -10% duration, +20% damage
- **Round 7+:** -20% duration, +40% damage, combo disasters

### Scoring
- **Primary:** Survival time in seconds
- **Secondary:** Perfect runs (no damage taken)
- **Leaderboard:** Local storage, best time

## 🎯 Win/Lose Conditions

### Victory
- Player HP > 0 at disaster timer = 0
- Show survival time
- Update high score if beaten
- Option: Next round or quit

### Defeat
- Player HP = 0
- Show survival time
- Show disaster that killed player
- Update high score if beaten
- Option: Restart or main menu

## 🔧 Technical Design

### Performance Targets
- **60 FPS** on modern browsers
- **< 100 draw calls** per frame
- **< 100k triangles** total
- **< 256 MB** memory usage

### Optimization Strategies
1. No physics engine (zone-based collision)
2. Instanced meshes for repeated objects
3. Minimal particle systems
4. LOD culling (future)
5. Object pooling for debris (future)

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## 🚀 Future Features

### Phase 2 (Post-MVP)
- [ ] Earthquake full implementation
- [ ] Meteor shower full implementation
- [ ] Sound effects & music
- [ ] More building variety
- [ ] Destructible structures

### Phase 3 (Expansion)
- [ ] Combo disasters (2 at once)
- [ ] Power-ups (shield, speed boost)
- [ ] Multiple maps
- [ ] Character customization
- [ ] Daily challenges

### Phase 4 (Advanced)
- [ ] Multiplayer co-op
- [ ] Competitive mode
- [ ] Mobile controls
- [ ] Gamepad support
- [ ] Steam/itch.io release

---

**Version:** 1.0  
**Last Updated:** 2024  
**Team:** AntiGravity Development
