// Procedural 2D Retro Pixel-Art Texture Generator for MAGIC CASTLE
(function () {
  function drawPixelGrid(scene, key, grid, palette, scale = 2) {
    if (scene.textures.exists(key)) return;
    const height = grid.length;
    const width = grid[0].length;
    const canvasTex = scene.textures.createCanvas(key, width * scale, height * scale);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < height; y++) {
      const row = grid[y];
      for (let x = 0; x < width; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    canvasTex.refresh();
  }

  function makeTile(scene, key, drawFn, w = 32, h = 32) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    tex.refresh();
  }

  window.TextureGenerator = {
    generateAll(scene) {
      const auroraPalette = {
        Y: '#ffd700', // Crown gold
        O: '#ff9800', // Crown shade
        G: '#00e5ff', // Crown gem
        H: '#ffe066', // Blonde hair
        B: '#d4a017', // Hair shade
        S: '#ffe0c4', // Skin
        E: '#24143a', // Eyes
        R: '#ff80ab', // Blush
        P: '#ff4da6', // Dress pink
        L: '#ff99cc', // Dress highlight
        D: '#c2185b', // Dress shadow
        W: '#ffffff', // White trim
        K: '#5e1742'  // Shoes
      };

      const auroraIdle = [
        '.....Y.G.Y....',
        '....YYYYYYY...',
        '....OOOOOOO...',
        '...HHHHHHHHH..',
        '..HHHSSSSSHHH.',
        '..HHSEESSEESHH',
        '..BHSPRSSPRSHB',
        '...BHSSSSSSHB.',
        '....BWWWWWWB..',
        '...PPLLLLLLPP.',
        '..PPPLPPPPPLPP',
        '..SSPPLPPPLPSS',
        '...DPPPPPPPPD.',
        '..DPPPPLLLPPPP',
        '..DDPPPPPPPPDD',
        '.WWWWWWWWWWWW.',
        '...KKK..KKK...',
        '...KKK..KKK...'
      ];

      const auroraWalk1 = [
        '.....Y.G.Y....',
        '....YYYYYYY...',
        '....OOOOOOO...',
        '...HHHHHHHHH..',
        '..HHHSSSSSHHH.',
        '..HHSEESSEESHH',
        '..BHSPRSSPRSHB',
        '...BHSSSSSSHB.',
        '....BWWWWWWB..',
        '...PPLLLLLLPP.',
        '.SSPPLPPPPPLPP',
        '...PPLPPPPPLSS',
        '...DPPPPPPPPD.',
        '..DPPPPLLLPPPP',
        '..DDPPPPPPPPDD',
        '.WWWWWWWWWWWW.',
        '..KKK....KKK..',
        '.KKK......KKK.'
      ];

      const auroraWalk2 = [
        '.....Y.G.Y....',
        '....YYYYYYY...',
        '....OOOOOOO...',
        '...HHHHHHHHH..',
        '..HHHSSSSSHHH.',
        '..HHSEESSEESHH',
        '..BHSPRSSPRSHB',
        '...BHSSSSSSHB.',
        '....BWWWWWWB..',
        '...PPLLLLLLPP.',
        '..PPPLPPPPPLSS',
        '..SSPPLPPPLPP.',
        '...DPPPPPPPPD.',
        '..DPPPPLLLPPPP',
        '..DDPPPPPPPPDD',
        '.WWWWWWWWWWWW.',
        '....KKK.KKK...',
        '....KKK.KKK...'
      ];

      const auroraJump = [
        '.....Y.G.Y....',
        '....YYYYYYY...',
        '....OOOOOOO...',
        '.SSHHHHHHHHHSS',
        '.SHHHSSSSSHHHS',
        '..HHSEESSEESHH',
        '..BHSPRSSPRSHB',
        '...BHSSSSSSHB.',
        '....BWWWWWWB..',
        '...PPLLLLLLPP.',
        '..PPPLPPPPPLPP',
        '...DPPPPPPPPD.',
        '..DPPPPLLLPPPP',
        '.DDPPPPPPPPPPD',
        '.WWWWWWWWWWWW.',
        '..KKK....KKK..',
        '..KKK....KKK..',
        '..............'
      ];

      const auroraHurt = [
        '.....Y.G.Y....',
        '....YYYYYYY...',
        '....OOOOOOO...',
        '...HHHHHHHHH..',
        '..HHHSSSSSHHH.',
        '..HHSWWSSEWSHH',
        '..BHSSSSSSSSH.',
        '...BHSSSSSSHB.',
        '....BWWWWWWB..',
        '..SSPLLLLLLPSS',
        '..PPPLPPPPPLPP',
        '...DPPPPPPPPD.',
        '..DPPPPLLLPPPP',
        '..DDPPPPPPPPDD',
        '.WWWWWWWWWWWW.',
        '..KKK....KKK..',
        '..............',
        '..............'
      ];

      drawPixelGrid(scene, 'aurora_idle', auroraIdle, auroraPalette, 2);
      drawPixelGrid(scene, 'aurora_walk1', auroraWalk1, auroraPalette, 2);
      drawPixelGrid(scene, 'aurora_walk2', auroraWalk2, auroraPalette, 2);
      drawPixelGrid(scene, 'aurora_jump', auroraJump, auroraPalette, 2);
      drawPixelGrid(scene, 'aurora_hurt', auroraHurt, auroraPalette, 2);

      // Enemies
      const slimePalette = {
        G: '#4caf50',
        L: '#81c784',
        D: '#1b5e20',
        W: '#ffffff',
        E: '#111111'
      };
      const slime1 = [
        '....GGGGGG....',
        '..GGLLLLLLGG..',
        '.GLLLLLLLLLLG.',
        '.GLLWWGGWWLLG.',
        'GGLLWEGGWEGLGG',
        'GGGGGGGGGGGGGG',
        'GGGGGGGGGGGGGG',
        'GDDDDDDDDDDDDG',
        '.DDDDDDDDDDDD.'
      ];
      const slime2 = [
        '..............',
        '....GGGGGG....',
        '..GGLLLLLLGG..',
        '.GLLWWGGWWLLG.',
        'GGLLWEGGWEGLGG',
        'GGGGGGGGGGGGGG',
        'GGGGGGGGGGGGGG',
        'GDDDDDDDDDDDDG',
        'DDDDDDDDDDDDDD'
      ];
      drawPixelGrid(scene, 'slime_1', slime1, slimePalette, 2);
      drawPixelGrid(scene, 'slime_2', slime2, slimePalette, 2);

      const beetlePalette = {
        R: '#e53935',
        L: '#ff8a80',
        D: '#8e0000',
        Y: '#ffd54f',
        E: '#111111',
        W: '#ffffff'
      };
      const beetle1 = [
        '...YY....YY...',
        '....YRRRRRY...',
        '..RRRRLLLRRRR.',
        '.RRRRLLLLLRRRR',
        '.RRWWRRRRWWRRR',
        'RRRERRRRRERRRR',
        'DDDDDDDDDDDDDD',
        '..DD..DD..DD..',
        '.DD...DD...DD.'
      ];
      const beetle2 = [
        '...YY....YY...',
        '....YRRRRRY...',
        '..RRRRLLLRRRR.',
        '.RRRRLLLLLRRRR',
        '.RRWWRRRRWWRRR',
        'RRRERRRRRERRRR',
        'DDDDDDDDDDDDDD',
        '.DD...DD...DD.',
        '..DD..DD..DD..'
      ];
      drawPixelGrid(scene, 'beetle_1', beetle1, beetlePalette, 2);
      drawPixelGrid(scene, 'beetle_2', beetle2, beetlePalette, 2);

      const ghostPalette = {
        P: '#b388ff',
        L: '#ede7f6',
        D: '#651fff',
        E: '#1a0033',
        C: '#00e5ff'
      };
      const ghost1 = [
        '....PPPPPP....',
        '..PPLLLLLLPP..',
        '.PLLLLLLLLLLP.',
        '.PLLEELLLLEEP.',
        '.PLLCELPPLECP.',
        '.PLLLLLLLLLLP.',
        '.PPPPPPPPPPPP.',
        '.PP.PPP.PPP.P.',
        '.P...P...P....'
      ];
      const ghost2 = [
        '....PPPPPP....',
        '..PPLLLLLLPP..',
        '.PLLLLLLLLLLP.',
        '.PLLEELLLLEEP.',
        '.PLLCELPPLECP.',
        '.PLLLLLLLLLLP.',
        '.PPPPPPPPPPPP.',
        '..PP..PP..PP..',
        '...P...P...P..'
      ];
      drawPixelGrid(scene, 'ghost_1', ghost1, ghostPalette, 2);
      drawPixelGrid(scene, 'ghost_2', ghost2, ghostPalette, 2);

      const wizPalette = {
        V: '#4a148c',
        L: '#9c27b0',
        Y: '#ffd700',
        R: '#ff1744',
        K: '#1a092b',
        W: '#ffffff'
      };
      const wiz1 = [
        '......VV......',
        '.....VVVV.....',
        '....VVVVVV....',
        '..YYYYYYYYYY..',
        '...KKKKKKKK...',
        '..KKRRKKRRKK..',
        '..VVLLLLLLVV..',
        '.VVVLLLLLLVVV.',
        '..VVVVVVVVVV..',
        '..KKK....KKK..'
      ];
      const wiz2 = [
        '......VV......',
        '.....VVVV.....',
        '....VVVVVV....',
        '..YYYYYYYYYY..',
        '...KKKKKKKK...',
        '..KKWWKKWWKK..',
        '..VVLLLLLLVV..',
        '.VVVLLLLLLVVV.',
        '..VVVVVVVVVV..',
        '...KKK..KKK...'
      ];
      drawPixelGrid(scene, 'wiz_1', wiz1, wizPalette, 2);
      drawPixelGrid(scene, 'wiz_2', wiz2, wizPalette, 2);

      // Items
      const coinPalette = {
        Y: '#ffd700',
        L: '#fff59d',
        O: '#ff8f00'
      };
      const coin1 = [
        '..YYYYYY..',
        '.YLLLLLLY.',
        'YLLYYYYLLY',
        'YLYOYYOYLY',
        'YLYOYYOYLY',
        'YLYOYYOYLY',
        'YLLYYYYLLY',
        '.YOOOOOOY.',
        '..OOOOOO..'
      ];
      const coin2 = [
        '...YYYY...',
        '..YLLLLY..',
        '..YLOOLY..',
        '..YLOOLY..',
        '..YLOOLY..',
        '..YLOOLY..',
        '..YLOOLY..',
        '..YOOOOY..',
        '...OOOO...'
      ];
      const coin3 = [
        '....YY....',
        '...YLLY...',
        '...YLOY...',
        '...YLOY...',
        '...YLOY...',
        '...YLOY...',
        '...YLOY...',
        '...YOOY...',
        '....OO....'
      ];
      drawPixelGrid(scene, 'coin_1', coin1, coinPalette, 2);
      drawPixelGrid(scene, 'coin_2', coin2, coinPalette, 2);
      drawPixelGrid(scene, 'coin_3', coin3, coinPalette, 2);

      const crystalPalette = {
        C: '#00e5ff',
        L: '#e0f7fa',
        B: '#0091ea',
        M: '#ff4081'
      };
      const crystal1 = [
        '....CC....',
        '...CLLC...',
        '..CLLLLC..',
        '.CLLCCLLC.',
        '.CCBBBBCC.',
        '..CBBBBC..',
        '...CBBC...',
        '....CC....'
      ];
      const crystal2 = [
        '....MM....',
        '...MLLM...',
        '..MLLLLM..',
        '.MLLMMLLM.',
        '.MMCCCCMM.',
        '..MCCCCM..',
        '...CMMC...',
        '....MM....'
      ];
      drawPixelGrid(scene, 'crystal_1', crystal1, crystalPalette, 3);
      drawPixelGrid(scene, 'crystal_2', crystal2, crystalPalette, 3);

      const keyPalette = {
        Y: '#ffd700',
        L: '#fff9c4',
        O: '#ff6f00'
      };
      const keyGrid = [
        '..YYYY....',
        '.YLLLLYY..',
        'YL....LY..',
        'YL....LY..',
        '.YOOOOYY..',
        '....YYYYYY',
        '......Y.YY',
        '......Y.Y.'
      ];
      drawPixelGrid(scene, 'key_item', keyGrid, keyPalette, 3);

      const heartPalette = {
        R: '#ff1744',
        L: '#ff8a80',
        D: '#b71c1c'
      };
      const heartGrid = [
        '.RR..RR.',
        'RLLRRLLR',
        'RLRRRRRR',
        'RRRRRRRR',
        '.RRRRRD.',
        '..RRRD..',
        '...RD...'
      ];
      drawPixelGrid(scene, 'heart_item', heartGrid, heartPalette, 3);

      const starPalette = {
        Y: '#ffea00',
        L: '#ffffff',
        O: '#ff9100'
      };
      const starGrid = [
        '....YY....',
        '....YY....',
        '.YYYYYYYY.',
        'YYLLLLLLYY',
        '.YYYYYYYY.',
        '..YYYYYY..',
        '.YYY..YYY.',
        'YY......YY'
      ];
      drawPixelGrid(scene, 'star_item', starGrid, starPalette, 3);

      // Tiles (32x32)
      const makeGroundTile = (key, topColor, topHighlight, bodyColor, speckColor) => {
        makeTile(scene, key, (ctx, w, h) => {
          ctx.fillStyle = bodyColor;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = speckColor;
          ctx.fillRect(4, 14, 4, 4);
          ctx.fillRect(18, 20, 4, 4);
          ctx.fillRect(10, 26, 4, 4);
          ctx.fillRect(24, 12, 4, 4);
          ctx.fillStyle = topColor;
          ctx.fillRect(0, 0, w, 10);
          ctx.fillStyle = topHighlight;
          ctx.fillRect(0, 0, w, 4);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(0, 10, w, 2);
        });
      };

      makeGroundTile('tile_forest_top', '#43a047', '#81c784', '#6d4c41', '#4e342e');
      makeGroundTile('tile_garden_top', '#66bb6a', '#b9f6ca', '#d7ccc8', '#a1887f');
      makeGroundTile('tile_castle_top', '#78909c', '#cfd8dc', '#455a64', '#263238');
      makeGroundTile('tile_tower_top', '#ab47bc', '#ea80fc', '#311b92', '#1a237e');

      // Moving platform (64x16)
      makeTile(
        scene,
        'moving_platform',
        (ctx, w, h) => {
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#7b1fa2';
          ctx.fillRect(2, 2, w - 4, h - 4);
          ctx.fillStyle = '#e040fb';
          ctx.fillRect(6, 4, w - 12, 4);
        },
        64,
        16
      );

      // Spikes (32x16)
      makeTile(
        scene,
        'spikes',
        (ctx) => {
          ctx.fillStyle = '#b0bec5';
          for (let i = 0; i < 4; i++) {
            const bx = i * 8;
            ctx.beginPath();
            ctx.moveTo(bx, 16);
            ctx.lineTo(bx + 4, 2);
            ctx.lineTo(bx + 8, 16);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#eceff1';
            ctx.fillRect(bx + 3, 5, 2, 6);
            ctx.fillStyle = '#b0bec5';
          }
        },
        32,
        16
      );

      // Doors (40x56)
      makeTile(
        scene,
        'door_locked',
        (ctx, w, h) => {
          ctx.fillStyle = '#4e342e';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#8d6e63';
          ctx.fillRect(4, 4, w - 8, h - 4);
          ctx.fillStyle = '#3e2723';
          ctx.fillRect(8, 8, w - 16, h - 12);
          // Iron bars & padlock
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(15, 24, 10, 10);
          ctx.fillStyle = '#111';
          ctx.fillRect(19, 27, 2, 5);
          ctx.fillStyle = '#b0bec5';
          ctx.fillRect(4, 20, w - 8, 3);
        },
        40,
        56
      );

      makeTile(
        scene,
        'door_open',
        (ctx, w, h) => {
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#ff6f00';
          ctx.fillRect(4, 4, w - 8, h - 4);
          ctx.fillStyle = '#00e5ff';
          ctx.fillRect(8, 8, w - 16, h - 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(14, 14, 12, 18);
        },
        40,
        56
      );

      // Sparkle particle
      makeTile(
        scene,
        'particle_sparkle',
        (ctx) => {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 4, 4);
        },
        4,
        4
      );

      // Create Phaser animations if not already created
      if (!scene.anims.exists('aurora_idle_anim')) {
        scene.anims.create({
          key: 'aurora_idle_anim',
          frames: [{ key: 'aurora_idle' }],
          frameRate: 1
        });
        scene.anims.create({
          key: 'aurora_walk_anim',
          frames: [{ key: 'aurora_walk1' }, { key: 'aurora_idle' }, { key: 'aurora_walk2' }],
          frameRate: 8,
          repeat: -1
        });
        scene.anims.create({
          key: 'aurora_run_anim',
          frames: [{ key: 'aurora_walk1' }, { key: 'aurora_walk2' }],
          frameRate: 12,
          repeat: -1
        });
        scene.anims.create({
          key: 'coin_spin',
          frames: [{ key: 'coin_1' }, { key: 'coin_2' }, { key: 'coin_3' }, { key: 'coin_2' }],
          frameRate: 8,
          repeat: -1
        });
        scene.anims.create({
          key: 'crystal_glow',
          frames: [{ key: 'crystal_1' }, { key: 'crystal_2' }],
          frameRate: 4,
          repeat: -1
        });
        scene.anims.create({
          key: 'slime_move',
          frames: [{ key: 'slime_1' }, { key: 'slime_2' }],
          frameRate: 5,
          repeat: -1
        });
        scene.anims.create({
          key: 'beetle_move',
          frames: [{ key: 'beetle_1' }, { key: 'beetle_2' }],
          frameRate: 6,
          repeat: -1
        });
        scene.anims.create({
          key: 'ghost_move',
          frames: [{ key: 'ghost_1' }, { key: 'ghost_2' }],
          frameRate: 5,
          repeat: -1
        });
        scene.anims.create({
          key: 'wiz_move',
          frames: [{ key: 'wiz_1' }, { key: 'wiz_2' }],
          frameRate: 6,
          repeat: -1
        });
      }
    }
  };
})();
