/**
 * LevelCompleteScene.js - Level Complete Screen
 * 
 * Displays when all plants are watered. Shows star rating
 * based on remaining water and options to continue.
 */

import Phaser from 'phaser';

export default class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelCompleteScene' });
    }
    
    /**
     * Initialize with level data
     * @param {object} data - Scene data
     */
    init(data) {
        this.level = data.level || 1;
        this.stars = data.stars || 1;
        this.waterRemaining = data.waterRemaining || 0;
    }
    
    /**
     * Create the level complete screen
     */
    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Bright overlay
        const overlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x87CEEB
        );
        overlay.setAlpha(0.1);
        
        // Create celebration effects
        this.createCelebration(width, height);
        
        // Create title
        this.createTitle(width, height);
        
        // Create star rating
        this.createStarRating(width, height);
        
        // Create stats
        this.createStats(width, height);
        
        // Create buttons
        this.createButtons(width, height);
        
        // Play success sound (placeholder)
        this.playSuccessSound();
        
        // Fade in
        this.cameras.main.fadeIn(500);
    }
    
    /**
     * Create celebration particles
     */
    createCelebration(width, height) {
        // Create sparkle particles
        const colors = [0xFFD700, 0xFF69B4, 0x87CEEB, 0x32CD32, 0xFFA500];
        
        for (let i = 0; i < 50; i++) {
            const particle = this.add.star(
                Phaser.Math.Between(0, width),
                -20,
                5,
                3,
                Phaser.Math.Between(5, 10),
                Phaser.Math.Rnd.pick(colors),
                1
            );
            
            // Staggered start
            this.time.delayedCall(i * 50, () => {
                // Fall and fade animation
                this.tweens.add({
                    targets: particle,
                    y: height + 50,
                    x: particle.x + Phaser.Math.Between(-100, 100),
                    angle: Phaser.Math.Between(-360, 360),
                    alpha: 0,
                    duration: Phaser.Math.Between(3000, 5000),
                    ease: 'Quad.easeIn',
                    onComplete: () => particle.destroy()
                });
            });
        }
        
        // Happy clouds
        for (let i = 0; i < 5; i++) {
            const cloud = this.add.graphics();
            cloud.fillStyle(0xFFFFFF, 0.7);
            cloud.fillEllipse(0, 0, 80, 40);
            cloud.fillCircle(-25, 0, 20);
            cloud.fillCircle(25, 0, 20);
            
            cloud.setPosition(
                Phaser.Math.Between(50, width - 50),
                Phaser.Math.Between(50, 200)
            );
            
            // Float animation
            this.tweens.add({
                targets: cloud,
                y: cloud.y + 20,
                angle: Phaser.Math.Between(-10, 10),
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }
    
    /**
     * Create level complete title
     */
    createTitle(width, height) {
        // Shadow
        const shadow = this.add.text(width / 2 + 3, height * 0.12 + 3, '🎉 Level Complete! 🎉', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#333333'
        });
        shadow.setOrigin(0.5);
        
        // Main title
        const title = this.add.text(width / 2, height * 0.12, '🎉 Level Complete! 🎉', {
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#32CD32',
            stroke: '#FFFFFF',
            strokeThickness: 4
        });
        title.setOrigin(0.5);
        
        // Bounce animation
        this.tweens.add({
            targets: [title, shadow],
            scale: 1.1,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Create animated star rating display
     */
    createStarRating(width, height) {
        const starY = height * 0.32;
        const starSpacing = 70;
        const starSize = 50;
        
        // Create stars
        this.starsDisplay = [];
        
        for (let i = 0; i < 3; i++) {
            const starX = width / 2 + (i - 1) * starSpacing;
            
            // Star container
            const container = this.add.container(starX, starY);
            
            // Star shape (using polygon)
            const star = this.add.polygon(0, 0, this.getStarPoints(0, 0, 5, starSize, starSize / 2), 0xCCCCCC);
            star.setName('starShape');
            
            // Star outline
            const outline = this.add.polygon(0, 0, this.getStarPoints(0, 0, 5, starSize, starSize / 2));
            outline.setStrokeStyle(2, 0xFFFFFF);
            
            container.add([star, outline]);
            this.starsDisplay.push(container);
            
            // Animate star lighting up
            this.time.delayedCall(800 + i * 300, () => {
                if (i < this.stars) {
                    this.lightUpStar(container);
                }
            });
        }
    }
    
    /**
     * Get star polygon points
     */
    getStarPoints(cx, cy, spikes, outerRadius, innerRadius) {
        const points = [];
        const step = Math.PI / spikes;
        
        for (let i = 0; i < 2 * spikes; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = i * step - Math.PI / 2;
            points.push({
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius
            });
        }
        
        return points;
    }
    
    /**
     * Light up a star with animation
     */
    lightUpStar(container) {
        const starShape = container.getByName('starShape');
        
        // Color transition
        starShape.setFillStyle(0xFFD700);
        
        // Scale bounce
        this.tweens.add({
            targets: container,
            scale: 1.5,
            duration: 200,
            yoyo: true,
            ease: 'Back.easeOut'
        });
        
        // Glow effect
        const glow = this.add.circle(container.x, container.y, 40, 0xFFD700, 0.3);
        this.tweens.add({
            targets: glow,
            scale: 2,
            alpha: 0,
            duration: 500,
            onComplete: () => glow.destroy()
        });
        
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    /**
     * Create stats display
     */
    createStats(width, height) {
        const statsY = height * 0.5;
        
        // Stats container
        const container = this.add.container(width / 2, statsY);
        
        // Level completed
        const levelText = this.add.text(0, -25, `Level ${this.level} Cleared!`, {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF',
            stroke: '#333333',
            strokeThickness: 2
        });
        levelText.setOrigin(0.5);
        
        // Water remaining
        const waterText = this.add.text(0, 15, `Water Remaining: ${Math.round(this.waterRemaining)}%`, {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#4A90D9'
        });
        waterText.setOrigin(0.5);
        
        // Rating text
        let ratingText = '';
        if (this.stars === 3) ratingText = '🌟 Perfect! 🌟';
        else if (this.stars === 2) ratingText = '⭐ Great! ⭐';
        else ratingText = '👍 Good! 👍';
        
        const ratingLabel = this.add.text(0, 50, ratingText, {
            fontSize: '22px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFD700'
        });
        ratingLabel.setOrigin(0.5);
        
        container.add([levelText, waterText, ratingLabel]);
        
        // Fade in
        container.setAlpha(0);
        this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 500,
            delay: 1200
        });
    }
    
    /**
     * Create menu buttons
     */
    createButtons(width, height) {
        const buttonY = height * 0.75;
        
        // Next Level button
        this.createButton(
            width / 2,
            buttonY,
            '▶ Next Level',
            () => {
                const nextLevel = this.level + 1;
                const maxLevel = 5;
                
                this.cameras.main.fade(500, 135, 206, 235);
                this.time.delayedCall(500, () => {
                    if (nextLevel <= maxLevel) {
                        this.scene.start('PlayScene', { level: nextLevel });
                    } else {
                        // All levels complete - go back to menu
                        this.scene.start('MenuScene');
                    }
                });
            },
            0x32CD32
        );
        
        // Restart button
        this.createButton(
            width / 2 - 110,
            buttonY + 70,
            '🔄 Replay',
            () => {
                this.cameras.main.fade(500, 135, 206, 235);
                this.time.delayedCall(500, () => {
                    this.scene.start('PlayScene', { level: this.level });
                });
            },
            0xFFA500
        );
        
        // Main Menu button
        this.createButton(
            width / 2 + 110,
            buttonY + 70,
            '🏠 Menu',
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
        
        const bg = this.add.rectangle(0, 0, 180, 45, color);
        bg.setInteractive({ useHandCursor: true });
        
        const label = this.add.text(0, 0, text, {
            fontSize: '18px',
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
        
        // Fade in
        container.setAlpha(0);
        this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 300,
            delay: 1500
        });
        
        return container;
    }
    
    /**
     * Play success sound effect (placeholder)
     */
    playSuccessSound() {
        // In a full implementation, this would play an audio file
        // For now, just vibrate on mobile
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
    }
    
    /**
     * Update loop
     */
    update() {
        // Animations handled in create()
    }
}
