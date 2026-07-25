/**
 * MenuScene.js - Main Menu Screen
 * 
 * Displays the game title, play button, and settings button.
 * Animated background with floating clouds.
 */

import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }
    
    /**
     * Create - Initialize the menu scene
     */
    create() {
        // Get screen dimensions
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Create animated background
        this.createBackground();
        
        // Create floating decorative clouds
        this.createFloatingClouds();
        
        // Create title
        this.createTitle(width, height);
        
        // Create buttons
        this.createButtons(width, height);
        
        // Create instructions text
        this.createInstructions(width, height);
        
        // Add touch/click to start (skip menu on mobile)
        this.input.on('pointerdown', () => {
            // Optional: skip directly to game on mobile
        });
    }
    
    /**
     * Create animated gradient background
     */
    createBackground() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Sky gradient background
        const bg = this.add.graphics();
        
        // Create gradient effect with multiple rectangles
        const gradientSteps = 20;
        for (let i = 0; i < gradientSteps; i++) {
            const t = i / gradientSteps;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.HexStringToColor('#87CEEB'),
                Phaser.Display.Color.HexStringToColor('#E0F6FF'),
                gradientSteps,
                i
            );
            const hexColor = Phaser.Display.Color.GetColor(color.r, color.g, color.b);
            
            bg.fillStyle(hexColor, 1);
            bg.fillRect(0, (height / gradientSteps) * i, width, height / gradientSteps + 1);
        }
        
        // Animated sun
        this.createSun(width, height);
        
        // Ground
        this.createGround();
    }
    
    /**
     * Create animated sun
     */
    createSun(width, height) {
        const sunX = width - 80;
        const sunY = 100;
        
        // Sun glow
        const sunGlow = this.add.circle(sunX, sunY, 60, 0xFFD700, 0.3);
        
        // Animate glow
        this.tweens.add({
            targets: sunGlow,
            scale: 1.2,
            alpha: 0.1,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Sun core
        const sunCore = this.add.circle(sunX, sunY, 40, 0xFFDD44);
        
        // Sun rays
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const rayX = sunX + Math.cos(angle) * 55;
            const rayY = sunY + Math.sin(angle) * 55;
            
            const ray = this.add.ellipse(rayX, rayY, 8, 20, 0xFFDD44, 0.7);
            ray.setAngle(Phaser.Math.RadToDeg(angle) + 90);
        }
    }
    
    /**
     * Create ground/grass
     */
    createGround() {
        const width = this.scale.width;
        const height = this.scale.height;
        const groundY = height * 0.85;
        
        // Grass layer
        const grass = this.add.rectangle(width / 2, groundY + 25, width, 50, 0x228B22);
        
        // Grass top (darker stripe)
        const grassTop = this.add.rectangle(width / 2, groundY, width, 10, 0x32CD32);
        
        // Decorative grass blades
        for (let i = 0; i < width; i += 15) {
            const bladeHeight = Phaser.Math.Between(10, 25);
            const blade = this.add.triangle(
                i + Phaser.Math.Between(0, 10),
                groundY,
                3, 0,
                0, bladeHeight,
                6, bladeHeight,
                0x32CD32
            );
            
            // Gentle sway animation
            this.tweens.add({
                targets: blade,
                angle: { from: -5, to: 5 },
                duration: Phaser.Math.Between(1000, 2000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }
    
    /**
     * Create floating decorative clouds
     */
    createFloatingClouds() {
        const width = this.scale.width;
        
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(50, width - 50);
            const y = Phaser.Math.Between(150, 400);
            const size = Phaser.Math.FloatBetween(0.5, 1.2);
            
            // Create cloud shape
            const cloud = this.add.graphics();
            cloud.fillStyle(0xFFFFFF, 0.8);
            cloud.fillEllipse(0, 0, 80 * size, 40 * size);
            cloud.fillCircle(-25 * size, -5 * size, 20 * size);
            cloud.fillCircle(25 * size, -5 * size, 20 * size);
            cloud.fillCircle(0, -20 * size, 15 * size);
            cloud.setPosition(x, y);
            
            // Float animation
            this.tweens.add({
                targets: cloud,
                x: x + Phaser.Math.Between(-50, 50),
                y: y + Phaser.Math.Between(-20, 20),
                angle: Phaser.Math.Between(-5, 5),
                duration: Phaser.Math.Between(3000, 6000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }
    
    /**
     * Create game title with animation
     */
    createTitle(width, height) {
        // Shadow
        const titleShadow = this.add.text(width / 2 + 3, 80 + 3, '☁️ Nimbus ☁️', {
            fontSize: '48px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#333333'
        });
        titleShadow.setOrigin(0.5);
        
        // Main title
        const title = this.add.text(width / 2, 80, '☁️ Nimbus ☁️', {
            fontSize: '48px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF',
            stroke: '#4A90D9',
            strokeThickness: 6
        });
        title.setOrigin(0.5);
        
        // Subtitle
        const subtitle = this.add.text(width / 2, 135, 'The Rainmaker', {
            fontSize: '24px',
            fontFamily: 'Georgia, serif',
            fontStyle: 'italic',
            color: '#4A90D9'
        });
        subtitle.setOrigin(0.5);
        
        // Title bounce animation
        this.tweens.add({
            targets: [title, titleShadow],
            y: '+=5',
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Subtitle fade animation
        this.tweens.add({
            targets: subtitle,
            alpha: 0.7,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Create menu buttons
     */
    createButtons(width, height) {
        const buttonY = height * 0.55;
        const buttonSpacing = 70;
        
        // Play button
        this.createButton(width / 2, buttonY, '▶  PLAY', () => {
            this.cameras.main.fade(500, 135, 206, 235);
            this.time.delayedCall(500, () => {
                this.scene.start('PlayScene', { level: 1 });
            });
        }, 0x32CD32);
        
        // Settings button (placeholder)
        this.createButton(width / 2, buttonY + buttonSpacing, '⚙  SETTINGS', () => {
            this.showSettingsPopup();
        }, 0x808080);
    }
    
    /**
     * Create a styled button
     */
    createButton(x, y, text, callback, color = 0x4A90D9) {
        const buttonWidth = 200;
        const buttonHeight = 50;
        
        // Button container
        const container = this.add.container(x, y);
        
        // Button background
        const bg = this.add.rectangle(0, 0, buttonWidth, buttonHeight, color);
        bg.setInteractive({ useHandCursor: true });
        
        // Button border
        const border = this.add.rectangle(0, 0, buttonWidth, buttonHeight);
        border.setStrokeStyle(3, 0xFFFFFF, 0.5);
        
        // Button text
        const label = this.add.text(0, 0, text, {
            fontSize: '22px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        label.setOrigin(0.5);
        
        container.add([bg, border, label]);
        
        // Hover effects
        bg.on('pointerover', () => {
            this.tweens.add({
                targets: container,
                scale: 1.1,
                duration: 100
            });
            bg.setFillStyle(Phaser.Display.Color.IntegerToColor(color).lighten(20).color);
        });
        
        bg.on('pointerout', () => {
            this.tweens.add({
                targets: container,
                scale: 1,
                duration: 100
            });
            bg.setFillStyle(color);
        });
        
        // Click effect
        bg.on('pointerdown', () => {
            this.tweens.add({
                targets: container,
                scale: 0.95,
                duration: 50,
                yoyo: true
            });
            callback();
        });
        
        return container;
    }
    
    /**
     * Create instructions text
     */
    createInstructions(width, height) {
        const instructionY = height * 0.78;
        
        // Instructions container
        const instructions = this.add.text(width / 2, instructionY, [
            '💧 Drag or Arrow Keys to move',
            '👆 Tap to drop raindrops',
            '🌱 Water all plants to win!'
        ].join('\n'), {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#666666',
            align: 'center',
            lineSpacing: 8
        });
        instructions.setOrigin(0.5);
    }
    
    /**
     * Show a simple settings popup
     */
    showSettingsPopup() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Darken background
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
        overlay.setInteractive();
        
        // Popup container
        const popup = this.add.container(width / 2, height / 2);
        
        // Popup background
        const bg = this.add.rectangle(0, 0, 280, 200, 0xFFFFFF);
        bg.setStrokeStyle(3, 0x4A90D9);
        
        // Title
        const title = this.add.text(0, -70, 'Settings', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#333333'
        });
        title.setOrigin(0.5);
        
        // Sound toggle (placeholder)
        const soundLabel = this.add.text(0, -20, '🔊 Sound: ON', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            color: '#333333'
        });
        soundLabel.setOrigin(0.5);
        
        // Music toggle (placeholder)
        const musicLabel = this.add.text(0, 20, '🎵 Music: ON', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            color: '#333333'
        });
        musicLabel.setOrigin(0.5);
        
        // Close button
        const closeBtn = this.add.text(0, 65, 'Close', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#4A90D9'
        });
        closeBtn.setOrigin(0.5);
        closeBtn.setInteractive({ useHandCursor: true });
        
        closeBtn.on('pointerover', () => closeBtn.setColor('#87CEEB'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#4A90D9'));
        closeBtn.on('pointerdown', () => {
            this.tweens.add({
                targets: popup,
                scale: 0,
                alpha: 0,
                duration: 200,
                onComplete: () => {
                    overlay.destroy();
                    popup.destroy();
                }
            });
        });
        
        popup.add([bg, title, soundLabel, musicLabel, closeBtn]);
        popup.setScale(0);
        
        // Animate in
        this.tweens.add({
            targets: popup,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });
    }
    
    /**
     * Update loop
     */
    update(time, delta) {
        // Menu animations handled in create()
    }
}
