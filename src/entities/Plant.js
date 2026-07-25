/**
 * Plant.js - Withered and Bloomed Plants
 * 
 * Plants start in a withered state and bloom when watered by raindrops.
 * Win condition requires all plants to be watered.
 */

import Phaser from 'phaser';

// Plant state constants
export const PlantState = {
    WITHERED: 'withered',
    WATERING: 'watering',
    BLOOMED: 'bloomed'
};

export default class Plant extends Phaser.Physics.Arcade.Sprite {
    /**
     * Plant constructor
     * @param {Phaser.Scene} scene - The scene this plant belongs to
     * @param {number} x - X position
     * @param {number} y - Y position (ground level)
     */
    constructor(scene, x, y) {
        super(scene, x, y, 'witheredPlant');
        
        // Add plant to the scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Set physics properties
        this.setImmovable(true);
        this.body.setAllowGravity(false);
        this.setDepth(3);
        
        // Plant state
        this.state = PlantState.WITHERED;
        
        // Generate textures
        this.generateTextures();
        
        // Set initial texture
        this.setTexture('witheredPlant');
        
        // Animation properties
        this.wobbleTween = null;
    }
    
    /**
     * Generate both withered and bloomed plant textures
     */
    generateTextures() {
        // Generate withered plant texture (brown triangle)
        if (!this.scene.textures.exists('witheredPlant')) {
            const g1 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Pot/stem (brown)
            g1.fillStyle(0x8B4513, 1); // Saddle brown
            g1.fillRect(18, 50, 14, 15);
            
            // Withered plant - droopy triangle
            g1.fillStyle(0x9E7B5A, 1); // Muted brown-green
            g1.fillTriangle(25, 50, 10, 15, 40, 15);
            
            // Small withered leaves
            g1.fillStyle(0x7A6B5A, 1);
            g1.fillCircle(15, 20, 5);
            g1.fillCircle(35, 18, 4);
            
            // Sad face (subtle)
            g1.fillStyle(0x654321, 1);
            g1.fillCircle(20, 35, 2); // Left eye
            g1.fillCircle(30, 35, 2); // Right eye
            g1.lineStyle(1, 0x654321);
            g1.beginPath();
            g1.arc(25, 42, 5, 0.2 * Math.PI, 0.8 * Math.PI, false);
            g1.strokePath();
            
            g1.generateTexture('witheredPlant', 50, 65);
            g1.destroy();
        }
        
        // Generate bloomed plant texture (green with flower)
        if (!this.scene.textures.exists('bloomedPlant')) {
            const g2 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Pot/stem (brown)
            g2.fillStyle(0x8B4513, 1);
            g2.fillRect(18, 50, 14, 15);
            
            // Healthy stem
            g2.fillStyle(0x228B22, 1); // Forest green
            g2.fillRect(22, 25, 6, 30);
            
            // Leaves
            g2.fillStyle(0x32CD32, 1); // Lime green
            g2.fillEllipse(12, 40, 15, 8);
            g2.fillEllipse(38, 35, 15, 8);
            
            // Flower center (pink)
            g2.fillStyle(0xFF69B4, 1);
            g2.fillCircle(25, 15, 8);
            
            // Flower petals
            g2.fillStyle(0xFFB6C1, 1); // Light pink
            g2.fillCircle(18, 10, 5);
            g2.fillCircle(32, 10, 5);
            g2.fillCircle(25, 5, 5);
            g2.fillCircle(15, 18, 5);
            g2.fillCircle(35, 18, 5);
            
            // Flower center detail
            g2.fillStyle(0xFFD700, 1); // Gold
            g2.fillCircle(25, 15, 3);
            
            // Happy face
            g2.fillStyle(0x006400, 1);
            g2.fillCircle(21, 28, 1.5); // Left eye
            g2.fillCircle(29, 28, 1.5); // Right eye
            g2.lineStyle(1.5, 0x006400);
            g2.beginPath();
            g2.arc(25, 32, 4, 0.2 * Math.PI, 0.8 * Math.PI, false);
            g2.strokePath();
            
            g2.generateTexture('bloomedPlant', 50, 65);
            g2.destroy();
        }
    }
    
    /**
     * Check if plant is withered
     * @returns {boolean}
     */
    isWithered() {
        return this.state === PlantState.WITHERED;
    }
    
    /**
     * Check if plant is bloomed
     * @returns {boolean}
     */
    isBloomed() {
        return this.state === PlantState.BLOOMED;
    }
    
    /**
     * Water the plant - triggers bloom animation
     */
    water() {
        if (this.state !== PlantState.WITHERED) return;
        
        this.state = PlantState.WATERING;
        
        // Create water droplet particles
        this.createWaterEffect();
        
        // Animate the watering transition
        this.scene.tweens.add({
            targets: this,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 200,
            yoyo: true,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                this.bloom();
            }
        });
    }
    
    /**
     * Bloom the plant - transition to bloomed state
     */
    bloom() {
        this.state = PlantState.BLOOMED;
        this.setTexture('bloomedPlant');
        
        // Create celebration effect
        this.createBloomEffect();
        
        // Add gentle bounce animation
        this.startWobbleAnimation();
    }
    
    /**
     * Create water droplet effect when watered
     */
    createWaterEffect() {
        for (let i = 0; i < 8; i++) {
            const droplet = this.scene.add.circle(
                this.x + Phaser.Math.Between(-15, 15),
                this.y - 30,
                Phaser.Math.Between(3, 6),
                0x4A90D9,
                0.8
            );
            
            this.scene.tweens.add({
                targets: droplet,
                y: this.y - 50 + Math.random() * 20,
                alpha: 0,
                duration: 500,
                ease: 'Quad.easeOut',
                onComplete: () => droplet.destroy()
            });
        }
    }
    
    /**
     * Create bloom/celebration effect
     */
    createBloomEffect() {
        // Sparkle particles
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const sparkle = this.scene.add.star(
                this.x + Math.cos(angle) * 20,
                this.y - 30 + Math.sin(angle) * 20,
                5,
                3,
                6,
                0xFFD700,
                1
            );
            
            this.scene.tweens.add({
                targets: sparkle,
                x: this.x + Math.cos(angle) * 50,
                y: this.y - 30 + Math.sin(angle) * 50,
                alpha: 0,
                scale: 0,
                duration: 600,
                ease: 'Quad.easeOut',
                onComplete: () => sparkle.destroy()
            });
        }
        
        // Screen flash (subtle)
        const flash = this.scene.add.rectangle(
            this.scene.scale.width / 2,
            this.scene.scale.height / 2,
            this.scene.scale.width,
            this.scene.scale.height,
            0xFFFFFF,
            0.2
        );
        
        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            onComplete: () => flash.destroy()
        });
    }
    
    /**
     * Start gentle wobble animation for bloomed plant
     */
    startWobbleAnimation() {
        if (this.wobbleTween) {
            this.wobbleTween.stop();
        }
        
        this.wobbleTween = this.scene.tweens.add({
            targets: this,
            angle: { from: -3, to: 3 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Stop all animations
     */
    stopAnimations() {
        if (this.wobbleTween) {
            this.wobbleTween.stop();
        }
    }
}
