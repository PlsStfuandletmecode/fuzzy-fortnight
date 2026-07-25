/**
 * Cloud.js - The Player Character (Nimbus)
 * 
 * The main player-controlled cloud that moves horizontally and releases raindrops.
 * Uses Phaser 3 Arcade Physics for movement and collision detection.
 */

import Phaser from 'phaser';

export default class Cloud extends Phaser.Physics.Arcade.Sprite {
    /**
     * Cloud constructor
     * @param {Phaser.Scene} scene - The scene this cloud belongs to
     * @param {number} x - Initial x position
     * @param {number} y - Initial y position
     */
    constructor(scene, x, y) {
        super(scene, x, y, 'cloud');
        
        // Add cloud to the scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Set cloud properties
        this.setCircle(40, 0, 10); // Collision circle
        this.setImmovable(true); // Cloud doesn't move when hit by raindrops
        this.body.setAllowGravity(false); // Cloud floats, no gravity
        this.setDepth(10); // Render cloud above most other objects
        
        // Movement settings
        this.speed = 350;
        this.isMovingLeft = false;
        this.isMovingRight = false;
        
        // Water resource
        this.maxWater = 100;
        this.currentWater = 100;
        
        // Visual settings
        this.setTint(0xFFFFFF);
        
        // Generate cloud graphic if texture doesn't exist
        this.generateTexture();
    }
    
    /**
     * Generate the cloud texture using Phaser's built-in graphics
     * Creates a fluffy cloud shape
     */
    generateTexture() {
        const graphics = this.scene.make.graphics({ x: 0, y: 0, add: false });
        
        // Cloud fill color (white with slight transparency)
        graphics.fillStyle(0xFFFFFF, 1);
        
        // Draw main cloud body - large ellipse in center
        graphics.fillEllipse(50, 50, 70, 50);
        
        // Draw puffy sections around the main body
        graphics.fillCircle(25, 45, 20); // Left puff
        graphics.fillCircle(75, 45, 20); // Right puff
        graphics.fillCircle(50, 30, 18); // Top center puff
        
        // Add subtle shadow/gradient effect
        graphics.fillStyle(0xD0E8F8, 0.5);
        graphics.fillEllipse(50, 55, 60, 20);
        
        // Generate texture from graphics
        graphics.generateTexture('cloud', 100, 70);
        graphics.destroy();
        
        // Apply texture
        this.setTexture('cloud');
    }
    
    /**
     * Update loop - called every frame
     * @param {number} time - Current game time
     * @param {number} delta - Time since last frame
     */
    update(time, delta) {
        // Handle keyboard input
        if (this.isMovingLeft) {
            this.body.setVelocityX(-this.speed);
        } else if (this.isMovingRight) {
            this.body.setVelocityX(this.speed);
        } else {
            // Gradual deceleration when no input
            this.body.setVelocityX(this.body.velocity.x * 0.9);
        }
        
        // Keep cloud within screen bounds (top 20% of screen)
        const minX = this.displayWidth / 2;
        const maxX = this.scene.scale.width - this.displayWidth / 2;
        const minY = 40;
        const maxY = this.scene.scale.height * 0.2;
        
        // Clamp position to screen bounds
        this.x = Phaser.Math.Clamp(this.x, minX, maxX);
        this.y = Phaser.Math.Clamp(this.y, minY, maxY);
    }
    
    /**
     * Set movement direction
     * @param {string} direction - 'left', 'right', or 'stop'
     */
    setMovement(direction) {
        switch (direction) {
            case 'left':
                this.isMovingLeft = true;
                this.isMovingRight = false;
                break;
            case 'right':
                this.isMovingLeft = false;
                this.isMovingRight = true;
                break;
            case 'stop':
            default:
                this.isMovingLeft = false;
                this.isMovingRight = false;
                break;
        }
    }
    
    /**
     * Check if the cloud is moving
     * @returns {boolean}
     */
    isMoving() {
        return this.isMovingLeft || this.isMovingRight;
    }
    
    /**
     * Get the water level as a percentage (0-100)
     * @returns {number}
     */
    getWaterPercentage() {
        return (this.currentWater / this.maxWater) * 100;
    }
    
    /**
     * Use water to drop a raindrop
     * @param {number} amount - Amount of water to use
     * @returns {boolean} - True if water was successfully used
     */
    useWater(amount = 5) {
        if (this.currentWater >= amount) {
            this.currentWater -= amount;
            return true;
        }
        return false;
    }
    
    /**
     * Refill water
     * @param {number} amount - Amount of water to add
     */
    refillWater(amount) {
        this.currentWater = Math.min(this.currentWater + amount, this.maxWater);
    }
    
    /**
     * Check if cloud is out of water
     * @returns {boolean}
     */
    isOutOfWater() {
        return this.currentWater <= 0;
    }
    
    /**
     * Get the drop position directly below the cloud
     * @returns {object} - {x, y} position
     */
    getDropPosition() {
        return {
            x: this.x,
            y: this.y + this.displayHeight / 2 + 10
        };
    }
    
    /**
     * Check if cloud is colliding with a steam vent
     * @param {Phaser.GameObjects.GameObject} steamVent
     * @returns {boolean}
     */
    isOverlappingSteamVent(steamVent) {
        return this.scene.physics.overlap(this, steamVent);
    }
}
