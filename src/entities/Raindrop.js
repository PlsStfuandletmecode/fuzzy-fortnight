/**
 * Raindrop.js - Water Droplet Entity
 * 
 * Raindrops fall from the cloud and water plants. They are affected by
 * gravity, wind zones, and can bounce off obstacles.
 */

import Phaser from 'phaser';

export default class Raindrop extends Phaser.Physics.Arcade.Sprite {
    /**
     * Raindrop constructor
     * @param {Phaser.Scene} scene - The scene this raindrop belongs to
     * @param {number} x - Initial x position
     * @param {number} y - Initial y position
     */
    constructor(scene, x, y) {
        super(scene, x, y, 'raindrop');
        
        // Add raindrop to the scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Set physics properties
        this.setCircle(6, 0, 0); // Small circular collision body
        this.body.setGravityY(400); // Strong gravity for natural falling
        this.setDepth(5);
        
        // Generate raindrop texture if it doesn't exist
        this.generateTexture();
        
        // State tracking
        this.isActive = true;
        this.hasWateredPlant = false;
        this.bounceCount = 0;
        this.maxBounces = 3;
    }
    
    /**
     * Generate the raindrop texture using Phaser's built-in graphics
     * Creates a teardrop shape
     */
    generateTexture() {
        // Only generate if texture doesn't exist
        if (!this.scene.textures.exists('raindrop')) {
            const graphics = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Main droplet body - teardrop shape
            graphics.fillStyle(0x4A90D9, 1); // Blue color
            graphics.fillCircle(8, 8, 8);
            
            // Highlight for 3D effect
            graphics.fillStyle(0x87CEEB, 1);
            graphics.fillCircle(5, 5, 3);
            
            // Generate texture
            graphics.generateTexture('raindrop', 16, 16);
            graphics.destroy();
            
            // Apply texture
            this.setTexture('raindrop');
        }
    }
    
    /**
     * Initialize raindrop with position and optional velocity
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} velocityX - Optional horizontal velocity
     * @param {number} velocityY - Optional vertical velocity
     */
    init(x, y, velocityX = 0, velocityY = 0) {
        this.setPosition(x, y);
        this.setVelocity(velocityX, velocityY);
        this.isActive = true;
        this.hasWateredPlant = false;
        this.bounceCount = 0;
        this.setAlpha(1);
        this.setVisible(true);
    }
    
    /**
     * Update loop - called every frame
     * @param {number} time - Current game time
     * @param {number} delta - Time since last frame
     */
    update(time, delta) {
        // Check if raindrop has fallen off screen
        if (this.y > this.scene.scale.height + 50) {
            this.setActive(false);
            this.setVisible(false);
        }
        
        // Check if raindrop has gone off sides
        if (this.x < -50 || this.x > this.scene.scale.width + 50) {
            this.setActive(false);
            this.setVisible(false);
        }
    }
    
    /**
     * Apply wind force to the raindrop
     * @param {number} force - Wind force (positive = right, negative = left)
     */
    applyWind(force) {
        this.body.setVelocityX(this.body.velocity.x + force);
        
        // Cap horizontal velocity to prevent extreme speeds
        const maxHorizontalSpeed = 400;
        if (this.body.velocity.x > maxHorizontalSpeed) {
            this.body.setVelocityX(maxHorizontalSpeed);
        } else if (this.body.velocity.x < -maxHorizontalSpeed) {
            this.body.setVelocityX(-maxHorizontalSpeed);
        }
    }
    
    /**
     * Apply steam force (upward push)
     * @param {number} force - Steam force
     */
    applySteam(force) {
        this.body.setVelocityY(this.body.velocity.y - force);
    }
    
    /**
     * Bounce the raindrop off a surface
     * @param {number} normalX - Surface normal X component
     * @param {number} normalY - Surface normal Y component
     * @param {number} bounce - Bounce coefficient
     */
    bounce(normalX, normalY, bounce = 0.6) {
        if (this.bounceCount < this.maxBounces) {
            // Reflect velocity
            const dot = this.body.velocity.x * normalX + this.body.velocity.y * normalY;
            this.body.velocity.x = (this.body.velocity.x - 2 * dot * normalX) * bounce;
            this.body.velocity.y = (this.body.velocity.y - 2 * dot * normalY) * bounce;
            
            this.bounceCount++;
            
            // Create splash effect
            this.createSplash();
            
            return true;
        }
        return false;
    }
    
    /**
     * Create a splash particle effect
     */
    createSplash() {
        // Create small particle burst
        for (let i = 0; i < 5; i++) {
            const particle = this.scene.add.circle(
                this.x + Phaser.Math.Between(-5, 5),
                this.y,
                Phaser.Math.Between(2, 4),
                0x4A90D9,
                0.7
            );
            
            // Animate particle upward and fade out
            this.scene.tweens.add({
                targets: particle,
                y: particle.y - 20,
                alpha: 0,
                scale: 0,
                duration: 300,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    /**
     * Mark as having watered a plant
     */
    setWateredPlant() {
        this.hasWateredPlant = true;
        this.setActive(false);
        this.setVisible(false);
    }
    
    /**
     * Destroy the raindrop with a dissolve effect
     */
    dissolve() {
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            scale: 1.5,
            duration: 200,
            ease: 'Quad.easeOut',
            onComplete: () => {
                this.setActive(false);
                this.setVisible(false);
            }
        });
    }
}
