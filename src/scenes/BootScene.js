import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        const bgBar = this.add.rectangle(width / 2, height / 2 + 50, 300, 20, 0x333333);
        bgBar.setOrigin(0.5);
        const progressBar = this.add.rectangle(width / 2 - 150, height / 2 + 50, 0, 16, 0x4A90D9);
        progressBar.setOrigin(0, 0.5);
        const loadingText = this.add.text(width / 2, height / 2, 'Loading...', { fontSize: '20px', fontFamily: 'Arial', color: '#FFFFFF', stroke: '#333333', strokeThickness: 3 });
        loadingText.setOrigin(0.5);
        this.load.on('progress', (value) => progressBar.width = 290 * value);
        this.load.on('complete', () => { loadingText.setText('Ready!'); this.time.delayedCall(500, () => this.scene.start('MenuScene')); });
        this.generateAssets();
    }

    generateAssets() {
        let g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xFFFFFF, 1); g.fillEllipse(50, 50, 70, 50); g.fillCircle(25, 45, 20); g.fillCircle(75, 45, 20); g.fillCircle(50, 30, 18);
        g.generateTexture('cloud', 100, 70); g.destroy();
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x4A90D9, 1); g.fillCircle(8, 8, 8); g.fillStyle(0x87CEEB, 1); g.fillCircle(5, 5, 3);
        g.generateTexture('raindrop', 16, 16); g.destroy();
        this.load.emit('complete');
    }
}
