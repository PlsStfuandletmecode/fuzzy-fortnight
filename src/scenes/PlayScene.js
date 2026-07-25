/**
 * PlayScene.js - Main Gameplay Scene
 * 
 * Core game logic including:
 * - Cloud (player) movement and controls
 * - Raindrop spawning and physics
 * - Plant collision and watering
 * - Obstacle interactions (umbrellas, wind zones, steam vents)
 * - Win/lose condition checking
 * - HUD rendering
 */

import Phaser from 'phaser';
import Cloud from '../entities/Cloud.js';
import Raindrop from '../entities/Raindrop.js';
import Plant, { PlantState } from '../entities/Plant.js';
import Obstacle, { ObstacleType } from '../entities/Obstacle.js';

// Level configurations
const LEVELS = {
    1: {
        plants: [
            { x: 100, y: 650 },
            { x: 380, y: 650 },
        ],
        umbrellas: [
            { x: 240, y: 400, direction: 1 }
        ],
        windZones: [],
        steamVents: []
    },
    2: {
        plants: [
            { x: 80, y: 650 },
            { x: 240, y: 650 },
            { x: 400, y: 650 }
        ],
        umbrellas: [
            { x: 150, y: 350, direction: -1 },
            { x: 330, y: 350, direction: 1 }
        ],
        windZones: [
            { x: 240, y: 500, windDirection: 1, windStrength: 100 }
        ],
        steamVents: []
    },
    3: {
        plants: [
            { x: 60, y: 650 },
            { x: 180, y: 650 },
            { x: 300, y: 650 },
            { x: 420, y: 650 }
        ],
        umbrellas: [
            { x: 120, y: 300, direction: 1 },
            { x: 360, y: 300, direction: -1 }
        ],
        windZones: [
            { x: 180, y: 450, windDirection: -1, windStrength: 80 },
            { x: 300, y: 550, windDirection: 1, windStrength: 120 }
        ],
        steamVents: [
            { x: 240, y: 580 }
        ]
    },
    4: {
        plants: [
            { x: 50, y: 680 },
            { x: 150, y: 680 },
            { x: 330, y: 680 },
            { x: 430, y: 680 }
        ],
        umbrellas: [
            { x: 100, y: 350, direction: 1 },
            { x: 380, y: 350, direction: -1 },
            { x: 240, y: 500, direction: 1 }
        ],
        windZones: [
            { x: 240, y: 400, windDirection: 1, windStrength: 150 }
        ],
        steamVents: [
            { x: 240, y: 620 }
        ]
    },
    5: {
        plants: [
            { x: 60, y: 700 },
            { x: 160, y: 700 },
            { x: 260, y: 700 },
            { x: 360, y: 700 },
            { x: 430, y: 700 }
        ],
        umbrellas: [
            { x: 120, y: 300, direction: -1 },
            { x: 280, y: 300, direction: 1 },
            { x: 420, y: 400, direction: -1 }
        ],
        windZones: [
            { x: 180, y: 450, windDirection: 1, windStrength: 100 },
            { x: 350, y: 550, windDirection: -1, windStrength: 100 }
        ],
        steamVents: [
            { x: 240, y: 580 }
        ]
    }
};

export default class PlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PlayScene' });
    }
    
    /**
     * Initialize scene with level data
     * @param {object} data - Scene data including level number
     */
    init(data) {
        this.currentLevel = data.level || 1;
        this.gameState = 'playing'; // playing, paused, won, lost
    }
    
    /**
     * Create - Initialize all game objects
     */
    create() {
        // Get screen dimensions
        this.width = this.scale.width;
        this.height = this.scale.height;
        
        // Create game background
        this.createBackground();
        
        // Initialize game state
        this.raindrops = [];
        this.plants = [];
        this.obstacles = [];
        this.wateredCount = 0;
        this.totalPlants = 0;
        
        // Load level configuration
        this.loadLevel(this.currentLevel);
        
        // Create player cloud
        this.createPlayer();
        
        // Create HUD
        this.createHUD();
        
        // Setup input handlers
        this.setupInput();
        
        // Setup collision handlers
        this.setupCollisions();
        
        // Create pause button
        this.createPauseButton();
        
        // Track time for steam vent refills
        this.lastSteamVentCheck = 0;
        
        // Fade in effect
        this.cameras.main.fadeIn(500);
    }
    
    /**
     * Create animated sky background
     */
    createBackground() {
        // Sky gradient
        const bg = this.add.graphics();
        const gradientSteps = 30;
        
        for (let i = 0; i < gradientSteps; i++) {
            const t = i / gradientSteps;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.HexStringToColor('#5DADE2'),
                Phaser.Display.Color.HexStringToColor('#AED6F1'),
                gradientSteps,
                i
            );
            const hexColor = Phaser.Display.Color.GetColor(color.r, color.g, color.b);
            
            bg.fillStyle(hexColor, 1);
            bg.fillRect(0, (this.height / gradientSteps) * i, this.width, this.height / gradientSteps + 1);
        }
        
        // Distant clouds (parallax effect ready)
        for (let i = 0; i < 3; i++) {
            const cloud = this.add.graphics();
            cloud.fillStyle(0xFFFFFF, 0.3);
            cloud.fillEllipse(0, 0, 120, 50);
            cloud.fillCircle(-40, 0, 25);
            cloud.fillCircle(40, 0, 25);
            cloud.setPosition(
                100 + i * 180,
                100 + i * 30
            );
        }
        
        // Ground
        const groundY = this.height * 0.85;
        const ground = this.add.rectangle(
            this.width / 2,
            groundY + 30,
            this.width,
            60,
            0x8B4513
        );
        
        // Grass strip
        const grass = this.add.rectangle(
            this.width / 2,
            groundY,
            this.width,
            15,
            0x228B22
        );
        
        // Grass blades
        for (let i = 0; i < this.width; i += 12) {
            const blade = this.add.triangle(
                i,
                groundY,
                2, 0,
                0, Phaser.Math.Between(8, 15),
                4, Phaser.Math.Between(8, 15),
                0x32CD32
            );
        }
    }
    
    /**
     * Load a level configuration
     * @param {number} levelNum - Level number to load
     */
    loadLevel(levelNum) {
        const levelData = LEVELS[levelNum] || LEVELS[1];
        
        // Create plants
        levelData.plants.forEach(plantData => {
            const plant = new Plant(this, plantData.x, plantData.y);
            this.plants.push(plant);
            this.totalPlants++;
        });
        
        // Create umbrellas
        levelData.umbrellas.forEach(umbrellaData => {
            const umbrella = new Obstacle(
                this,
                umbrellaData.x,
                umbrellaData.y,
                ObstacleType.UMBRELLA,
                { direction: umbrellaData.direction }
            );
            this.obstacles.push(umbrella);
        });
        
        // Create wind zones
        levelData.windZones.forEach(windData => {
            const windZone = new Obstacle(
                this,
                windData.x,
                windData.y,
                ObstacleType.WIND_ZONE,
                { windDirection: windData.windDirection, windStrength: windData.windStrength }
            );
            this.obstacles.push(windZone);
        });
        
        // Create steam vents
        levelData.steamVents.forEach(steamData => {
            const steamVent = new Obstacle(
                this,
                steamData.x,
                steamData.y,
                ObstacleType.STEAM_VENT,
                { steamStrength: 200 }
            );
            this.obstacles.push(steamVent);
        });
    }
    
    /**
     * Create the player cloud
     */
    createPlayer() {
        const startX = this.width / 2;
        const startY = this.height * 0.1;
        
        this.player = new Cloud(this, startX, startY);
    }
    
    /**
     * Create the HUD (Heads Up Display)
     */
    createHUD() {
        const hudY = 20;
        const padding = 15;
        
        // Water meter background
        const meterWidth = 150;
        const meterHeight = 20;
        
        this.waterMeterBg = this.add.rectangle(
            padding + meterWidth / 2,
            hudY,
            meterWidth,
            meterHeight,
            0x333333
        );
        this.waterMeterBg.setStrokeStyle(2, 0xFFFFFF);
        this.waterMeterBg.setDepth(100);
        
        // Water meter fill
        this.waterMeterFill = this.add.rectangle(
            padding + 3,
            hudY,
            meterWidth - 6,
            meterHeight - 6,
            0x4A90D9
        );
        this.waterMeterFill.setOrigin(0, 0.5);
        this.waterMeterFill.setDepth(101);
        
        // Water icon
        this.add.text(padding + meterWidth + 10, hudY, '💧', {
            fontSize: '20px'
        }).setOrigin(0, 0.5).setDepth(102);
        
        // Level indicator
        this.levelText = this.add.text(this.width - padding, hudY, `Level ${this.currentLevel}`, {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF',
            stroke: '#333333',
            strokeThickness: 3
        });
        this.levelText.setOrigin(1, 0.5);
        this.levelText.setDepth(102);
        
        // Plants counter
        this.plantsText = this.add.text(this.width - padding, hudY + 30, `🌱 ${this.wateredCount}/${this.totalPlants}`, {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFFFFF',
            stroke: '#333333',
            strokeThickness: 2
        });
        this.plantsText.setOrigin(1, 0.5);
        this.plantsText.setDepth(102);
    }
    
    /**
     * Update the HUD elements
     */
    updateHUD() {
        // Update water meter
        const waterPercent = this.player.getWaterPercentage();
        const meterWidth = 144;
        this.waterMeterFill.width = (meterWidth * waterPercent) / 100;
        
        // Change color based on water level
        if (waterPercent < 20) {
            this.waterMeterFill.fillColor = 0xFF4444; // Red when low
        } else if (waterPercent < 40) {
            this.waterMeterFill.fillColor = 0xFFAA44; // Orange
        } else {
            this.waterMeterFill.fillColor = 0x4A90D9; // Blue
        }
        
        // Update plants counter
        this.plantsText.setText(`🌱 ${this.wateredCount}/${this.totalPlants}`);
        
        // Pulse effect when watering a plant
        if (this.justWatered) {
            this.plantsText.setScale(1.2);
            this.time.delayedCall(100, () => {
                if (this.plantsText) this.plantsText.setScale(1);
            });
            this.justWatered = false;
        }
    }
    
    /**
     * Setup all input handlers
     */
    setupInput() {
        // Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        
        // Touch/mouse input for cloud movement
        this.input.on('pointermove', (pointer) => {
            if (this.gameState !== 'playing') return;
            
            // Only move if touching in the top portion of the screen
            if (pointer.y < this.height * 0.4) {
                // Smoothly move cloud toward touch position
                const targetX = pointer.x;
                const diff = targetX - this.player.x;
                
                if (Math.abs(diff) > 10) {
                    const direction = diff > 0 ? 'right' : 'left';
                    this.player.setMovement(direction);
                } else {
                    this.player.setMovement('stop');
                }
            }
        });
        
        // Tap to release raindrop
        this.input.on('pointerdown', (pointer) => {
            if (this.gameState !== 'playing') return;
            
            // Drop raindrop at cloud position
            this.dropRaindrop();
        });
    }
    
    /**
     * Setup collision detection
     */
    setupCollisions() {
        // Raindrop collisions will be handled in update loop
        // using bounds checking for better control
    }
    
    /**
     * Drop a raindrop from the cloud
     */
    dropRaindrop() {
        // Check if player has enough water
        if (!this.player.useWater(5)) {
            // No water - show warning
            this.showWaterWarning();
            return;
        }
        
        // Get drop position
        const dropPos = this.player.getDropPosition();
        
        // Create raindrop
        let raindrop;
        
        // Try to reuse inactive raindrop
        raindrop = this.raindrops.find(r => !r.isActive);
        
        if (raindrop) {
            raindrop.init(dropPos.x, dropPos.y);
        } else {
            raindrop = new Raindrop(this, dropPos.x, dropPos.y);
            this.raindrops.push(raindrop);
        }
        
        // Visual effect - cloud squish
        this.tweens.add({
            targets: this.player,
            scaleY: 0.8,
            scaleX: 1.1,
            duration: 50,
            yoyo: true,
            ease: 'Quad.easeOut'
        });
        
        // Drop sound effect placeholder
        // this.sound.play('drop');
    }
    
    /**
     * Show warning when out of water
     */
    showWaterWarning() {
        // Flash the water meter
        this.tweens.add({
            targets: this.waterMeterBg,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 3
        });
        
        // Show "No Water!" text
        const warningText = this.add.text(this.player.x, this.player.y + 50, '💧 No Water!', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FF4444',
            stroke: '#FFFFFF',
            strokeThickness: 2
        });
        warningText.setOrigin(0.5);
        
        this.tweens.add({
            targets: warningText,
            y: warningText.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => warningText.destroy()
        });
    }
    
    /**
     * Update game state every frame
     * @param {number} time - Current game time
     * @param {number} delta - Time since last frame
     */
    update(time, delta) {
        if (this.gameState !== 'playing') return;
        
        // Handle keyboard input
        this.handleKeyboardInput();
        
        // Update raindrops
        this.updateRaindrops();
        
        // Check raindrop collisions
        this.checkRaindropCollisions();
        
        // Apply wind effects
        this.applyWindEffects();
        
        // Apply steam effects
        this.applySteamEffects(time);
        
        // Check steam vent refill
        this.checkSteamVentRefill(time);
        
        // Update obstacles
        this.obstacles.forEach(obs => obs.update(time, delta));
        
        // Update HUD
        this.updateHUD();
        
        // Check win/lose conditions
        this.checkGameConditions();
    }
    
    /**
     * Handle keyboard input
     */
    handleKeyboardInput() {
        // Left/Right movement
        if (this.cursors.left.isDown || this.keyA.isDown) {
            this.player.setMovement('left');
        } else if (this.cursors.right.isDown || this.keyD.isDown) {
            this.player.setMovement('right');
        } else if (!this.input.activePointer.isDown) {
            this.player.setMovement('stop');
        }
    }
    
    /**
     * Update all raindrops
     */
    updateRaindrops() {
        this.raindrops.forEach(raindrop => {
            if (raindrop.isActive) {
                raindrop.update();
            }
        });
    }
    
    /**
     * Check raindrop collisions with plants and obstacles
     */
    checkRaindropCollisions() {
        this.raindrops.forEach(raindrop => {
            if (!raindrop.isActive || raindrop.hasWateredPlant) return;
            
            // Check collision with plants
            this.plants.forEach(plant => {
                if (plant.isWithered() && this.checkOverlap(raindrop, plant)) {
                    // Water the plant
                    plant.water();
                    raindrop.setWateredPlant();
                    this.wateredCount++;
                    this.justWatered = true;
                    
                    // Haptic feedback (if available)
                    if (navigator.vibrate) {
                        navigator.vibrate(50);
                    }
                }
            });
            
            // Check collision with umbrellas
            this.obstacles.forEach(obstacle => {
                if (obstacle.type === ObstacleType.UMBRELLA && 
                    this.checkOverlap(raindrop, obstacle)) {
                    
                    // Bounce the raindrop
                    const bounceDir = obstacle.getBounceDirection();
                    raindrop.bounce(bounceDir.x > 0 ? 1 : -1, -1, 0.5);
                    
                    // Visual effect
                    obstacle.createBounceEffect();
                    
                    // Haptic feedback
                    if (navigator.vibrate) {
                        navigator.vibrate(25);
                    }
                }
            });
        });
    }
    
    /**
     * Check if two objects overlap
     */
    checkOverlap(obj1, obj2) {
        const bounds1 = obj1.getBounds();
        const bounds2 = obj2.getBounds();
        return Phaser.Geom.Intersects.RectangleToRectangle(bounds1, bounds2);
    }
    
    /**
     * Apply wind effects to raindrops in wind zones
     */
    applyWindEffects() {
        this.raindrops.forEach(raindrop => {
            if (!raindrop.isActive) return;
            
            this.obstacles.forEach(obstacle => {
                if (obstacle.type === ObstacleType.WIND_ZONE) {
                    if (obstacle.isPointInZone(raindrop.x, raindrop.y)) {
                        raindrop.applyWind(obstacle.getWindForce() * 0.02);
                    }
                }
            });
        });
    }
    
    /**
     * Apply steam effects to raindrops
     */
    applySteamEffects(time) {
        this.raindrops.forEach(raindrop => {
            if (!raindrop.isActive) return;
            
            this.obstacles.forEach(obstacle => {
                if (obstacle.type === ObstacleType.STEAM_VENT) {
                    if (obstacle.isPointInZone(raindrop.x, raindrop.y)) {
                        raindrop.applySteam(obstacle.getSteamForce());
                    }
                }
            });
        });
    }
    
    /**
     * Check if cloud is over steam vent and refill water
     */
    checkSteamVentRefill(time) {
        if (time - this.lastSteamVentCheck < 100) return; // Throttle checks
        this.lastSteamVentCheck = time;
        
        this.obstacles.forEach(obstacle => {
            if (obstacle.type === ObstacleType.STEAM_VENT) {
                if (this.checkOverlap(this.player, obstacle)) {
                    // Refill water
                    const prevWater = this.player.getWaterPercentage();
                    this.player.refillWater(10);
                    
                    // Show refill effect (only once per entry)
                    if (prevWater < 100) {
                        this.showRefillEffect();
                    }
                }
            }
        });
    }
    
    /**
     * Show visual effect when refilling water
     */
    showRefillEffect() {
        // Create sparkle effect around cloud
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const sparkle = this.add.circle(
                this.player.x + Math.cos(angle) * 30,
                this.player.y + Math.sin(angle) * 20,
                4,
                0x87CEEB,
                0.8
            );
            
            this.tweens.add({
                targets: sparkle,
                y: sparkle.y - 20,
                alpha: 0,
                scale: 0,
                duration: 400,
                onComplete: () => sparkle.destroy()
            });
        }
        
        // Show water refill text
        const refillText = this.add.text(this.player.x, this.player.y - 40, '+10% 💧', {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#4A90D9',
            stroke: '#FFFFFF',
            strokeThickness: 2
        });
        refillText.setOrigin(0.5);
        
        this.tweens.add({
            targets: refillText,
            y: refillText.y - 30,
            alpha: 0,
            duration: 800,
            onComplete: () => refillText.destroy()
        });
    }
    
    /**
     * Check win and lose conditions
     */
    checkGameConditions() {
        // Win condition: All plants watered
        if (this.wateredCount >= this.totalPlants) {
            this.winGame();
            return;
        }
        
        // Lose condition: Out of water
        if (this.player.isOutOfWater()) {
            this.loseGame();
        }
    }
    
    /**
     * Handle win condition
     */
    winGame() {
        this.gameState = 'won';
        
        // Calculate star rating based on remaining water
        const waterPercent = this.player.getWaterPercentage();
        let stars = 1;
        if (waterPercent >= 50) stars = 3;
        else if (waterPercent >= 25) stars = 2;
        
        // Transition to level complete scene
        this.time.delayedCall(500, () => {
            this.cameras.main.fade(500, 135, 206, 235);
            this.time.delayedCall(500, () => {
                this.scene.start('LevelCompleteScene', {
                    level: this.currentLevel,
                    stars: stars,
                    waterRemaining: waterPercent
                });
            });
        });
    }
    
    /**
     * Handle lose condition
     */
    loseGame() {
        this.gameState = 'lost';
        
        // Transition to game over scene
        this.time.delayedCall(500, () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                this.scene.start('GameOverScene', {
                    level: this.currentLevel,
                    wateredCount: this.wateredCount,
                    totalPlants: this.totalPlants
                });
            });
        });
    }
    
    /**
     * Create pause button
     */
    createPauseButton() {
        const pauseBtn = this.add.text(this.width - 30, 70, '⏸', {
            fontSize: '28px'
        });
        pauseBtn.setOrigin(0.5);
        pauseBtn.setDepth(100);
        pauseBtn.setInteractive({ useHandCursor: true });
        
        pauseBtn.on('pointerover', () => pauseBtn.setScale(1.2));
        pauseBtn.on('pointerout', () => pauseBtn.setScale(1));
        pauseBtn.on('pointerdown', () => {
            this.showPauseMenu();
        });
    }
    
    /**
     * Show pause menu overlay
     */
    showPauseMenu() {
        this.gameState = 'paused';
        
        // Darken background
        const overlay = this.add.rectangle(
            this.width / 2,
            this.height / 2,
            this.width,
            this.height,
            0x000000,
            0.7
        );
        overlay.setDepth(200);
        overlay.setInteractive();
        
        // Pause menu container
        const menu = this.add.container(this.width / 2, this.height / 2);
        menu.setDepth(201);
        
        // Menu background
        const bg = this.add.rectangle(0, 0, 250, 200, 0xFFFFFF);
        bg.setStrokeStyle(4, 0x4A90D9);
        
        // Title
        const title = this.add.text(0, -70, '⏸ PAUSED', {
            fontSize: '28px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#333333'
        });
        title.setOrigin(0.5);
        
        // Resume button
        const resumeBtn = this.createMenuButton(0, -20, '▶ Resume', () => {
            this.gameState = 'playing';
            this.tweens.add({
                targets: menu,
                scale: 0,
                alpha: 0,
                duration: 200,
                onComplete: () => {
                    overlay.destroy();
                    menu.destroy();
                }
            });
        }, 0x32CD32);
        
        // Restart button
        const restartBtn = this.createMenuButton(0, 30, '🔄 Restart', () => {
            this.cameras.main.fade(300, 135, 206, 235);
            this.time.delayedCall(300, () => {
                this.scene.restart({ level: this.currentLevel });
            });
        }, 0xFFA500);
        
        // Main Menu button
        const menuBtn = this.createMenuButton(0, 80, '🏠 Main Menu', () => {
            this.cameras.main.fade(300, 135, 206, 235);
            this.time.delayedCall(300, () => {
                this.scene.start('MenuScene');
            });
        }, 0x808080);
        
        menu.add([bg, title, resumeBtn, restartBtn, menuBtn]);
        menu.setScale(0);
        
        // Animate in
        this.tweens.add({
            targets: menu,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });
    }
    
    /**
     * Create a styled menu button
     */
    createMenuButton(x, y, text, callback, color) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 150, 35, color);
        bg.setInteractive({ useHandCursor: true });
        
        const label = this.add.text(0, 0, text, {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        label.setOrigin(0.5);
        
        container.add([bg, label]);
        
        bg.on('pointerover', () => {
            this.tweens.add({ targets: container, scale: 1.1, duration: 100 });
        });
        bg.on('pointerout', () => {
            this.tweens.add({ targets: container, scale: 1, duration: 100 });
        });
        bg.on('pointerdown', callback);
        
        return container;
    }
}
