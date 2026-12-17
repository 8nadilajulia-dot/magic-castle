// BootScene: Generates all pixel-art textures and launches MenuScene
class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    window.TextureGenerator.generateAll(this);
    this.scene.start('MenuScene');
  }
}
