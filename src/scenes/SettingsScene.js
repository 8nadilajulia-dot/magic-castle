// SettingsScene: Toggle Sound FX, Music, and Reset Progress
class SettingsScene extends Phaser.Scene {
  constructor() {
    super('SettingsScene');
  }

  create() {
    if (window.setMobileControlsVisible) window.setMobileControlsVisible(false);

    const W = 800;
    const H = 450;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x160a33, 0x160a33, 0x3b1b6e, 0x3b1b6e, 1);
    bg.fillRect(0, 0, W, H);

    this.add
      .text(W / 2, 54, 'SETTINGS', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '24px',
        color: '#ffd700',
        stroke: '#ff4da6',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    this.add.rectangle(W / 2, 225, 440, 240, 0x261247).setStrokeStyle(3, 0xffd700);

    // Sound Toggle
    this.soundBtn = this.createToggleRow(W / 2, 155, 'SOUND FX', window.SoundFX.soundEnabled, (val) => {
      window.SoundFX.setSound(val);
      window.SoundFX.playClick();
    });

    // Music Toggle
    this.musicBtn = this.createToggleRow(W / 2, 215, 'MUSIC', window.SoundFX.musicEnabled, (val) => {
      window.SoundFX.setMusic(val);
      window.SoundFX.playClick();
    });

    // Reset Progress Button
    const resetBg = this.add.rectangle(W / 2, 285, 290, 38, 0xb71c1c).setStrokeStyle(2, 0xff8a80);
    const resetTxt = this.add
      .text(W / 2, 286, 'RESET PROGRESS', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    resetBg.setInteractive({ useHandCursor: true });
    resetBg.on('pointerover', () => resetBg.setFillStyle(0xe53935));
    resetBg.on('pointerout', () => resetBg.setFillStyle(0xb71c1c));
    resetBg.on('pointerdown', () => {
      window.SoundFX.playClick();
      window.GameProgress.reset();
      resetTxt.setText('PROGRESS RESET!');
      this.time.delayedCall(1200, () => {
        if (resetTxt.scene) resetTxt.setText('RESET PROGRESS');
      });
    });

    // Back to Menu
    const backBg = this.add.rectangle(W / 2, 395, 240, 42, 0xe91e63).setStrokeStyle(3, 0xffd700);
    this.add
      .text(W / 2, 396, 'BACK TO MENU', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    backBg.setInteractive({ useHandCursor: true });
    backBg.on('pointerover', () => backBg.setFillStyle(0xff4da6));
    backBg.on('pointerout', () => backBg.setFillStyle(0xe91e63));
    backBg.on('pointerdown', () => {
      window.SoundFX.playClick();
      this.scene.start('MenuScene');
    });
  }

  createToggleRow(x, y, label, initialState, onChange) {
    let state = initialState;

    this.add
      .text(x - 165, y, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '13px',
        color: '#ffffff'
      })
      .setOrigin(0, 0.5);

    const btnBg = this.add
      .rectangle(x + 115, y, 110, 36, state ? 0x2e7d32 : 0x616161)
      .setStrokeStyle(2, 0xffd700);
    const btnTxt = this.add
      .text(x + 115, y + 1, state ? 'ON' : 'OFF', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#ffffff'
      })
      .setOrigin(0.5);

    btnBg.setInteractive({ useHandCursor: true });
    btnBg.on('pointerdown', () => {
      state = !state;
      btnBg.setFillStyle(state ? 0x2e7d32 : 0x616161);
      btnTxt.setText(state ? 'ON' : 'OFF');
      onChange(state);
    });

    return btnBg;
  }
}
