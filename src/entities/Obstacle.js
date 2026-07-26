import Phaser from 'phaser';

export const ObstacleType = { UMBRELLA: 'umbrella', WIND_ZONE: 'windZone', STEAM_VENT: 'steamVent' };

export default class Obstacle extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type, options = {}) {
        super(scene, x, y, `obstacle_${type}`);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.type = type;
        this.setDepth(2);
        this.generateTextures();
        this.setTexture(`obstacle_${type}`);
        this.setImmovable(true);
        this.body.setAllowGravity(false);
        this.setupTypeSpecific(options);
    }

    setupTypeSpecific(options) {
        switch (this.type) {
            case ObstacleType.UMBRELLA:
                this.body.setSize(80, 40);
                this.direction = options.direction || 1;
                break;
            case ObstacleType.WIND_ZONE:
                this.body.setSize(100, 60);
                this.setSize(100, 60);
                this.windDirection = options.windDirection || 1;
                this.windStrength = options.windStrength || 150;
                this.setAlpha(0.3);
                break;
            case ObstacleType.STEAM_VENT:
                this.body.setSize(40, 100);
                this.setSize(40, 100);
                this.steamStrength = options.steamStrength || 200;
                break;
        }
    }

    generateTextures() {
        if (!this.scene.textures.exists('obstacle_umbrella')) {
            const g1 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g1.fillStyle(0x8B4513, 1);
            g1.fillRect(37, 30, 6, 50);
            g1.fillStyle(0xDC143C, 1);
            g1.fillEllipse(40, 25, 80, 40);
            g1.fillStyle(0xFFFFFF, 0.3);
            g1.fillEllipse(25, 25, 20, 35);
            g1.fillEllipse(55, 25, 20, 35);
            g1.generateTexture('obstacle_umbrella', 80, 80);
            g1.destroy();
        }
        if (!this.scene.textures.exists('obstacle_windZone')) {
            const g2 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g2.fillStyle(0x808080, 0.2);
            g2.fillRect(0, 0, 100, 60);
            g2.fillStyle(0x606060, 0.5);
            for (let i = 0; i < 3; i++) {
                g2.fillRect(10 + i * 30, 25, 20, 10);
                g2.fillTriangle(35 + i * 30, 20, 35 + i * 30, 40, 45 + i * 30, 30);
            }
            g2.generateTexture('obstacle_windZone', 100, 60);
            g2.destroy();
        }
        if (!this.scene.textures.exists('obstacle_steamVent')) {
            const g3 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g3.fillStyle(0x555555, 1);
            g3.fillRect(5, 70, 30, 30);
            g3.fillStyle(0xCCCCCC, 0.6);
            for (let i = 0; i < 5; i++) g3.fillCircle(20, 60 - i * 12, 8 - i);
            g3.generateTexture('obstacle_steamVent', 40, 100);
            g3.destroy();
        }
    }

    getWindForce() { return this.type === ObstacleType.WIND_ZONE ? this.windDirection * this.windStrength : 0; }
    getSteamForce() { return this.type === ObstacleType.STEAM_VENT ? this.steamStrength : 0; }
    isPointInZone(x, y) { return this.getBounds().contains(x, y); }
    getBounceDirection() { return { x: this.direction * 100, y: -200 }; }
}
