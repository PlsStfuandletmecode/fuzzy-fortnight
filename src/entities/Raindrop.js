import Phaser from 'phaser';

export default class Raindrop extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'raindrop');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setCircle(6, 0, 0);
        this.body.setGravityY(400);
        this.setDepth(5);
        this.isActive = true;
        this.hasWateredPlant = false;
        this.bounceCount = 0;
        this.generateTexture();
    }

    generateTexture() {
        if (!this.scene.textures.exists('raindrop')) {
            const g = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x4A90D9, 1);
            g.fillCircle(8, 8, 8);
            g.fillStyle(0x87CEEB, 1);
            g.fillCircle(5, 5, 3);
            g.generateTexture('raindrop', 16, 16);
            g.destroy();
            this.setTexture('raindrop');
        }
    }

    init(x, y) {
        this.setPosition(x, y);
        this.setVelocity(0, 100);
        this.isActive = true;
        this.hasWateredPlant = false;
        this.bounceCount = 0;
        this.setAlpha(1);
        this.setVisible(true);
    }

    update() {
        if (this.y > this.scene.scale.height + 50) { this.setActive(false); this.setVisible(false); }
        if (this.x < -50 || this.x > this.scene.scale.width + 50) { this.setActive(false); this.setVisible(false); }
    }

    applyWind(force) { this.body.setVelocityX(this.body.velocity.x + force); }
    applySteam(force) { this.body.setVelocityY(this.body.velocity.y - force); }
    bounce(normalX, bounce = 0.6) {
        if (this.bounceCount < 3) {
            this.body.setVelocityX(this.body.velocity.x * -bounce + normalX * 100);
            this.body.setVelocityY(-200);
            this.bounceCount++;
            return true;
        }
        return false;
    }

    setWateredPlant() { this.hasWateredPlant = true; this.setActive(false); this.setVisible(false); }
}
