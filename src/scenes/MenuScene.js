import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() { super({ key: 'MenuScene' }); }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        this.createBackground(width, height);
        this.createTitle(width, height);
        this.createButtons(width, height);
        this.createInstructions(width, height);
    }

    createBackground(width, height) {
        const bg = this.add.graphics();
        for (let i = 0; i < 20; i++) {
            const t = i / 20;
            const c = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.HexStringToColor('#87CEEB'),
                Phaser.Display.Color.HexStringToColor('#E0F6FF'), 20, i);
            bg.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
            bg.fillRect(0, (height / 20) * i, width, height / 20 + 1);
        }
        const sun = this.add.circle(width - 80, 100, 40, 0xFFDD44);
        this.add.circle(width - 80, 100, 60, 0xFFD700, 0.3);
        const groundY = height * 0.85;
        this.add.rectangle(width / 2, groundY + 25, width, 50, 0x228B22);
        this.add.rectangle(width / 2, groundY, width, 10, 0x32CD32);
        for (let i = 0; i < width; i += 15) {
            const b = this.add.triangle(i + Phaser.Math.Between(0, 10), groundY, 3, 0, 0, Phaser.Math.Between(10, 25), 6, Phaser.Math.Between(10, 25), 0x32CD32);
            this.tweens.add({ targets: b, angle: { from: -5, to: 5 }, duration: Phaser.Math.Between(1000, 2000), yoyo: true, repeat: -1 });
        }
        for (let i = 0; i < 5; i++) {
            const c = this.add.graphics();
            c.fillStyle(0xFFFFFF, 0.8); c.fillEllipse(0, 0, 80, 40); c.fillCircle(-25, -5, 20); c.fillCircle(25, -5, 20);
            c.setPosition(Phaser.Math.Between(50, width - 50), Phaser.Math.Between(150, 400));
            this.tweens.add({ targets: c, x: c.x + Phaser.Math.Between(-50, 50), duration: Phaser.Math.Between(3000, 6000), yoyo: true, repeat: -1 });
        }
    }

    createTitle(width, height) {
        const shadow = this.add.text(width / 2 + 3, 80 + 3, '☁️ Nimbus ☁️', { fontSize: '48px', fontFamily: 'Arial', fontStyle: 'bold', color: '#333333' });
        shadow.setOrigin(0.5);
        const title = this.add.text(width / 2, 80, '☁️ Nimbus ☁️', { fontSize: '48px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFFFFF', stroke: '#4A90D9', strokeThickness: 6 });
        title.setOrigin(0.5);
        const sub = this.add.text(width / 2, 135, 'The Rainmaker', { fontSize: '24px', fontFamily: 'Georgia', fontStyle: 'italic', color: '#4A90D9' });
        sub.setOrigin(0.5);
        this.tweens.add({ targets: [title, shadow], y: '+=5', duration: 2000, yoyo: true, repeat: -1 });
    }

    createButtons(width, height) {
        this.createButton(width / 2, height * 0.55, '▶  PLAY', () => {
            this.cameras.main.fade(500, 135, 206, 235);
            this.time.delayedCall(500, () => this.scene.start('PlayScene', { level: 1 }));
        }, 0x32CD32);
        this.createButton(width / 2, height * 0.65, '⚙  SETTINGS', () => {}, 0x808080);
    }

    createButton(x, y, text, callback, color) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 200, 50, color);
        bg.setInteractive({ useHandCursor: true });
        const l = this.add.text(0, 0, text, { fontSize: '22px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFFFFF' });
        l.setOrigin(0.5);
        c.add([bg, l]);
        bg.on('pointerover', () => { this.tweens.add({ targets: c, scale: 1.1, duration: 100 }); });
        bg.on('pointerout', () => { this.tweens.add({ targets: c, scale: 1, duration: 100 }); });
        bg.on('pointerdown', callback);
        return c;
    }

    createInstructions(width, height) {
        this.add.text(width / 2, height * 0.78, '💧 Drag or Arrow Keys to move\n👆 Tap to drop raindrops\n🌱 Water all plants to win!', {
            fontSize: '16px', fontFamily: 'Arial', color: '#666666', align: 'center', lineSpacing: 8
        }).setOrigin(0.5);
    }
}
