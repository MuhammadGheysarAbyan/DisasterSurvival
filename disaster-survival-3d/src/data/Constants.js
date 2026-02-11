export const CONSTANTS = {
  MAP_SIZE: 80,
  PLAYER_SPEED: 8,
  SPRINT_MULTIPLIER: 1.8,
  MAX_HEALTH: 100,
  MAX_STAMINA: 100,
  STAMINA_DRAIN: 25,
  STAMINA_REGEN: 20,

  DISASTERS: {
    FLOOD: {
      name: '🌊 FLOOD',
      icon: '🌊',
      duration: 60,
      warning: 'Seek high ground immediately!',
      color: 0x1565C0
    },
    TORNADO: {
      name: '🌪️ TORNADO',
      icon: '🌪️',
      duration: 75,
      warning: 'Keep moving! Avoid the vortex!',
      color: 0x757575
    },
    EARTHQUAKE: {
      name: '🌍 EARTHQUAKE',
      icon: '🌍',
      duration: 45,
      warning: 'Watch for falling debris!',
      color: 0x795548
    },
    METEOR: {
      name: '☄️ METEOR SHOWER',
      icon: '☄️',
      duration: 90,
      warning: 'Avoid impact zones!',
      color: 0xFF6F00
    }
  },

  WARNING_DURATION: 10
};
