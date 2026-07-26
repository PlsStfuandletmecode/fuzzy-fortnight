import Phaser from 'phaser';

export const PlantState = { WITHERED: 'withered', WATERING: 'watering', BLOOMED: 'bloomed' };

export default class Plant extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'witheredPlant');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setImmovable(true);
        this.body.setAllowGravity(false);
        this.setDepth(3);
        this.state = PlantState.WITHERED;
        this.generateTextures();
        this.setTexture('witheredPlant');
    }

    generateTextures() {
        if (!this.scene.textures.exists('witheredPlant')) {
            const g1 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g1.fillStyle(0x8B4513, 1);
            g1.fillRect(18, 50, 14, 15);
            g1.fillStyle(0x9E7B5A, 1);
            g1.fillTriangle(25, 50, 10, 15, 40, 15);
            g1.fillStyle(0x7A6B5A, 1);
            g1.fillCircle(15, 20, 5);
            g1.fillCircle(35, 18, 4);
            g1.fillStyle(0x654321, 1);
            g1.fillCircle(20, 35, 2);
            g1.fillCircle(30, 35, 2);
            g1.generateTexture('witheredPlant', 50, 65);
            g1.destroy();
        }
        if (!this.scene.textures.exists('bloomedPlant')) {
            const g2 = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g2.fillStyle(0x8B4513, 1);
            g2.fillRect(18, 50, 14, 15);
            g2.fillStyle(0x228B22, 1);
            g2.fillRect(22, 25, 6, 30);
            g2.fillStyle(0x32CD32, 1);
            g2.fillEllipse(12, 40, 15, 8);
            g2.fillEllipse(38, 35, 15, 8);
            g2.fillStyle(0xFF69B4, 1);
            g2.fillCircle(25, 15, 8);
            g2.fillStyle(0xFFB6C1, 1);
            g2.fillCircle(18, 10, 5);
            g2.fillCircle(32, 10, 5);
            g2.fillCircle(25, 5, 5);
            g2.fillStyle(0xFFD700, 1);
            g2.fillCircle(25, 15, 3);
            g2.generateTexture('bloomedPlant', 50, 65);
            g2.destroy();
        }
    }

    isWithered() { return this.state === PlantState.WITHERED; }
    isBloomed() { return this.state === PlantState.BLOOMED; }

    water() {
        if (this.state !== PlantState.WITHERED) return;
        this.state = PlantState.WATERING;
        for (let i = 0; i < 8; i++) {
            const d = this.scene.add.circle(this.x + Phaser.Math.Between(-15, 15), this.y - 30, Phaser.Math.Between(3, 6), 0x4A90D9, 0.8);
            this.scene.tweens.add({ targets: d, y: this.y - 50, alpha: 0, duration: 500, onComplete: () => d.destroy() });
        }
        this.scene.tweens.add({ targets: this, scaleX: 1.2, scaleY: 1.2, duration: 200, yoyo: true, onComplete: () => this.bloom() });
    }

    bloom() {
        this.state = PlantState.BLOOMED;
        this.setTexture('bloomedPlant');
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const sp = this.scene.add.star(this.x + Math.cos(angle) * 20, this.y - 30 + Math.sin(angle) * 20, 5, 3, 6, 0xFFD700);
            this.scene.tweens.add({ targets: sp, x: this.x + Math.cos(angle) * 50, y: this.y - 30 + Math.sin(angle) * 50, alpha: 0, duration: 600, onComplete: () => sp.destroy() });
        }
    }
}
