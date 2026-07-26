import Phaser from 'phaser';

export default class LevelCompleteScene extends Phaser.Scene {
    constructor() { super({ key: 'LevelCompleteScene' }); }
    init(data) { this.level = data.level || 1; this.stars = data.stars || 1; this.waterRemaining = data.waterRemaining || 0; }

    create() {
        const width = this.scale.width, height = this.scale.height;
        this.add.rectangle(width / 2, height / 2, width, height, 0x87CEEB, 0.1);
        const colors = [0xFFD700, 0xFF69B4, 0x87CEEB, 0x32CD32, 0xFFA500];
        for (let i = 0; i < 50; i++) {
            const p = this.add.star(Phaser.Math.Between(0, width), -20, 5, 3, Phaser.Math.Between(5, 10), Phaser.Math.Rnd.pick(colors));
            this.time.delayedCall(i * 50, () => this.tweens.add({ targets: p, y: height + 50, x: p.x + Phaser.Math.Between(-100, 100), alpha: 0, duration: Phaser.Math.Between(3000, 5000), onComplete: () => p.destroy() }));
        }
        this.add.text(width / 2, height * 0.12, '🎉 Level Complete! 🎉', { fontSize: '32px', fontFamily: 'Arial', fontStyle: 'bold', color: '#32CD32', stroke: '#FFF', strokeThickness: 4 }).setOrigin(0.5);
        this.createStars(width, height);
        const st = this.add.container(width / 2, height * 0.5);
        st.add([this.add.text(0, -25, `Level ${this.level} Cleared!`, { fontSize: '24px', fontStyle: 'bold', color: '#FFF', stroke: '#333', strokeThickness: 2 }).setOrigin(0.5)]);
        st.add([this.add.text(0, 15, `Water Remaining: ${Math.round(this.waterRemaining)}%`, { fontSize: '20px', color: '#4A90D9' }).setOrigin(0.5)]);
        st.add([this.add.text(0, 50, this.stars === 3 ? '🌟 Perfect! 🌟' : this.stars === 2 ? '⭐ Great! ⭐' : '👍 Good! 👍', { fontSize: '22px', color: '#FFD700' }).setOrigin(0.5)]);
        st.setAlpha(0); this.tweens.add({ targets: st, alpha: 1, duration: 500, delay: 1200 });
        this.addBtn(width / 2, height * 0.75, '▶ Next Level', () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('PlayScene', { level: this.level + 1 > 5 ? 1 : this.level + 1 })); }, 0x32CD32);
        this.addBtn(width / 2 - 110, height * 0.83, '🔄 Replay', () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('PlayScene', { level: this.level })); }, 0xFFA500);
        this.addBtn(width / 2 + 110, height * 0.83, '🏠 Menu', () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('MenuScene')); }, 0x808080);
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        this.cameras.main.fadeIn(500);
    }

    createStars(width, height) {
        for (let i = 0; i < 3; i++) {
            const sx = width / 2 + (i - 1) * 70;
            const st = this.add.polygon(sx, height * 0.32, this.getStarPts(0, 0, 5, 25, 12), i < this.stars ? 0xFFD700 : 0xCCCCCC);
            this.time.delayedCall(800 + i * 300, () => { if (i < this.stars) this.tweens.add({ targets: st, scale: 1.5, duration: 200, yoyo: true, ease: 'Back.easeOut' }); });
        }
    }

    getStarPts(cx, cy, spikes, outer, inner) {
        const pts = []; const step = Math.PI / spikes;
        for (let i = 0; i < 2 * spikes; i++) {
            const r = i % 2 === 0 ? outer : inner; const a = i * step - Math.PI / 2;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
        return pts;
    }

    addBtn(x, y, text, cb, color) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 180, 45, color);
        bg.setInteractive({ useHandCursor: true });
        const l = this.add.text(0, 0, text, { fontSize: '18px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFF' });
        l.setOrigin(0.5);
        c.add([bg, l]);
        bg.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.1, duration: 100 }));
        bg.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 100 }));
        bg.on('pointerdown', cb);
        c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 300, delay: 1500 });
    }
}
