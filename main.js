import HelloWorldScene from "./scenes/HelloWorldScene.js";
import GameOverScene from "./scenes/GameOverScene.js"; // <-- 1. Importamos la nueva escena

// Create a new Phaser config object
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 800,
      height: 600,
    },
    max: {
      width: 1600,
      height: 1200,
    },
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 200 },
      debug: false,
    },
  },
  // List of scenes to load
  // Only the first scene will be shown
  // Remember to import the scene before adding it to the list
  scene: [HelloWorldScene, GameOverScene], // <-- 2. Agregamos la nueva escena al arreglo de escenas
};

// Create a new Phaser game instance
window.game = new Phaser.Game(config);
