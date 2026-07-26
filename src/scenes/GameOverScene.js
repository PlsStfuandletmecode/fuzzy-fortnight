import Phaser from 'phaser';

export default class GameOverScene extends Phaser.Scene {
    constructor() { super({ key: 'GameOverScene' }); }
    init(data) { this.level = data.level || 1; this.wateredCount = data.wateredCount || 0; this.totalPlants = data.totalPlants || 1; }

    create() {
        const width = this.scale.width, height = this.scale.height;
        this.add.rectangle(width / 2, height / 2, width, height, 0x000033, 0.9);
        for (let i = 0; i < 15; i++) {
            const d = this.add.circle(Phaser.Math.Between(50, width - 50), -20, Phaser.Math.Between(4, 8), 0x4A90D9, 0.6);
            this.time.delayedCall(i * 200, () => this.tweens.add({ targets: d, y: height + 50, duration: Phaser.Math.Between(2000, 4000), ease: 'Quad.easeIn', repeat: -1 }));
        }
        this.add.text(width / 2, height * 0.25, '💧 Out of Water! 💧', { fontSize: '36px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FF6B6B', stroke: '#FFF', strokeThickness: 4 }).setOrigin(0.5);
        const st = this.add.container(width / 2, height * 0.4);
        st.add([this.add.text(0, -20, `Level Reached: ${this.level}`, { fontSize: '22px', color: '#FFF' }).setOrigin(0.5)]);
        st.add([this.add.text(0, 20, `Plants Watered: ${this.wateredCount}/${this.totalPlants}`, { fontSize: '22px', color: '#FFF' }).setOrigin(0.5)]);
        st.add([this.add.text(0, 70, "Don't give up! 🌱", { fontSize: '18px', fontStyle: 'italic', color: '#87CEEB' }).setOrigin(0.5)]);
        st.setAlpha(0); this.tweens.add({ targets: st, alpha: 1, duration: 500, delay: 300 });
        this.addBtn(width / 2, height * 0.7, '🔄 Try Again', () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('PlayScene', { level: this.level })); }, 0x4A90D9);
        this.addBtn(width / 2, height * 0.78, '🏠 Main Menu', () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('MenuScene')); }, 0x808080);
        this.cameras.main.fadeIn(500);
    }

    addBtn(x, y, text, cb, color) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 200, 50, color);
        bg.setInteractive({ useHandCursor: true });
        const l = this.add.text(0, 0, text, { fontSize: '20px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFF' });
        l.setOrigin(0.5);
        c.add([bg, l]);
        bg.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.1, duration: 100 }));
        bg.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 100 }));
        bg.on('pointerdown', cb);
        c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 300, delay: 600 });
    }
}
