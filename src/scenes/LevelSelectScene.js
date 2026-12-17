// LevelSelectScene: Choose any unlocked level (1-4)
class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  create() {
    if (window.setMobileControlsVisible) window.setMobileControlsVisible(false);

    const W = 800;
    const H = 450;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1b0b3b, 0x1b0b3b, 0x451b7a, 0x451b7a, 1);
    bg.fillRect(0, 0, W, H);

    this.add
      .text(W / 2, 44, 'SELECT LEVEL', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '24px',
        color: '#ffd700',
        stroke: '#ff4da6',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    const progress = window.GameProgress.load();

    window.LEVELS.forEach((lvl, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 215 + col * 370;
      const cy = 155 + row * 125;
      const unlocked = lvl.id <= progress.unlockedLevel;

      const card = this.add.container(cx, cy);
      const fill = unlocked ? 0x3b1b6e : 0x221636;
      const border = unlocked ? 0xffd700 : 0x616161;
      const box = this.add.rectangle(0, 0, 330, 102, fill).setStrokeStyle(3, border);

      const title = this.add
        .text(0, -24, `LEVEL ${lvl.id}: ${lvl.name}`, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '10px',
          color: unlocked ? '#ffd700' : '#9e9e9e'
        })
        .setOrigin(0.5);

      const sub = this.add
        .text(0, 2, lvl.subtitle, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '10px',
          color: unlocked ? '#ff99cc' : '#757575'
        })
        .setOrigin(0.5);

      const status = this.add
        .text(0, 28, unlocked ? '▶ CLICK TO PLAY' : '🔒 LOCKED', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '9px',
          color: unlocked ? '#80ffdb' : '#ef5350'
        })
        .setOrigin(0.5);

      card.add([box, title, sub, status]);

      if (unlocked) {
        box.setInteractive({ useHandCursor: true });
        box.on('pointerover', () => {
          box.setFillStyle(0x5b2ca0);
          card.setScale(1.03);
        });
        box.on('pointerout', () => {
          box.setFillStyle(fill);
          card.setScale(1);
        });
        box.on('pointerdown', () => {
          window.SoundFX.playClick();
          this.scene.start('GameScene', { levelIndex: idx, score: 0, lives: 3 });
        });
      }
    });

    // Back Button
    const backBg = this.add.rectangle(W / 2, 405, 220, 38, 0x455a64).setStrokeStyle(3, 0xffd700);
    const backTxt = this.add
      .text(W / 2, 406, 'BACK TO MENU', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    backBg.setInteractive({ useHandCursor: true });
    backBg.on('pointerover', () => backBg.setFillStyle(0x607d8b));
    backBg.on('pointerout', () => backBg.setFillStyle(0x455a64));
    backBg.on('pointerdown', () => {
      window.SoundFX.playClick();
      this.scene.start('MenuScene');
    });
  }
}
