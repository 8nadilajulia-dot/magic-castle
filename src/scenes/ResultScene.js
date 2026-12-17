// ResultScene: Handles LEVEL COMPLETED, GAME OVER, and YOU WIN (Victory Animation)
class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data) {
    this.resultType = data.type || 'gameover';
    this.levelIndex = typeof data.levelIndex === 'number' ? data.levelIndex : 0;
    this.score = data.score || 0;
    this.lives = data.lives || 3;
    this.crystals = data.crystals || 0;
    this.totalCrystals = data.totalCrystals || 3;
  }

  create() {
    if (window.setMobileControlsVisible) window.setMobileControlsVisible(false);

    const W = 800;
    const H = 450;

    const bg = this.add.graphics();
    if (this.resultType === 'gameover') {
      bg.fillGradientStyle(0x1f0510, 0x1f0510, 0x4a0e24, 0x4a0e24, 1);
    } else if (this.resultType === 'win') {
      bg.fillGradientStyle(0x1a0b3b, 0x1a0b3b, 0x6a1b9a, 0xc2185b, 1);
    } else {
      bg.fillGradientStyle(0x0d2b3e, 0x0d2b3e, 0x2e1a66, 0x2e1a66, 1);
    }
    bg.fillRect(0, 0, W, H);

    // Victory fireworks & celebratory Princess Aurora
    if (this.resultType === 'win') {
      this.time.addEvent({
        delay: 350,
        loop: true,
        callback: () => {
          const fx = Phaser.Math.Between(90, 710);
          const fy = Phaser.Math.Between(50, 220);
          const colors = [0xffd700, 0xff4da6, 0x00e5ff, 0x80ffdb];
          const color = Phaser.Utils.Array.GetRandom(colors);
          for (let i = 0; i < 10; i++) {
            const p = this.add.image(fx, fy, 'particle_sparkle').setTint(color);
            const ang = (Math.PI * 2 * i) / 10;
            this.tweens.add({
              targets: p,
              x: fx + Math.cos(ang) * 44,
              y: fy + Math.sin(ang) * 44,
              alpha: 0,
              duration: 550,
              onComplete: () => p.destroy()
            });
          }
        }
      });

      const aurora = this.add.sprite(W / 2, 165, 'aurora_jump').setScale(2);
      this.tweens.add({
        targets: aurora,
        y: 148,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      const spriteKey = this.resultType === 'gameover' ? 'aurora_hurt' : 'aurora_idle';
      this.add.sprite(W / 2, 160, spriteKey).setScale(1.8);
    }

    const titleMap = {
      gameover: { text: 'GAME OVER', color: '#ff5252' },
      level_complete: { text: 'LEVEL COMPLETED!', color: '#80ffdb' },
      win: { text: 'YOU WIN!', color: '#ffd700' }
    };
    const tInfo = titleMap[this.resultType] || titleMap.gameover;

    this.add
      .text(W / 2, 74, tInfo.text, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '28px',
        color: tInfo.color,
        stroke: '#000000',
        strokeThickness: 6
      })
      .setOrigin(0.5);

    const lvl = window.LEVELS[this.levelIndex] || window.LEVELS[0];
    const subMsg =
      this.resultType === 'win'
        ? 'Kerajaan Ajaib Berhasil Diselamatkan!'
        : `Level ${lvl.id}: ${lvl.name}`;

    this.add
      .text(W / 2, 224, subMsg, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#ff99cc'
      })
      .setOrigin(0.5);

    // Stats Box
    this.add.rectangle(W / 2, 282, 420, 74, 0x160a33, 0.85).setStrokeStyle(2, 0xffd700);
    this.add
      .text(
        W / 2,
        282,
        `TOTAL SCORE : ${this.score}\nCRYSTALS    : ${this.crystals} / ${this.totalCrystals}`,
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '11px',
          lineSpacing: 12,
          color: '#ffffff'
        }
      )
      .setOrigin(0.5);

    // Action Buttons
    if (this.resultType === 'level_complete') {
      this.createBtn(275, 372, 'NEXT LEVEL', 0xe91e63, () => {
        this.scene.start('GameScene', {
          levelIndex: this.levelIndex + 1,
          score: this.score,
          lives: Math.max(3, this.lives)
        });
      });
      this.createBtn(525, 372, 'MAIN MENU', 0x455a64, () => {
        this.scene.start('MenuScene');
      });
    } else if (this.resultType === 'gameover') {
      this.createBtn(275, 372, 'RETRY LEVEL', 0xe91e63, () => {
        this.scene.start('GameScene', {
          levelIndex: this.levelIndex,
          score: 0,
          lives: 3
        });
      });
      this.createBtn(525, 372, 'MAIN MENU', 0x455a64, () => {
        this.scene.start('MenuScene');
      });
    } else {
      this.createBtn(275, 372, 'PLAY AGAIN', 0xe91e63, () => {
        this.scene.start('GameScene', {
          levelIndex: 0,
          score: 0,
          lives: 3
        });
      });
      this.createBtn(525, 372, 'MAIN MENU', 0x455a64, () => {
        this.scene.start('MenuScene');
      });
    }
  }

  createBtn(x, y, label, fill, cb) {
    const bg = this.add.rectangle(x, y, 210, 44, fill).setStrokeStyle(3, 0xffd700);
    this.add
      .text(x, y + 1, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => bg.setScale(1.04));
    bg.on('pointerout', () => bg.setScale(1));
    bg.on('pointerdown', () => {
      window.SoundFX.playClick();
      cb();
    });
  }
}
