/**
 * GameOverScene.js - Game Over Screen
 * 
 * Displays when the player runs out of water before
 * watering all plants. Shows "Out of Water!" message
 * and options to retry or return to menu.
 */

import Phaser from 'phaser';

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }
    
    /**
     * Initialize with game data
     * @param {object} data - Scene data
     */
    init(data) {
        this.level = data.level || 1;
        this.wateredCount = data.wateredCount || 0;
        this.totalPlants = data.totalPlants || 1;
    }
    
    /**
     * Create the game over screen
     */
    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Dark overlay
        const overlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000033
        );
        overlay.setAlpha(0.9);
        
        // Create sad raindrops animation
        this.createSadRaindrops();
        
        // Game Over title
        this.createTitle(width, height);
        
        // Stats display
        this.createStats(width, height);
        
        // Buttons
        this.createButtons(width, height);
        
        // Fade in
        this.cameras.main.fadeIn(500);
    }
    
    /**
     * Create falling sad raindrops animation
     */
    createSadRaindrops() {
        // Create several sad droplets falling
        for (let i = 0; i < 15; i++) {
            const drop = this.add.circle(
                Phaser.Math.Between(50, this.scale.width - 50),
                -20,
                Phaser.Math.Between(4, 8),
                0x4A90D9,
                0.6
            );
            
            // Falling animation
            this.time.delayedCall(i * 200, () => {
                this.tweens.add({
                    targets: drop,
                    y: this.scale.height + 50,
                    duration: Phaser.Math.Between(2000, 4000),
                    ease: 'Quad.easeIn',
                    repeat: -1
                });
            });
        }
    }
    
    /**
     * Create game over title
     */
    createTitle(width, height) {
        // Shadow
        const shadow = this.add.text(width / 2 + 3, height * 0.25 + 3, '💧 Out of Water! 💧', {
            fontSize: '36px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#333333'
        });
        shadow.setOrigin(0.5);
        
        // Main title
        const title = this.add.text(width / 2, height * 0.25, '💧 Out of Water! 💧', {
            fontSize: '36px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FF6B6B',
            stroke: '#FFFFFF',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        
        // Sad face animation
        this.tweens.add({
            targets: title,
            scale: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Create stats display
     */
    createStats(width, height) {
        const statsY = height * 0.4;
        
        // Stats container
        const statsContainer = this.add.container(width / 2, statsY);
        
        // Level reached
        const levelText = this.add.text(0, -20, `Level Reached: ${this.level}`, {
            fontSize: '22px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFFFFF'
        });
        levelText.setOrigin(0.5);
        
        // Plants watered
        const plantsText = this.add.text(0, 20, `Plants Watered: ${this.wateredCount}/${this.totalPlants}`, {
            fontSize: '22px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFFFFF'
        });
        plantsText.setOrigin(0.5);
        
        // Encouragement text
        const encourageText = this.add.text(0, 70, 'Don\'t give up! 🌱', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'italic',
            color: '#87CEEB'
        });
        encourageText.setOrigin(0.5);
        
        statsContainer.add([levelText, plantsText, encourageText]);
        
        // Fade in animation
        statsContainer.setAlpha(0);
        this.tweens.add({
            targets: statsContainer,
            alpha: 1,
            duration: 500,
            delay: 300
        });
    }
    
    /**
     * Create menu buttons
     */
    createButtons(width, height) {
        const buttonY = height * 0.7;
        
        // Try Again button
        this.createButton(
            width / 2,
            buttonY,
            '🔄 Try Again',
            () => {
                this.cameras.main.fade(500, 135, 206, 235);
                this.time.delayedCall(500, () => {
                    this.scene.start('PlayScene', { level: this.level });
                });
            },
            0x4A90D9
        );
        
        // Main Menu button
        this.createButton(
            width / 2,
            buttonY + 70,
            '🏠 Main Menu',
            () => {
                this.cameras.main.fade(500, 135, 206, 235);
                this.time.delayedCall(500, () => {
                    this.scene.start('MenuScene');
                });
            },
            0x808080
        );
    }
    
    /**
     * Create a styled button
     */
    createButton(x, y, text, callback, color) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 200, 50, color);
        bg.setInteractive({ useHandCursor: true });
        
        const label = this.add.text(0, 0, text, {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        label.setOrigin(0.5);
        
        container.add([bg, label]);
        
        // Hover effects
        bg.on('pointerover', () => {
            this.tweens.add({
                targets: container,
                scale: 1.1,
                duration: 100
            });
        });
        
        bg.on('pointerout', () => {
            this.tweens.add({
                targets: container,
                scale: 1,
                duration: 100
            });
        });
        
        bg.on('pointerdown', () => {
            this.tweens.add({
                targets: container,
                scale: 0.95,
                duration: 50,
                yoyo: true
            });
            callback();
        });
        
        // Fade in animation
        container.setAlpha(0);
        this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 300,
            delay: 600
        });
        
        return container;
    }
    
    /**
     * Update loop
     */
    update() {
        // Animations handled in create()
    }
}
