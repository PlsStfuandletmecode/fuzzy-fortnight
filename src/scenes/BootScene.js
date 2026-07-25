/**
 * BootScene.js - Initial Loading Scene
 * 
 * This scene handles preloading assets and initializing the game.
 * It shows a loading screen while assets are being prepared.
 */

import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    /**
     * Preload - Load any essential assets before the game starts
     */
    preload() {
        // Create loading bar
        this.createLoadingBar();
        
        // Generate placeholder textures (these are created in entity constructors,
        // but we trigger them here to show loading progress)
        this.generatePlaceholderAssets();
    }
    
    /**
     * Create a visual loading bar
     */
    createLoadingBar() {
        // Loading bar background
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // Background rectangle
        const bgBar = this.add.rectangle(width / 2, height / 2 + 50, 300, 20, 0x333333);
        bgBar.setOrigin(0.5);
        
        // Progress bar (will be updated)
        const progressBar = this.add.rectangle(width / 2 - 150, height / 2 + 50, 0, 16, 0x4A90D9);
        progressBar.setOrigin(0, 0.5);
        
        // Loading text
        const loadingText = this.add.text(width / 2, height / 2, 'Loading...', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#FFFFFF',
            stroke: '#333333',
            strokeThickness: 3
        });
        loadingText.setOrigin(0.5);
        
        // Update progress bar as assets load
        this.load.on('progress', (value) => {
            progressBar.width = 290 * value;
        });
        
        this.load.on('complete', () => {
            loadingText.setText('Ready!');
            this.time.delayedCall(500, () => {
                this.scene.start('MenuScene');
            });
        });
    }
    
    /**
     * Generate placeholder textures for all entities
     */
    generatePlaceholderAssets() {
        // We create dummy graphics to trigger texture generation
        // The actual textures are generated in each entity's constructor
        
        // Cloud placeholder
        const cloudGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        cloudGraphics.fillStyle(0xFFFFFF, 1);
        cloudGraphics.fillEllipse(50, 50, 70, 50);
        cloudGraphics.fillCircle(25, 45, 20);
        cloudGraphics.fillCircle(75, 45, 20);
        cloudGraphics.fillCircle(50, 30, 18);
        cloudGraphics.generateTexture('cloud', 100, 70);
        cloudGraphics.destroy();
        
        // Raindrop placeholder
        const raindropGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        raindropGraphics.fillStyle(0x4A90D9, 1);
        raindropGraphics.fillCircle(8, 8, 8);
        raindropGraphics.fillStyle(0x87CEEB, 1);
        raindropGraphics.fillCircle(5, 5, 3);
        raindropGraphics.generateTexture('raindrop', 16, 16);
        raindropGraphics.destroy();
        
        // Mark loading as complete
        this.load.emit('complete');
    }
    
    /**
     * Create - Called after preload completes
     */
    create() {
        // Additional setup if needed
    }
    
    /**
     * Update - Main game loop
     * @param {number} time - Current game time
     * @param {number} delta - Time since last frame
     */
    update(time, delta) {
        // Not used in boot scene
    }
}
