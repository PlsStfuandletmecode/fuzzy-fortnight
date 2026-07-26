import Phaser from 'phaser';

export default class Cloud extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'cloud');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setCircle(40, 0, 10);
        this.setImmovable(true);
        this.body.setAllowGravity(false);
        this.setDepth(10);
        this.speed = 350;
        this.isMovingLeft = false;
        this.isMovingRight = false;
        this.maxWater = 100;
        this.currentWater = 100;
        this.generateTexture();
    }

    generateTexture() {
        if (!this.scene.textures.exists('cloud')) {
            const g = this.scene.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0xFFFFFF, 1);
            g.fillEllipse(50, 50, 70, 50);
            g.fillCircle(25, 45, 20);
            g.fillCircle(75, 45, 20);
            g.fillCircle(50, 30, 18);
            g.generateTexture('cloud', 100, 70);
            g.destroy();
            this.setTexture('cloud');
        }
    }

    update() {
        if (this.isMovingLeft) this.body.setVelocityX(-this.speed);
        else if (this.isMovingRight) this.body.setVelocityX(this.speed);
        else this.body.setVelocityX(this.body.velocity.x * 0.9);
        this.x = Phaser.Math.Clamp(this.x, 50, this.scene.scale.width - 50);
        this.y = Phaser.Math.Clamp(this.y, 40, this.scene.scale.height * 0.2);
    }

    setMovement(direction) {
        if (direction === 'left') { this.isMovingLeft = true; this.isMovingRight = false; }
        else if (direction === 'right') { this.isMovingLeft = false; this.isMovingRight = true; }
        else { this.isMovingLeft = false; this.isMovingRight = false; }
    }

    getWaterPercentage() { return (this.currentWater / this.maxWater) * 100; }
    useWater(amount = 5) { if (this.currentWater >= amount) { this.currentWater -= amount; return true; } return false; }
    refillWater(amount) { this.currentWater = Math.min(this.currentWater + amount, this.maxWater); }
    isOutOfWater() { return this.currentWater <= 0; }
    getDropPosition() { return { x: this.x, y: this.y + this.displayHeight / 2 + 10 }; }
}
