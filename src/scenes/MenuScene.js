// MenuScene: Main Title Screen with Princess Aurora, Magic Castle & 4 Functional Buttons
class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    if (window.setMobileControlsVisible) window.setMobileControlsVisible(false);

    const W = 800;
    const H = 450;

    // Night-sky fantasy gradient background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x160a33, 0x160a33, 0x4b1d75, 0x7b2cbf, 1);
    bg.fillRect(0, 0, W, H);

    // Twinkling stars
    this.stars = [];
    for (let i = 0; i < 45; i++) {
      const sx = Phaser.Math.Between(10, W - 10);
      const sy = Phaser.Math.Between(10, 260);
      const size = Phaser.Math.Between(2, 4);
      const star = this.add.rectangle(sx, sy, size, size, 0xfff9c4, Phaser.Math.FloatBetween(0.4, 1));
      this.tweens.add({
        targets: star,
        alpha: 0.15,
        duration: Phaser.Math.Between(700, 1800),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 1000)
      });
      this.stars.push(star);
    }

    // Crescent Moon
    this.add.circle(690, 75, 32, 0xfff59d);
    this.add.circle(703, 68, 28, 0x1f0d42);

    // Pixel Castle Silhouette in Background
    const castle = this.add.graphics();
    // Main castle body
    castle.fillStyle(0x28124d, 1);
    castle.fillRect(510, 210, 230, 190);
    // Left & Right towers
    castle.fillRect(485, 165, 50, 235);
    castle.fillRect(715, 165, 50, 235);
    // Center tall spire
    castle.fillRect(590, 120, 70, 280);
    // Castle roofs (magenta/gold)
    castle.fillStyle(0xc2185b, 1);
    castle.fillTriangle(480, 165, 510, 115, 540, 165);
    castle.fillTriangle(710, 165, 740, 115, 770, 165);
    castle.fillStyle(0xff4da6, 1);
    castle.fillTriangle(582, 120, 625, 55, 668, 120);
    // Glowing castle windows
    castle.fillStyle(0xffd54f, 1);
    castle.fillRect(503, 195, 14, 22);
    castle.fillRect(733, 195, 14, 22);
    castle.fillRect(616, 155, 18, 28);
    castle.fillRect(560, 250, 16, 24);
    castle.fillRect(674, 250, 16, 24);
    // Castle gate
    castle.fillStyle(0x4e342e, 1);
    castle.fillRect(605, 325, 40, 75);
    castle.fillStyle(0xffd700, 1);
    castle.fillRect(623, 325, 4, 75);

    // Ground terrace
    for (let x = 0; x < W; x += 32) {
      this.add.image(x + 16, 416, 'tile_garden_top');
      this.add.image(x + 16, 448, 'tile_garden_top');
    }

    // Animated Princess Aurora on the right side
    const aurora = this.add.sprite(625, 382, 'aurora_idle').setScale(1.8);
    aurora.play('aurora_walk_anim');
    this.tweens.add({
      targets: aurora,
      y: 374,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Floating Magic Crystal near Aurora
    const crystal = this.add.sprite(550, 340, 'crystal_1').setScale(1.2);
    crystal.play('crystal_glow');
    this.tweens.add({
      targets: crystal,
      y: 328,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Title Banner (Left/Center)
    const titleShadow = this.add
      .text(262, 66, 'MAGIC CASTLE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '34px',
        color: '#4a0072'
      })
      .setOrigin(0.5);

    const titleText = this.add
      .text(258, 62, 'MAGIC CASTLE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '34px',
        color: '#ffd700',
        stroke: '#ff4da6',
        strokeThickness: 6
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [titleText, titleShadow],
      y: '+=6',
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add
      .text(258, 108, 'Princess Aurora Adventure', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#ff99cc'
      })
      .setOrigin(0.5);

    // Menu Buttons
    const startAudioAndGo = (cb) => {
      window.SoundFX.ensureContext();
      window.SoundFX.playClick();
      if (window.SoundFX.musicEnabled && !window.SoundFX.isMusicPlaying) {
        window.SoundFX.startMusic();
      }
      cb();
    };

    this.createMenuButton(258, 168, 'PLAY GAME', 0xe91e63, 0xff4da6, () => {
      startAudioAndGo(() => {
        this.scene.start('GameScene', { levelIndex: 0, score: 0, lives: 3 });
      });
    });

    this.createMenuButton(258, 224, 'SELECT LEVEL', 0x7b1fa2, 0xab47bc, () => {
      startAudioAndGo(() => {
        this.scene.start('LevelSelectScene');
      });
    });

    this.createMenuButton(258, 280, 'HOW TO PLAY', 0x1976d2, 0x42a5f5, () => {
      startAudioAndGo(() => {
        this.scene.start('HowToPlayScene');
      });
    });

    this.createMenuButton(258, 336, 'SETTINGS', 0x455a64, 0x78909c, () => {
      startAudioAndGo(() => {
        this.scene.start('SettingsScene');
      });
    });

    // Best Score Footer
    const progress = window.GameProgress.load();
    this.add
      .text(258, 386, `BEST SCORE: ${progress.bestScore}  |  UNLOCKED: LV ${progress.unlockedLevel}/4`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#fff59d'
      })
      .setOrigin(0.5);
  }

  createMenuButton(x, y, label, fillColor, hoverColor, onClick) {
    const container = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 270, 42, fillColor).setStrokeStyle(3, 0xffd700);
    const txt = this.add
      .text(0, 1, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '13px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setFillStyle(hoverColor);
      container.setScale(1.04);
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(fillColor);
      container.setScale(1);
    });
    bg.on('pointerdown', () => {
      container.setScale(0.97);
      onClick();
    });

    return container;
  }
}
