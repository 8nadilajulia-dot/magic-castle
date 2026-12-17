// HowToPlayScene: Instructions for controls, items, enemies & goal
class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super('HowToPlayScene');
  }

  create() {
    if (window.setMobileControlsVisible) window.setMobileControlsVisible(false);

    const W = 800;
    const H = 450;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x160a33, 0x160a33, 0x2d1859, 0x2d1859, 1);
    bg.fillRect(0, 0, W, H);

    this.add
      .text(W / 2, 36, 'HOW TO PLAY', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '22px',
        color: '#ffd700',
        stroke: '#ff4da6',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    // Controls Box
    this.add.rectangle(205, 165, 355, 185, 0x27134d).setStrokeStyle(2, 0xab47bc);
    this.add
      .text(205, 92, 'KONTROL PERMAINAN', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#80ffdb'
      })
      .setOrigin(0.5);

    const controlsText = [
      'LAPTOP / PC:',
      '• A / Panah Kiri  : Jalan Kiri',
      '• D / Panah Kanan : Jalan Kanan',
      '• SPACE / W / Atas: Melompat',
      '',
      'HP / LAYAR SENTUH:',
      '• Tombol ◀ ▶      : Gerak Kiri/Kanan',
      '• Tombol JUMP     : Melompat'
    ];
    this.add.text(44, 114, controlsText.join('\n'), {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      lineSpacing: 8,
      color: '#ffffff'
    });

    // Items Box
    this.add.rectangle(590, 165, 365, 185, 0x27134d).setStrokeStyle(2, 0xab47bc);
    this.add
      .text(590, 92, 'ITEM & KOLEKSI', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#80ffdb'
      })
      .setOrigin(0.5);

    const items = [
      { key: 'coin_1', label: 'Gold Coin   : +100 Skor' },
      { key: 'crystal_1', label: 'Crystal     : Item Misi (+300)' },
      { key: 'key_item', label: 'Golden Key  : Buka Pintu Terkunci' },
      { key: 'heart_item', label: 'Heart       : +1 Nyawa' },
      { key: 'star_item', label: 'Star        : +500 Bonus Skor' }
    ];

    items.forEach((it, idx) => {
      const iy = 122 + idx * 27;
      this.add.image(432, iy, it.key).setScale(0.85);
      this.add
        .text(456, iy, it.label, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          color: '#ffffff'
        })
        .setOrigin(0, 0.5);
    });

    // Tips & Goal Box
    this.add.rectangle(W / 2, 322, 740, 95, 0x27134d).setStrokeStyle(2, 0xffd700);
    this.add
      .text(W / 2, 294, 'MISI PRINCESS AURORA', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#ffd700'
      })
      .setOrigin(0.5);

    this.add
      .text(
        W / 2,
        334,
        'Lompati jurang & duri, injak monster dari atas untuk mengalahkannya,\n' +
          'kumpulkan Magic Crystal, ambil Golden Key jika pintu terkunci,\n' +
          'dan capai Pintu Keluar di setiap level untuk menyelamatkan kerajaan!',
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          lineSpacing: 8,
          align: 'center',
          color: '#f8bbd0'
        }
      )
      .setOrigin(0.5);

    // Back Button
    const backBg = this.add.rectangle(W / 2, 408, 220, 38, 0xe91e63).setStrokeStyle(3, 0xffd700);
    this.add
      .text(W / 2, 409, 'BACK TO MENU', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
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
}
