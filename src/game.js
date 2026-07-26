import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import PlayScene from './scenes/PlayScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import LevelCompleteScene from './scenes/LevelCompleteScene.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#87CEEB',
    physics: { default: 'arcade', arcade: { gravity: { y: 300 }, debug: false } },
    scene: [BootScene, MenuScene, PlayScene, GameOverScene, LevelCompleteScene],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 480, height: 800 },
    render: { antialias: true }
};

const game = new Phaser.Game(config);
game.events.on('ready', () => {
    const ls = document.getElementById('loading-screen');
    if (ls) { ls.classList.add('hidden'); setTimeout(() => ls.remove(), 500); }
});
window.addEventListener('resize', () => game.scale.refresh());
export default game;
