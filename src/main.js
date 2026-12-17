// Main Phaser 3 Bootstrap & Mobile Touch Input Bridge
(function () {
  window.TouchInput = {
    left: false,
    right: false,
    jump: false
  };

  const controlsEl = document.getElementById('mobile-controls');
  window.setMobileControlsVisible = function (visible) {
    if (!controlsEl) return;
    if (visible) {
      controlsEl.classList.remove('hidden');
    } else {
      controlsEl.classList.add('hidden');
      window.TouchInput.left = false;
      window.TouchInput.right = false;
      window.TouchInput.jump = false;
    }
  };

  function bindTouchButton(id, prop) {
    const btn = document.getElementById(id);
    if (!btn) return;

    const press = (e) => {
      e.preventDefault();
      window.SoundFX.ensureContext();
      window.TouchInput[prop] = true;
      btn.classList.add('active');
    };

    const release = (e) => {
      e.preventDefault();
      window.TouchInput[prop] = false;
      btn.classList.remove('active');
    };

    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
  }

  bindTouchButton('btn-left', 'left');
  bindTouchButton('btn-right', 'right');
  bindTouchButton('btn-jump', 'jump');

  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 450,
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 920 },
        debug: false
      }
    },
    scene: [
      BootScene,
      MenuScene,
      LevelSelectScene,
      HowToPlayScene,
      SettingsScene,
      GameScene,
      ResultScene
    ]
  };

  window.MagicCastleGame = new Phaser.Game(config);
})();
