/**
 * Nimbus: The Rainmaker - Game Configuration
 * 
 * This file contains the Phaser 3 game configuration with responsive
 * scaling settings optimized for both desktop and mobile play.
 */

import Phaser from 'phaser';

// Import all game scenes
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import PlayScene from './scenes/PlayScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import LevelCompleteScene from './scenes/LevelCompleteScene.js';

// Game configuration object
const config = {
    // Phaser game type - using AUTO for automatic WebGL/Canvas selection
    type: Phaser.AUTO,
    
    // Parent DOM element for the canvas
    parent: 'game-container',
    
    // Set to true to enable physics debugging (development only)
    debug: false,
    
    // Background color (sky blue)
    backgroundColor: '#87CEEB',
    
    // Physics configuration using Arcade physics (lightweight, great for 2D games)
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 }, // Gravity pulls raindrops down
            debug: false
        }
    },
    
    // Scene configuration
    scene: [
        BootScene,
        MenuScene,
        PlayScene,
        GameOverScene,
        LevelCompleteScene
    ],
    
    // Scale manager configuration for responsive design
    scale: {
        // Use FIT mode to scale the game while maintaining aspect ratio
        mode: Phaser.Scale.FIT,
        
        // Center the game canvas both horizontally and vertically
        autoCenter: Phaser.Scale.CENTER_BOTH,
        
        // Set width and height (will be overridden by device resolution)
        width: 480,
        height: 800,
        
        // Scale settings
        scale: 1,
        
        // Zoom level (1 = 100%)
        zoom: 1
    },
    
    // Audio configuration (can be extended later)
    audio: {
        disableWebAudio: false
    },
    
    // Render configuration
    render: {
        // Anti-aliasing for crisp graphics
        antialias: true,
        // Pixel art rendering (set to true if using pixel art)
        pixelArt: false,
        // Enable hardware acceleration
        hardwareAccelerated: true
    }
};

// Create and export the Phaser game instance
const game = new Phaser.Game(config);

// Hide loading screen once game is ready
game.events.on('ready', () => {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.add('hidden');
        setTimeout(() => loadingScreen.remove(), 500);
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    game.scale.refresh();
});

// Export game instance for external access
export default game;
