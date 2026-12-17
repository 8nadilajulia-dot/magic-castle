// Level Definitions & Progress Storage for MAGIC CASTLE: Princess Adventure
(function () {
  const PROGRESS_KEY = 'magicCastle_progress';

  window.GameProgress = {
    load() {
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          return {
            unlockedLevel: Math.min(4, Math.max(1, Number(data.unlockedLevel) || 1)),
            bestScore: Math.max(0, Number(data.bestScore) || 0)
          };
        }
      } catch (e) {
        // Ignore storage error
      }
      return { unlockedLevel: 1, bestScore: 0 };
    },

    save(unlockedLevel, score) {
      const current = this.load();
      const next = {
        unlockedLevel: Math.max(current.unlockedLevel, Math.min(4, unlockedLevel)),
        bestScore: Math.max(current.bestScore, score || 0)
      };
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch (e) {
        // Ignore storage error
      }
      return next;
    },

    reset() {
      try {
        localStorage.removeItem(PROGRESS_KEY);
      } catch (e) {
        // Ignore
      }
    }
  };

  // Helper: each ground/platform block uses 32x32 tiles.
  // groundSegments: { x, cols, y (top Y, default 416) }
  // platforms: { x, y, cols }
  // movingPlatforms: { x, y, moveX, moveY, duration }
  // enemies: { type: 'slime'|'beetle'|'ghost'|'wiz', x, y, minX, maxX, speed }
  // coins: [x, y]
  // crystals: [x, y]
  // keys: [x, y]
  // hearts: [x, y]
  // stars: [x, y]
  // spikes: { x, y, count } (each spike is 32px wide, 16px tall; y is bottom Y on top of ground)

  window.LEVELS = [
    {
      id: 1,
      name: 'ENCHANTED FOREST',
      subtitle: 'Hutan Ajaib',
      description: 'Belajar melompat, kumpulkan koin & kristal!',
      worldWidth: 2400,
      tileKey: 'tile_forest_top',
      theme: {
        skyTop: 0x4fc3f7,
        skyBottom: 0xb2ebf2,
        hillColor: 0x2e7d32,
        farHillColor: 0x66bb6a,
        accentColor: 0xffeb3b,
        bgType: 'forest'
      },
      requiresKey: false,
      spawn: { x: 80, y: 360 },
      door: { x: 2290, y: 416 },
      groundSegments: [
        { x: 0, cols: 16, y: 416 },       // 0..512
        { x: 576, cols: 14, y: 416 },     // 576..1024 (64px gap)
        { x: 1120, cols: 16, y: 416 },    // 1120..1632 (96px gap)
        { x: 1728, cols: 22, y: 416 }     // 1728..2432 (96px gap)
      ],
      platforms: [
        { x: 280, y: 340, cols: 3 },
        { x: 420, y: 270, cols: 3 },
        { x: 700, y: 335, cols: 4 },
        { x: 880, y: 265, cols: 3 },
        { x: 1250, y: 335, cols: 3 },
        { x: 1410, y: 265, cols: 4 },
        { x: 1850, y: 335, cols: 3 },
        { x: 2020, y: 275, cols: 3 }
      ],
      movingPlatforms: [],
      spikes: [],
      enemies: [
        { type: 'slime', x: 650, y: 396, minX: 590, maxX: 980, speed: 65 },
        { type: 'slime', x: 1260, y: 396, minX: 1140, maxX: 1580, speed: 75 },
        { type: 'slime', x: 1920, y: 396, minX: 1760, maxX: 2180, speed: 80 }
      ],
      coins: [
        [200, 380], [240, 380],
        [300, 305], [330, 305], [360, 305],
        [445, 235], [485, 235],
        [740, 300], [780, 300],
        [1180, 380], [1220, 380],
        [1440, 230], [1480, 230], [1520, 230],
        [1880, 300], [1920, 300],
        [2140, 380], [2180, 380]
      ],
      crystals: [
        [465, 225],
        [925, 220],
        [2065, 230]
      ],
      keys: [],
      hearts: [[1295, 295]],
      stars: [[1480, 220]]
    },

    {
      id: 2,
      name: 'ROYAL GARDEN',
      subtitle: 'Taman Kerajaan',
      description: 'Waspada duri taman dan kumbang penjaga!',
      worldWidth: 2700,
      tileKey: 'tile_garden_top',
      theme: {
        skyTop: 0x29b6f6,
        skyBottom: 0xfff59d,
        hillColor: 0x388e3c,
        farHillColor: 0x81c784,
        accentColor: 0xff80ab,
        bgType: 'garden'
      },
      requiresKey: false,
      spawn: { x: 80, y: 360 },
      door: { x: 2580, y: 416 },
      groundSegments: [
        { x: 0, cols: 14, y: 416 },       // 0..448
        { x: 544, cols: 13, y: 416 },     // 544..960
        { x: 1056, cols: 12, y: 416 },    // 1056..1440
        { x: 1664, cols: 13, y: 416 },    // 1664..2080 (moving platform bridges 1440..1664)
        { x: 2176, cols: 17, y: 416 }     // 2176..2720
      ],
      platforms: [
        { x: 240, y: 340, cols: 3 },
        { x: 640, y: 330, cols: 3 },
        { x: 800, y: 260, cols: 4 },
        { x: 1150, y: 330, cols: 3 },
        { x: 1760, y: 330, cols: 3 },
        { x: 1920, y: 255, cols: 3 },
        { x: 2280, y: 335, cols: 3 }
      ],
      movingPlatforms: [
        { x: 1480, y: 360, moveX: 110, moveY: 0, duration: 2200 }
      ],
      spikes: [
        { x: 352, y: 416, count: 2 },
        { x: 1280, y: 416, count: 2 },
        { x: 2380, y: 416, count: 2 }
      ],
      enemies: [
        { type: 'slime', x: 620, y: 396, minX: 560, maxX: 920, speed: 85 },
        { type: 'beetle', x: 840, y: 240, minX: 810, maxX: 910, speed: 60 },
        { type: 'beetle', x: 1140, y: 396, minX: 1070, maxX: 1250, speed: 95 },
        { type: 'beetle', x: 1850, y: 396, minX: 1680, maxX: 2040, speed: 100 },
        { type: 'slime', x: 2240, y: 396, minX: 2190, maxX: 2350, speed: 90 }
      ],
      coins: [
        [260, 305], [300, 305],
        [580, 380], [620, 380],
        [670, 295], [700, 295],
        [830, 225], [870, 225],
        [1180, 295], [1210, 295],
        [1520, 320], [1560, 320],
        [1790, 295], [1820, 295],
        [1950, 220], [1985, 220],
        [2310, 300], [2340, 300],
        [2480, 380], [2515, 380]
      ],
      crystals: [
        [855, 215],
        [1545, 310],
        [1965, 210]
      ],
      keys: [],
      hearts: [[1195, 290]],
      stars: [[890, 215]]
    },

    {
      id: 3,
      name: 'MYSTERY CASTLE',
      subtitle: 'Kastil Misterius',
      description: 'Temukan Golden Key untuk membuka pintu keluar!',
      worldWidth: 2900,
      tileKey: 'tile_castle_top',
      theme: {
        skyTop: 0x1a0e36,
        skyBottom: 0x4a2574,
        hillColor: 0x261645,
        farHillColor: 0x3b2266,
        accentColor: 0xffd700,
        bgType: 'castle'
      },
      requiresKey: true,
      spawn: { x: 80, y: 360 },
      door: { x: 2770, y: 416 },
      groundSegments: [
        { x: 0, cols: 13, y: 416 },       // 0..416
        { x: 512, cols: 11, y: 416 },     // 512..864
        { x: 960, cols: 12, y: 416 },     // 960..1344
        { x: 1568, cols: 14, y: 416 },    // 1568..2016
        { x: 2240, cols: 21, y: 416 }     // 2240..2912
      ],
      platforms: [
        { x: 230, y: 340, cols: 3 },
        { x: 580, y: 335, cols: 3 },
        { x: 740, y: 265, cols: 3 },
        { x: 1050, y: 330, cols: 3 },
        { x: 1180, y: 250, cols: 4 },
        { x: 1680, y: 335, cols: 3 },
        { x: 1840, y: 260, cols: 4 },
        { x: 2350, y: 335, cols: 3 },
        { x: 2520, y: 270, cols: 3 }
      ],
      movingPlatforms: [
        { x: 1380, y: 350, moveX: 110, moveY: 0, duration: 2000 },
        { x: 2050, y: 350, moveX: 115, moveY: -35, duration: 2200 }
      ],
      spikes: [
        { x: 320, y: 416, count: 2 },
        { x: 720, y: 416, count: 2 },
        { x: 1760, y: 416, count: 2 },
        { x: 2460, y: 416, count: 2 }
      ],
      enemies: [
        { type: 'ghost', x: 600, y: 385, minX: 530, maxX: 690, speed: 95 },
        { type: 'beetle', x: 1080, y: 396, minX: 980, maxX: 1310, speed: 105 },
        { type: 'ghost', x: 1220, y: 220, minX: 1190, maxX: 1290, speed: 75 },
        { type: 'ghost', x: 1880, y: 230, minX: 1850, maxX: 1950, speed: 80 },
        { type: 'beetle', x: 1900, y: 396, minX: 1840, maxX: 1990, speed: 105 },
        { type: 'ghost', x: 2600, y: 385, minX: 2540, maxX: 2720, speed: 110 }
      ],
      coins: [
        [255, 305], [290, 305],
        [610, 300], [645, 300],
        [770, 230], [805, 230],
        [1080, 295], [1115, 295],
        [1420, 310], [1460, 310],
        [1710, 300], [1745, 300],
        [2090, 300], [2130, 300],
        [2380, 300], [2415, 300],
        [2550, 235], [2585, 235]
      ],
      crystals: [
        [785, 220],
        [1240, 205],
        [2565, 225]
      ],
      keys: [[1905, 215]],
      hearts: [[1095, 290]],
      stars: [[1875, 215]]
    },

    {
      id: 4,
      name: 'MAGIC TOWER',
      subtitle: 'Menara Sihir',
      description: 'Tantangan terakhir! Kumpulkan kristal, ambil kunci & menangkan!',
      worldWidth: 3150,
      tileKey: 'tile_tower_top',
      theme: {
        skyTop: 0x0b051d,
        skyBottom: 0x311463,
        hillColor: 0x1b0b3b,
        farHillColor: 0x2c1459,
        accentColor: 0x00e5ff,
        bgType: 'tower'
      },
      requiresKey: true,
      spawn: { x: 80, y: 360 },
      door: { x: 3020, y: 416 },
      groundSegments: [
        { x: 0, cols: 11, y: 416 },       // 0..352
        { x: 448, cols: 10, y: 416 },     // 448..768
        { x: 992, cols: 10, y: 416 },     // 992..1312
        { x: 1536, cols: 12, y: 416 },    // 1536..1920
        { x: 2144, cols: 10, y: 416 },    // 2144..2464
        { x: 2560, cols: 19, y: 416 }     // 2560..3168
      ],
      platforms: [
        { x: 200, y: 340, cols: 3 },
        { x: 520, y: 335, cols: 3 },
        { x: 650, y: 260, cols: 3 },
        { x: 1080, y: 330, cols: 3 },
        { x: 1210, y: 255, cols: 3 },
        { x: 1620, y: 335, cols: 3 },
        { x: 1760, y: 255, cols: 4 },
        { x: 2220, y: 330, cols: 3 },
        { x: 2360, y: 255, cols: 3 },
        { x: 2680, y: 335, cols: 3 },
        { x: 2820, y: 265, cols: 3 }
      ],
      movingPlatforms: [
        { x: 810, y: 355, moveX: 110, moveY: 0, duration: 1900 },
        { x: 1360, y: 350, moveX: 100, moveY: -30, duration: 1900 },
        { x: 1960, y: 350, moveX: 110, moveY: 0, duration: 1850 }
      ],
      spikes: [
        { x: 288, y: 416, count: 2 },
        { x: 580, y: 416, count: 2 },
        { x: 1140, y: 416, count: 2 },
        { x: 1720, y: 416, count: 2 },
        { x: 2740, y: 416, count: 2 }
      ],
      enemies: [
        { type: 'wiz', x: 510, y: 396, minX: 465, maxX: 560, speed: 95 },
        { type: 'ghost', x: 680, y: 230, minX: 660, maxX: 730, speed: 80 },
        { type: 'wiz', x: 1040, y: 396, minX: 1010, maxX: 1120, speed: 105 },
        { type: 'wiz', x: 1640, y: 396, minX: 1555, maxX: 1700, speed: 110 },
        { type: 'ghost', x: 1800, y: 225, minX: 1770, maxX: 1870, speed: 90 },
        { type: 'wiz', x: 2250, y: 396, minX: 2160, maxX: 2430, speed: 115 },
        { type: 'wiz', x: 2860, y: 396, minX: 2820, maxX: 2970, speed: 120 }
      ],
      coins: [
        [225, 305], [260, 305],
        [545, 300], [580, 300],
        [850, 315], [890, 315],
        [1110, 295], [1145, 295],
        [1400, 300], [1440, 300],
        [1650, 300], [1685, 300],
        [2000, 310], [2040, 310],
        [2250, 295], [2285, 295],
        [2710, 300], [2745, 300],
        [2850, 230], [2885, 230]
      ],
      crystals: [
        [695, 215],
        [1255, 210],
        [2865, 220]
      ],
      keys: [[1825, 210]],
      hearts: [[1120, 290], [2265, 290]],
      stars: [[1795, 210]]
    }
  ];
})();
