import Phaser from 'phaser';
import Cloud from '../entities/Cloud.js';
import Raindrop from '../entities/Raindrop.js';
import Plant from '../entities/Plant.js';
import Obstacle, { ObstacleType } from '../entities/Obstacle.js';

const LEVELS = {
    1: { plants: [{ x: 100, y: 650 }, { x: 380, y: 650 }], umbrellas: [{ x: 240, y: 400, direction: 1 }], windZones: [], steamVents: [] },
    2: { plants: [{ x: 80, y: 650 }, { x: 240, y: 650 }, { x: 400, y: 650 }], umbrellas: [{ x: 150, y: 350, direction: -1 }, { x: 330, y: 350, direction: 1 }], windZones: [{ x: 240, y: 500, windDirection: 1, windStrength: 100 }], steamVents: [] },
    3: { plants: [{ x: 60, y: 650 }, { x: 180, y: 650 }, { x: 300, y: 650 }, { x: 420, y: 650 }], umbrellas: [{ x: 120, y: 300, direction: 1 }, { x: 360, y: 300, direction: -1 }], windZones: [{ x: 180, y: 450, windDirection: -1, windStrength: 80 }, { x: 300, y: 550, windDirection: 1, windStrength: 120 }], steamVents: [{ x: 240, y: 580 }] },
    4: { plants: [{ x: 50, y: 680 }, { x: 150, y: 680 }, { x: 330, y: 680 }, { x: 430, y: 680 }], umbrellas: [{ x: 100, y: 350, direction: 1 }, { x: 380, y: 350, direction: -1 }, { x: 240, y: 500, direction: 1 }], windZones: [{ x: 240, y: 400, windDirection: 1, windStrength: 150 }], steamVents: [{ x: 240, y: 620 }] },
    5: { plants: [{ x: 60, y: 700 }, { x: 160, y: 700 }, { x: 260, y: 700 }, { x: 360, y: 700 }, { x: 430, y: 700 }], umbrellas: [{ x: 120, y: 300, direction: -1 }, { x: 280, y: 300, direction: 1 }, { x: 420, y: 400, direction: -1 }], windZones: [{ x: 180, y: 450, windDirection: 1, windStrength: 100 }, { x: 350, y: 550, windDirection: -1, windStrength: 100 }], steamVents: [{ x: 240, y: 580 }] }
};

export default class PlayScene extends Phaser.Scene {
    constructor() { super({ key: 'PlayScene' }); }

    init(data) { this.currentLevel = data.level || 1; this.gameState = 'playing'; }

    create() {
        this.width = this.scale.width; this.height = this.scale.height;
        this.raindrops = []; this.plants = []; this.obstacles = [];
        this.wateredCount = 0; this.totalPlants = 0;
        this.createBackground();
        this.loadLevel(this.currentLevel);
        this.createPlayer();
        this.createHUD();
        this.setupInput();
        this.createPauseButton();
        this.cameras.main.fadeIn(500);
    }

    createBackground() {
        const bg = this.add.graphics();
        for (let i = 0; i < 30; i++) {
            const t = i / 30;
            const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.HexStringToColor('#5DADE2'), Phaser.Display.Color.HexStringToColor('#AED6F1'), 30, i);
            bg.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
            bg.fillRect(0, (this.height / 30) * i, this.width, this.height / 30 + 1);
        }
        this.add.rectangle(this.width / 2, this.height * 0.85 + 30, this.width, 60, 0x8B4513);
        this.add.rectangle(this.width / 2, this.height * 0.85, this.width, 15, 0x228B22);
    }

    loadLevel(levelNum) {
        const ld = LEVELS[levelNum] || LEVELS[1];
        ld.plants.forEach(p => { const pl = new Plant(this, p.x, p.y); this.plants.push(pl); this.totalPlants++; });
        ld.umbrellas.forEach(u => { const um = new Obstacle(this, u.x, u.y, ObstacleType.UMBRELLA, { direction: u.direction }); this.obstacles.push(um); });
        ld.windZones.forEach(w => { const wz = new Obstacle(this, w.x, w.y, ObstacleType.WIND_ZONE, { windDirection: w.windDirection, windStrength: w.windStrength }); this.obstacles.push(wz); });
        ld.steamVents.forEach(s => { const sv = new Obstacle(this, s.x, s.y, ObstacleType.STEAM_VENT, { steamStrength: 200 }); this.obstacles.push(sv); });
    }

    createPlayer() { this.player = new Cloud(this, this.width / 2, this.height * 0.1); }

    createHUD() {
        const meterW = 150;
        this.waterMeterBg = this.add.rectangle(15 + meterW / 2, 20, meterW, 20, 0x333333);
        this.waterMeterBg.setStrokeStyle(2, 0xFFFFFF);
        this.waterMeterBg.setDepth(100);
        this.waterMeterFill = this.add.rectangle(18, 20, meterW - 6, 14, 0x4A90D9);
        this.waterMeterFill.setOrigin(0, 0.5);
        this.waterMeterFill.setDepth(101);
        this.add.text(175, 20, '💧', { fontSize: '20px' }).setOrigin(0, 0.5).setDepth(102);
        this.levelText = this.add.text(this.width - 15, 20, `Level ${this.currentLevel}`, { fontSize: '18px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFFFFF', stroke: '#333333', strokeThickness: 3 });
        this.levelText.setOrigin(1, 0.5);
        this.levelText.setDepth(102);
        this.plantsText = this.add.text(this.width - 15, 50, `🌱 ${this.wateredCount}/${this.totalPlants}`, { fontSize: '16px', fontFamily: 'Arial', color: '#FFFFFF', stroke: '#333333', strokeThickness: 2 });
        this.plantsText.setOrigin(1, 0.5);
        this.plantsText.setDepth(102);
    }

    updateHUD() {
        const wp = this.player.getWaterPercentage();
        this.waterMeterFill.width = (144 * wp) / 100;
        this.waterMeterFill.fillColor = wp < 20 ? 0xFF4444 : wp < 40 ? 0xFFAA44 : 0x4A90D9;
        this.plantsText.setText(`🌱 ${this.wateredCount}/${this.totalPlants}`);
    }

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.input.on('pointermove', (p) => {
            if (this.gameState !== 'playing') return;
            if (p.y < this.height * 0.4) {
                const diff = p.x - this.player.x;
                if (Math.abs(diff) > 10) this.player.setMovement(diff > 0 ? 'right' : 'left');
                else this.player.setMovement('stop');
            }
        });
        this.input.on('pointerdown', () => { if (this.gameState === 'playing') this.dropRaindrop(); });
    }

    dropRaindrop() {
        if (!this.player.useWater(5)) {
            this.tweens.add({ targets: this.waterMeterBg, alpha: 0.3, duration: 100, yoyo: true, repeat: 3 });
            const t = this.add.text(this.player.x, this.player.y + 50, '💧 No Water!', { fontSize: '18px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FF4444', stroke: '#FFF', strokeThickness: 2 });
            t.setOrigin(0.5);
            this.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
            return;
        }
        const pos = this.player.getDropPosition();
        let rd = this.raindrops.find(r => !r.isActive);
        if (rd) rd.init(pos.x, pos.y);
        else { rd = new Raindrop(this, pos.x, pos.y); this.raindrops.push(rd); }
        this.tweens.add({ targets: this.player, scaleY: 0.8, scaleX: 1.1, duration: 50, yoyo: true });
    }

    update() {
        if (this.gameState !== 'playing') return;
        if (this.cursors.left.isDown || this.keyA.isDown) this.player.setMovement('left');
        else if (this.cursors.right.isDown || this.keyD.isDown) this.player.setMovement('right');
        else if (!this.input.activePointer.isDown) this.player.setMovement('stop');
        this.raindrops.forEach(r => { if (r.isActive) r.update(); });
        this.checkCollisions();
        this.applyWindEffects();
        this.applySteamEffects();
        this.checkSteamVentRefill();
        this.obstacles.forEach(o => o.update());
        this.updateHUD();
        this.checkConditions();
    }

    checkCollisions() {
        this.raindrops.forEach(rd => {
            if (!rd.isActive || rd.hasWateredPlant) return;
            this.plants.forEach(pl => {
                if (pl.isWithered() && this.physics.overlap(rd, pl)) { pl.water(); rd.setWateredPlant(); this.wateredCount++; if (navigator.vibrate) navigator.vibrate(50); }
            });
            this.obstacles.forEach(ob => {
                if (ob.type === ObstacleType.UMBRELLA && this.physics.overlap(rd, ob)) {
                    rd.bounce(ob.direction, 0.5);
                }
            });
        });
    }

    applyWindEffects() {
        this.raindrops.forEach(rd => {
            if (!rd.isActive) return;
            this.obstacles.forEach(ob => {
                if (ob.type === ObstacleType.WIND_ZONE && ob.isPointInZone(rd.x, rd.y)) rd.applyWind(ob.getWindForce() * 0.02);
            });
        });
    }

    applySteamEffects() {
        this.raindrops.forEach(rd => {
            if (!rd.isActive) return;
            this.obstacles.forEach(ob => {
                if (ob.type === ObstacleType.STEAM_VENT && ob.isPointInZone(rd.x, rd.y)) rd.applySteam(ob.getSteamForce());
            });
        });
    }

    checkSteamVentRefill() {
        this.obstacles.forEach(ob => {
            if (ob.type === ObstacleType.STEAM_VENT && this.physics.overlap(this.player, ob)) {
                this.player.refillWater(10);
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    const sp = this.add.circle(this.player.x + Math.cos(angle) * 30, this.player.y + Math.sin(angle) * 20, 4, 0x87CEEB, 0.8);
                    this.tweens.add({ targets: sp, y: sp.y - 20, alpha: 0, duration: 400, onComplete: () => sp.destroy() });
                }
                const t = this.add.text(this.player.x, this.player.y - 40, '+10% 💧', { fontSize: '16px', fontFamily: 'Arial', fontStyle: 'bold', color: '#4A90D9', stroke: '#FFF', strokeThickness: 2 });
                t.setOrigin(0.5);
                this.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 800, onComplete: () => t.destroy() });
            }
        });
    }

    checkConditions() {
        if (this.wateredCount >= this.totalPlants) this.winGame();
        else if (this.player.isOutOfWater()) this.loseGame();
    }

    winGame() {
        this.gameState = 'won';
        const wp = this.player.getWaterPercentage();
        let stars = wp >= 50 ? 3 : wp >= 25 ? 2 : 1;
        this.time.delayedCall(500, () => { this.cameras.main.fade(500, 135, 206, 235); this.time.delayedCall(500, () => this.scene.start('LevelCompleteScene', { level: this.currentLevel, stars, waterRemaining: wp })); });
    }

    loseGame() {
        this.gameState = 'lost';
        this.time.delayedCall(500, () => { this.cameras.main.fade(500, 0, 0, 0); this.time.delayedCall(500, () => this.scene.start('GameOverScene', { level: this.currentLevel, wateredCount: this.wateredCount, totalPlants: this.totalPlants })); });
    }

    createPauseButton() {
        const btn = this.add.text(this.width - 30, 70, '⏸', { fontSize: '28px' });
        btn.setOrigin(0.5); btn.setDepth(100); btn.setInteractive({ useHandCursor: true });
        btn.on('pointerover', () => btn.setScale(1.2));
        btn.on('pointerout', () => btn.setScale(1));
        btn.on('pointerdown', () => this.showPauseMenu());
    }

    showPauseMenu() {
        this.gameState = 'paused';
        const ov = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, 0x000000, 0.7);
        ov.setDepth(200); ov.setInteractive();
        const mn = this.add.container(this.width / 2, this.height / 2);
        mn.setDepth(201);
        const bg = this.add.rectangle(0, 0, 250, 200, 0xFFFFFF);
        bg.setStrokeStyle(4, 0x4A90D9);
        const tl = this.add.text(0, -70, '⏸ PAUSED', { fontSize: '28px', fontFamily: 'Arial', fontStyle: 'bold', color: '#333' });
        tl.setOrigin(0.5);
        this.addMenuBtn(mn, 0, -20, '▶ Resume', () => { this.gameState = 'playing'; this.tweens.add({ targets: mn, scale: 0, alpha: 0, duration: 200, onComplete: () => { ov.destroy(); mn.destroy(); } }); }, 0x32CD32);
        this.addMenuBtn(mn, 0, 30, '🔄 Restart', () => { this.cameras.main.fade(300, 135, 206, 235); this.time.delayedCall(300, () => this.scene.restart({ level: this.currentLevel })); }, 0xFFA500);
        this.addMenuBtn(mn, 0, 80, '🏠 Main Menu', () => { this.cameras.main.fade(300, 135, 206, 235); this.time.delayedCall(300, () => this.scene.start('MenuScene')); }, 0x808080);
        mn.add([bg, tl]);
        mn.setScale(0);
        this.tweens.add({ targets: mn, scale: 1, duration: 300, ease: 'Back.easeOut' });
    }

    addMenuBtn(parent, x, y, text, cb, color) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 150, 35, color);
        bg.setInteractive({ useHandCursor: true });
        const l = this.add.text(0, 0, text, { fontSize: '16px', fontFamily: 'Arial', fontStyle: 'bold', color: '#FFF' });
        l.setOrigin(0.5);
        c.add([bg, l]);
        bg.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.1, duration: 100 }));
        bg.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 100 }));
        bg.on('pointerdown', cb);
        parent.add(c);
    }
}
