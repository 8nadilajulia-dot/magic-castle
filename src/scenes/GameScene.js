// GameScene: Core 2D Platformer Gameplay for MAGIC CASTLE: Princess Adventure
class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.levelIndex = typeof data.levelIndex === 'number' ? data.levelIndex : 0;
    this.levelData = window.LEVELS[this.levelIndex] || window.LEVELS[0];
    this.score = typeof data.score === 'number' ? data.score : 0;
    this.lives = typeof data.lives === 'number' ? data.lives : 3;
    this.crystalsCollected = 0;
    this.totalCrystals = this.levelData.crystals.length;
    this.hasKey = !this.levelData.requiresKey;
    this.isTransitioning = false;
    this.invulnerableUntil = 0;
    this.starBoostUntil = 0;
    this.lastDoorHintAt = 0;
    this.lastSafePos = { x: this.levelData.spawn.x, y: this.levelData.spawn.y };
  }

  create() {
    const lvl = this.levelData;

    if (window.setMobileControlsVisible) {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
      window.setMobileControlsVisible(isTouch);
    }

    // World & Camera bounds
    this.physics.world.setBounds(0, 0, lvl.worldWidth, 540);
    this.cameras.main.setBounds(0, 0, lvl.worldWidth, 450);

    // 1. Background & Parallax Scenery
    this.createBackground(lvl);

    // 2. Platforms & Ground
    this.platforms = this.physics.add.staticGroup();
    lvl.groundSegments.forEach((seg) => {
      for (let c = 0; c < seg.cols; c++) {
        const tx = seg.x + c * 32 + 16;
        const ty = seg.y + 16;
        this.platforms.create(tx, ty, lvl.tileKey).refreshBody();
        this.add.image(tx, ty + 32, lvl.tileKey).setTint(0x888888);
      }
    });

    lvl.platforms.forEach((plat) => {
      for (let c = 0; c < plat.cols; c++) {
        const tx = plat.x + c * 32 + 16;
        const ty = plat.y + 16;
        this.platforms.create(tx, ty, lvl.tileKey).refreshBody();
      }
    });

    // Moving Platforms
    this.movingPlatforms = this.physics.add.group({
      allowGravity: false,
      immovable: true
    });
    lvl.movingPlatforms.forEach((mp) => {
      const plat = this.movingPlatforms.create(mp.x, mp.y, 'moving_platform');
      plat.prevX = mp.x;
      plat.prevY = mp.y;
      plat.deltaX = 0;
      plat.deltaY = 0;
      this.tweens.add({
        targets: plat,
        x: mp.x + (mp.moveX || 0),
        y: mp.y + (mp.moveY || 0),
        duration: mp.duration || 2000,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
      });
    });

    // 3. Spikes / Hazards
    this.spikes = this.physics.add.staticGroup();
    lvl.spikes.forEach((sp) => {
      for (let i = 0; i < sp.count; i++) {
        const sx = sp.x + i * 32 + 16;
        const sy = sp.y - 8;
        const spike = this.spikes.create(sx, sy, 'spikes');
        spike.body.setSize(26, 10).setOffset(3, 6);
      }
    });

    // 4. Exit Door
    this.door = this.physics.add.staticSprite(
      lvl.door.x,
      lvl.door.y - 28,
      this.hasKey ? 'door_open' : 'door_locked'
    );

    // 5. Collectibles
    this.coins = this.physics.add.staticGroup();
    lvl.coins.forEach(([x, y]) => {
      const c = this.coins.create(x, y, 'coin_1');
      c.play('coin_spin');
    });

    this.crystals = this.physics.add.staticGroup();
    lvl.crystals.forEach(([x, y]) => {
      const cr = this.crystals.create(x, y, 'crystal_1');
      cr.play('crystal_glow');
      this.tweens.add({
        targets: cr,
        y: y - 5,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    this.keysGroup = this.physics.add.staticGroup();
    lvl.keys.forEach(([x, y]) => {
      const k = this.keysGroup.create(x, y, 'key_item');
      this.tweens.add({
        targets: k,
        y: y - 6,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    this.hearts = this.physics.add.staticGroup();
    lvl.hearts.forEach(([x, y]) => {
      const h = this.hearts.create(x, y, 'heart_item');
      this.tweens.add({
        targets: h,
        scale: 1.15,
        duration: 600,
        yoyo: true,
        repeat: -1
      });
    });

    this.stars = this.physics.add.staticGroup();
    lvl.stars.forEach(([x, y]) => {
      const s = this.stars.create(x, y, 'star_item');
      this.tweens.add({
        targets: s,
        angle: 12,
        duration: 500,
        yoyo: true,
        repeat: -1
      });
    });

    // 6. Princess Aurora (Player)
    this.player = this.physics.add.sprite(lvl.spawn.x, lvl.spawn.y, 'aurora_idle');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(20, 32).setOffset(4, 4);
    this.player.setDepth(5);
    this.coyoteTimer = 0;

    // 7. Enemies
    this.enemies = this.physics.add.group({ allowGravity: false });
    lvl.enemies.forEach((en) => {
      const spriteKey = `${en.type}_1`;
      const enemy = this.enemies.create(en.x, en.y, spriteKey);
      enemy.enemyType = en.type;
      enemy.minX = en.minX;
      enemy.maxX = en.maxX;
      enemy.patrolSpeed = en.speed;
      enemy.dir = 1;
      enemy.body.setSize(24, 16).setOffset(2, 2);
      enemy.play(`${en.type}_move`);
      enemy.setVelocityX(enemy.patrolSpeed);
    });

    // 8. Colliders & Overlaps
    this.physics.add.collider(this.player, this.platforms, () => {
      if (this.player.body.blocked.down) {
        this.lastSafePos = { x: this.player.x, y: this.player.y - 4 };
      }
    });
    this.physics.add.collider(this.player, this.movingPlatforms, (player, plat) => {
      if (player.body.blocked.down) {
        player.x += plat.deltaX;
      }
    });

    this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);
    this.physics.add.overlap(this.player, this.crystals, this.collectCrystal, null, this);
    this.physics.add.overlap(this.player, this.keysGroup, this.collectKey, null, this);
    this.physics.add.overlap(this.player, this.hearts, this.collectHeart, null, this);
    this.physics.add.overlap(this.player, this.stars, this.collectStar, null, this);
    this.physics.add.overlap(this.player, this.spikes, this.hitHazard, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.handleEnemyCollision, null, this);
    this.physics.add.overlap(this.player, this.door, this.reachDoor, null, this);

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);

    // 9. Keyboard Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT
    });

    // 10. HUD
    this.createHUD();

    // Level Intro Banner
    this.showFloatingBanner(`LEVEL ${lvl.id}: ${lvl.name}`, lvl.subtitle);
  }

  createBackground(lvl) {
    const theme = lvl.theme;
    const sky = this.add.graphics().setScrollFactor(0);
    sky.fillGradientStyle(theme.skyTop, theme.skyTop, theme.skyBottom, theme.skyBottom, 1);
    sky.fillRect(0, 0, 800, 450);

    // Stars for dark themes
    if (theme.bgType === 'castle' || theme.bgType === 'tower') {
      for (let i = 0; i < 40; i++) {
        const sx = Phaser.Math.Between(10, 790);
        const sy = Phaser.Math.Between(10, 230);
        this.add.rectangle(sx, sy, 2, 2, 0xffffff, Phaser.Math.FloatBetween(0.3, 0.9)).setScrollFactor(0.1);
      }
    } else {
      // Fluffy clouds for forest & garden
      for (let i = 0; i < 8; i++) {
        const cx = i * 240 + 80;
        const cy = Phaser.Math.Between(45, 130);
        const cloud = this.add.graphics().setScrollFactor(0.25);
        cloud.fillStyle(0xffffff, 0.85);
        cloud.fillRect(cx, cy, 56, 16);
        cloud.fillRect(cx + 12, cy - 10, 32, 12);
      }
    }

    // Parallax Hills / Castle Silhouettes
    const hills = this.add.graphics().setScrollFactor(0.4);
    hills.fillStyle(theme.farHillColor, 0.7);
    for (let x = 0; x < lvl.worldWidth; x += 260) {
      if (theme.bgType === 'castle' || theme.bgType === 'tower') {
        hills.fillRect(x + 20, 210, 70, 240);
        hills.fillTriangle(x + 15, 210, x + 55, 155, x + 95, 210);
        hills.fillStyle(theme.accentColor, 0.6);
        hills.fillRect(x + 48, 240, 12, 18);
        hills.fillStyle(theme.farHillColor, 0.7);
      } else {
        hills.fillCircle(x + 110, 420, 130);
      }
    }

    const nearDecor = this.add.graphics().setScrollFactor(0.65);
    nearDecor.fillStyle(theme.hillColor, 0.85);
    for (let x = 60; x < lvl.worldWidth; x += 220) {
      if (theme.bgType === 'forest') {
        nearDecor.fillStyle(0x4e342e, 1);
        nearDecor.fillRect(x, 330, 16, 90);
        nearDecor.fillStyle(0x1b5e20, 1);
        nearDecor.fillCircle(x + 8, 315, 36);
      } else if (theme.bgType === 'garden') {
        nearDecor.fillStyle(0x2e7d32, 1);
        nearDecor.fillRect(x, 360, 48, 60);
        nearDecor.fillStyle(0xff80ab, 1);
        nearDecor.fillRect(x + 8, 370, 8, 8);
        nearDecor.fillRect(x + 28, 378, 8, 8);
      }
    }
  }

  createHUD() {
    this.add.rectangle(400, 20, 800, 40, 0x120724, 0.82).setScrollFactor(0).setDepth(20);

    this.hudLevelText = this.add
      .text(14, 13, `LV${this.levelData.id}: ${this.levelData.name}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#ffd700'
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.hudScoreText = this.add
      .text(290, 13, `SCORE: ${this.score}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#ffffff'
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.hudCrystalText = this.add
      .text(440, 13, `💎 ${this.crystalsCollected}/${this.totalCrystals}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#80ffdb'
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.hudLivesText = this.add
      .text(540, 13, `♥ x${this.lives}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#ff4da6'
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.hudKeyText = this.add
      .text(630, 13, this.levelData.requiresKey ? '🔑 NO' : '', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#ffd700'
      })
      .setScrollFactor(0)
      .setDepth(21);

    // Menu button in HUD
    const menuBtn = this.add
      .rectangle(754, 20, 74, 26, 0x7b1fa2)
      .setStrokeStyle(2, 0xffd700)
      .setScrollFactor(0)
      .setDepth(21)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(754, 20, 'MENU', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: '#ffffff'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(22);

    menuBtn.on('pointerdown', () => {
      window.SoundFX.playClick();
      this.scene.start('MenuScene');
    });
  }

  updateHUD() {
    this.hudScoreText.setText(`SCORE: ${this.score}`);
    this.hudCrystalText.setText(`💎 ${this.crystalsCollected}/${this.totalCrystals}`);
    this.hudLivesText.setText(`♥ x${this.lives}`);
    if (this.levelData.requiresKey) {
      this.hudKeyText.setText(this.hasKey ? '🔑 OK' : '🔑 NO');
    }
  }

  showFloatingBanner(title, subtitle) {
    const box = this.add.rectangle(400, 150, 460, 74, 0x1a0933, 0.9).setStrokeStyle(3, 0xffd700).setScrollFactor(0).setDepth(30);
    const t1 = this.add
      .text(400, 138, title, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffd700'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(31);
    const t2 = this.add
      .text(400, 164, subtitle, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: '#ff99cc'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(31);

    this.time.delayedCall(2000, () => {
      this.tweens.add({
        targets: [box, t1, t2],
        alpha: 0,
        duration: 400,
        onComplete: () => {
          box.destroy();
          t1.destroy();
          t2.destroy();
        }
      });
    });
  }

  showPopupText(x, y, text, color = '#ffd700') {
    const popup = this.add
      .text(x, y, text, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color,
        stroke: '#000000',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.tweens.add({
      targets: popup,
      y: y - 34,
      alpha: 0,
      duration: 800,
      onComplete: () => popup.destroy()
    });
  }

  spawnSparkles(x, y, tint = 0xffd700) {
    for (let i = 0; i < 8; i++) {
      const p = this.add.image(x, y, 'particle_sparkle').setTint(tint).setDepth(12);
      const angle = (Math.PI * 2 * i) / 8;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * 26,
        y: y + Math.sin(angle) * 26,
        alpha: 0,
        duration: 380,
        onComplete: () => p.destroy()
      });
    }
  }

  update(time, delta) {
    if (this.isTransitioning) return;

    // Update moving platforms delta
    this.movingPlatforms.children.iterate((plat) => {
      if (!plat) return;
      plat.deltaX = plat.x - plat.prevX;
      plat.deltaY = plat.y - plat.prevY;
      plat.prevX = plat.x;
      plat.prevY = plat.y;
    });

    // Update enemies patrol
    this.enemies.children.iterate((enemy) => {
      if (!enemy || !enemy.active) return;
      if (enemy.x <= enemy.minX) {
        enemy.dir = 1;
        enemy.setVelocityX(enemy.patrolSpeed);
        enemy.setFlipX(false);
      } else if (enemy.x >= enemy.maxX) {
        enemy.dir = -1;
        enemy.setVelocityX(-enemy.patrolSpeed);
        enemy.setFlipX(true);
      }
    });

    // Player movement
    const touch = window.TouchInput || { left: false, right: false, jump: false };
    const moveLeft = this.cursors.left.isDown || this.keys.left.isDown || touch.left;
    const moveRight = this.cursors.right.isDown || this.keys.right.isDown || touch.right;
    const jumpPressed =
      this.cursors.up.isDown || this.keys.up.isDown || this.keys.jump.isDown || touch.jump;

    const isSprinting = this.keys.shift.isDown || time < this.starBoostUntil;
    const speed = isSprinting ? 265 : 210;

    if (moveLeft && !moveRight) {
      this.player.setVelocityX(-speed);
      this.player.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      this.player.setVelocityX(speed);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    // Coyote time for responsive jumping
    const onGround = this.player.body.blocked.down;
    if (onGround) {
      this.coyoteTimer = 100;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }

    if (jumpPressed && this.coyoteTimer > 0) {
      this.player.setVelocityY(-455);
      this.coyoteTimer = 0;
      window.SoundFX.playJump();
    }

    // Player animations
    if (time < this.invulnerableUntil && Math.floor(time / 80) % 2 === 0) {
      this.player.setAlpha(0.45);
    } else {
      this.player.setAlpha(1);
    }

    if (time < this.invulnerableUntil && !onGround && this.player.body.velocity.y < 0) {
      this.player.setTexture('aurora_hurt');
    } else if (!onGround) {
      this.player.setTexture('aurora_jump');
    } else if (Math.abs(this.player.body.velocity.x) > 10) {
      this.player.play(isSprinting ? 'aurora_run_anim' : 'aurora_walk_anim', true);
    } else {
      this.player.play('aurora_idle_anim', true);
    }

    // Star aura sparkles
    if (time < this.starBoostUntil && Math.random() < 0.25) {
      this.spawnSparkles(this.player.x, this.player.y, 0xffea00);
    }

    // Pit fall check
    if (this.player.y > 468) {
      this.handlePitFall();
    }
  }

  collectCoin(player, coin) {
    coin.destroy();
    this.score += 100;
    window.SoundFX.playCoin();
    this.spawnSparkles(coin.x, coin.y, 0xffd700);
    this.showPopupText(coin.x, coin.y - 10, '+100', '#ffd700');
    this.updateHUD();
  }

  collectCrystal(player, crystal) {
    crystal.destroy();
    this.score += 300;
    this.crystalsCollected++;
    window.SoundFX.playCrystal();
    this.spawnSparkles(crystal.x, crystal.y, 0x00e5ff);
    this.showPopupText(crystal.x, crystal.y - 12, '+300 CRYSTAL!', '#80ffdb');
    this.updateHUD();
  }

  collectKey(player, key) {
    key.destroy();
    this.hasKey = true;
    this.score += 250;
    window.SoundFX.playKey();
    window.SoundFX.playUnlock();
    this.door.setTexture('door_open');
    this.spawnSparkles(key.x, key.y, 0xffd700);
    this.showPopupText(key.x, key.y - 14, 'KEY FOUND!', '#ffd700');
    this.updateHUD();
  }

  collectHeart(player, heart) {
    heart.destroy();
    this.lives = Math.min(5, this.lives + 1);
    this.score += 100;
    window.SoundFX.playHeart();
    this.spawnSparkles(heart.x, heart.y, 0xff4da6);
    this.showPopupText(heart.x, heart.y - 12, '+1 LIFE!', '#ff80ab');
    this.updateHUD();
  }

  collectStar(player, star) {
    star.destroy();
    this.score += 500;
    this.starBoostUntil = this.time.now + 4500;
    window.SoundFX.playStar();
    this.spawnSparkles(star.x, star.y, 0xffea00);
    this.showPopupText(star.x, star.y - 12, '+500 STAR!', '#ffea00');
    this.updateHUD();
  }

  handleEnemyCollision(player, enemy) {
    if (this.isTransitioning) return;

    // Stomp from above
    if (player.body.velocity.y > 0 && player.body.bottom <= enemy.body.top + 16) {
      enemy.destroy();
      player.setVelocityY(-320);
      this.score += 200;
      window.SoundFX.playStomp();
      this.spawnSparkles(enemy.x, enemy.y, 0xff80ab);
      this.showPopupText(enemy.x, enemy.y - 12, '+200', '#ff80ab');
      this.updateHUD();
      return;
    }

    this.damagePlayer(enemy.x);
  }

  hitHazard(player, spike) {
    this.damagePlayer(spike.x);
  }

  damagePlayer(sourceX) {
    if (this.isTransitioning || this.time.now < this.invulnerableUntil) return;

    this.lives--;
    this.invulnerableUntil = this.time.now + 1300;
    window.SoundFX.playHurt();
    this.cameras.main.shake(180, 0.01);
    this.updateHUD();

    if (this.lives <= 0) {
      this.triggerGameOver();
      return;
    }

    const knockDir = this.player.x < sourceX ? -180 : 180;
    this.player.setVelocity(knockDir, -260);
    this.showPopupText(this.player.x, this.player.y - 18, '-1 LIFE', '#ff5252');
  }

  handlePitFall() {
    if (this.isTransitioning) return;
    this.lives--;
    window.SoundFX.playHurt();
    this.updateHUD();

    if (this.lives <= 0) {
      this.triggerGameOver();
      return;
    }

    this.invulnerableUntil = this.time.now + 1400;
    this.player.setPosition(this.lastSafePos.x, this.lastSafePos.y - 16);
    this.player.setVelocity(0, 0);
    this.showPopupText(this.player.x, this.player.y - 20, '-1 LIFE', '#ff5252');
  }

  reachDoor() {
    if (this.isTransitioning) return;

    if (this.levelData.requiresKey && !this.hasKey) {
      if (this.time.now - this.lastDoorHintAt > 1500) {
        this.lastDoorHintAt = this.time.now;
        this.showPopupText(this.door.x, this.door.y - 40, 'BUTUH GOLDEN KEY!', '#ff5252');
      }
      return;
    }

    this.isTransitioning = true;
    this.player.setVelocity(0, 0);
    this.score += 500; // Level clear bonus

    const isFinalLevel = this.levelIndex >= window.LEVELS.length - 1;
    const nextUnlocked = Math.min(window.LEVELS.length, this.levelData.id + 1);
    window.GameProgress.save(nextUnlocked, this.score);

    if (isFinalLevel) {
      window.SoundFX.playWin();
      this.scene.start('ResultScene', {
        type: 'win',
        levelIndex: this.levelIndex,
        score: this.score,
        lives: this.lives,
        crystals: this.crystalsCollected,
        totalCrystals: this.totalCrystals
      });
    } else {
      window.SoundFX.playLevelComplete();
      this.scene.start('ResultScene', {
        type: 'level_complete',
        levelIndex: this.levelIndex,
        score: this.score,
        lives: this.lives,
        crystals: this.crystalsCollected,
        totalCrystals: this.totalCrystals
      });
    }
  }

  triggerGameOver() {
    this.isTransitioning = true;
    this.player.setVelocity(0, 0);
    window.GameProgress.save(this.levelData.id, this.score);
    window.SoundFX.playGameOver();
    this.scene.start('ResultScene', {
      type: 'gameover',
      levelIndex: this.levelIndex,
      score: this.score,
      lives: 0,
      crystals: this.crystalsCollected,
      totalCrystals: this.totalCrystals
    });
  }
}
