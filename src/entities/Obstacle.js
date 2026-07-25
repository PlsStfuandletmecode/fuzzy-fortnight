/**
 * Obstacle.js - Game Obstacles and Hazards
 * 
 * Includes:
 * - Umbrella: Bounces raindrops away
 * - Wind Turbine: Creates horizontal wind zones
 * - Steam Vent: Pushes raindrops up and refills cloud water
 */

import Phaser from 'phaser';

// Obstacle type constants
export const ObstacleType = {
    UMBRELLA: 'umbrella',
    WIND_ZONE: 'windZone',
    STEAM_VENT: 'steamVent'
};

export default class Obstacle extends Phaser.Physics.Arcade.Sprite {
    /**
     * Obstacle constructor
     * @param {Phaser.Scene} scene - The scene this obstacle belongs to
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {string} type - Type of obstacle
     * @param {object} options - Additional options (direction, strength, etc.)
     */
    constructor(scene, x, y, type, options = {}) {
        super(scene, x, y, `obstacle_${type}`);
        
        // Add obstacle to the scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Set properties based on type
        this.type = type;
        this.setDepth(2);
        
        // Generate texture
        this.generateTextures();
        
        // Set initial texture
        this.setTexture(`obstacle_${type}`);
        
        // Physics settings
        this.setImmovable(true);
        this.body.setAllowGravity(false);
        
        // Type-specific properties
        this.setupTypeSpecific(options);
    }
    
    /**
     * Setup properties specific to each obstacle type
     * @param {object} options - Type-specific options
     */
    setupTypeSpecific(options) {
        switch (this.type) {
            case ObstacleType.UMBRELLA:
                this.body.setSize(80, 40);
                this.setCircle(40, 0, 0);
                this.direction = options.direction || 1; // 1 = right, -1 = left
                break;
                
            case ObstacleType.WIND_ZONE:
                this.body.setSize(100, 60);
                this.setSize(100, 60);
                this.windDirection = options.windDirection || 1; // 1 = right, -1 = left
                this.windStrength = options.windStrength || 150;
                this.setAlpha(0.3);
                break;
                
            case ObstacleType.STEAM_VENT:
                this.body.setSize(40, 100);
                this.setSize(40, 100);
                this.steamStrength = options.steamStrength || 200;
                this.isActive = true;
                this.animationTimer = 0;
                break;
        }
    }
    
    /**
     * Generate textures for all obstacle types
     */
    generateTextures() {
        // Umbrella texture
        if (!this.scene.textures.exists('obstacle_umbrella')) {
            const g1 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Handle
            g1.fillStyle(0x8B4513, 1);
            g1.fillRect(37, 30, 6, 50);
            
            // Canopy (semi-circle)
            g1.fillStyle(0xDC143C, 1); // Crimson red
            g1.fillEllipse(40, 25, 80, 40);
            
            // Canopy stripes
            g1.fillStyle(0xFFFFFF, 0.3);
            g1.fillEllipse(25, 25, 20, 35);
            g1.fillEllipse(55, 25, 20, 35);
            
            // Top point
            g1.fillStyle(0xDC143C, 1);
            g1.fillTriangle(40, 5, 35, 20, 45, 20);
            
            g1.generateTexture('obstacle_umbrella', 80, 80);
            g1.destroy();
        }
        
        // Wind zone texture
        if (!this.scene.textures.exists('obstacle_windZone')) {
            const g2 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Semi-transparent background
            g2.fillStyle(0x808080, 0.2);
            g2.fillRect(0, 0, 100, 60);
            
            // Wind arrows
            g2.fillStyle(0x606060, 0.5);
            for (let i = 0; i < 3; i++) {
                // Arrow body
                g2.fillRect(10 + i * 30, 25, 20, 10);
                // Arrow head
                g2.fillTriangle(35 + i * 30, 20, 35 + i * 30, 40, 45 + i * 30, 30);
            }
            
            g2.generateTexture('obstacle_windZone', 100, 60);
            g2.destroy();
        }
        
        // Steam vent texture
        if (!this.scene.textures.exists('obstacle_steamVent')) {
            const g3 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            
            // Base (grate)
            g3.fillStyle(0x555555, 1);
            g3.fillRect(5, 70, 30, 30);
            
            // Grate lines
            g3.lineStyle(3, 0x333333);
            for (let i = 0; i < 4; i++) {
                g3.lineBetween(5, 78 + i * 8, 35, 78 + i * 8);
            }
            
            // Steam effect
            g3.fillStyle(0xCCCCCC, 0.6);
            for (let i = 0; i < 5; i++) {
                g3.fillCircle(20, 60 - i * 12, 8 - i);
            }
            
            g3.generateTexture('obstacle_steamVent', 40, 100);
            g3.destroy();
        }
    }
    
    /**
     * Update loop - called every frame
     * @param {number} time - Current game time
     * @param {number} delta - Time since last frame
     */
    update(time, delta) {
        if (this.type === ObstacleType.STEAM_VENT) {
            // Animate steam
            this.animationTimer += delta;
            
            // Pulse effect
            const scale = 1 + Math.sin(this.animationTimer / 200) * 0.05;
            this.setScale(scale);
        }
    }
    
    /**
     * Get wind force for wind zones
     * @returns {number} Wind force value
     */
    getWindForce() {
        if (this.type !== ObstacleType.WIND_ZONE) return 0;
        return this.windDirection * this.windStrength;
    }
    
    /**
     * Get steam force for steam vents
     * @returns {number} Steam force value
     */
    getSteamForce() {
        if (this.type !== ObstacleType.STEAM_VENT) return 0;
        return this.steamStrength;
    }
    
    /**
     * Check if a point is within the wind zone
     * @param {number} x - X position
     * @param {number} y - Y position
     * @returns {boolean}
     */
    isPointInZone(x, y) {
        const bounds = this.getBounds();
        return bounds.contains(x, y);
    }
    
    /**
     * Get bounce direction for umbrellas
     * @returns {object} - {x, y} velocity direction
     */
    getBounceDirection() {
        if (this.type !== ObstacleType.UMBRELLA) return { x: 0, y: -1 };
        
        // Bounce at an angle based on umbrella direction
        return {
            x: this.direction * 100,
            y: -200
        };
    }
    
    /**
     * Create bounce effect when raindrop hits
     */
    createBounceEffect() {
        // Impact particles
        for (let i = 0; i < 6; i++) {
            const particle = this.scene.add.circle(
                this.x + Phaser.Math.Between(-10, 10),
                this.y - 10,
                Phaser.Math.Between(2, 4),
                0xDC143C,
                0.6
            );
            
            const angle = (this.direction > 0 ? 0 : Math.PI) + Phaser.Math.Between(-0.5, 0.5);
            const distance = Phaser.Math.Between(20, 40);
            
            this.scene.tweens.add({
                targets: particle,
                x: this.x + Math.cos(angle) * distance,
                y: this.y - 10 + Math.sin(angle) * distance,
                alpha: 0,
                duration: 300,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
}
