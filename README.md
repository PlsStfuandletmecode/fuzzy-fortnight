# ☁️ Nimbus: The Rainmaker

A 2D casual physics puzzle game where you control a cloud (Nimbus) and water withered plants to bring them back to life!

## 🎮 Game Features

- **5 Progressive Levels** with increasing difficulty
- **Physics-based gameplay** using Phaser 3 Arcade Physics
- **Obstacles**: Umbrellas (bounce raindrops), Wind Zones (deflect raindrops), Steam Vents (refill water)
- **Star Rating System** based on remaining water
- **Responsive Design** - works on desktop browsers and mobile devices
- **Touch/Mouse/Keyboard Controls**

## 🛠 Tech Stack

- **Game Engine**: Phaser 3.60.0
- **Bundler**: Vite 5
- **Mobile Wrapper**: Capacitor 6
- **Platforms**: Web (Browser), Android APK

## 📁 Project Structure

```
nimbus-rainmaker/
├── src/
│   ├── main.js              # Vite entry point
│   ├── game.js              # Phaser game configuration
│   ├── entities/
│   │   ├── Cloud.js         # Player character
│   │   ├── Raindrop.js      # Water projectiles
│   │   ├── Plant.js         # Withered/Bloomed plants
│   │   └── Obstacle.js      # Umbrellas, Wind, Steam vents
│   └── scenes/
│       ├── BootScene.js     # Loading screen
│       ├── MenuScene.js     # Main menu
│       ├── PlayScene.js     # Core gameplay
│       ├── GameOverScene.js # Out of water screen
│       └── LevelCompleteScene.js # Victory screen
├── android/                  # Capacitor Android project
├── dist/                     # Built web assets
├── index.html
├── package.json
├── vite.config.js
└── capacitor.config.json
```

## 🚀 Quick Start Commands

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run Development Server
```bash
npm run dev
```
Open http://localhost:3000 in your browser.

### Step 3: Build for Production
```bash
npm run build
```

## 📱 Android Deployment Commands

### Initialize Capacitor (First time only)
```bash
npm install -D typescript
npx cap init NimbusGame com.nimbus.rainmaker --web-dir=dist
npx cap add android
```

### Sync Web Assets to Android
```bash
npm run build
npx cap sync android
```

### Build Debug APK
```bash
cd android
./gradlew assembleDebug
```

The APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

### Build Release APK
```bash
cd android
./gradlew assembleRelease
```

## 🎮 How to Play

### Controls
- **Move**: Drag mouse/touch horizontally OR use Arrow keys (←/→) or A/D keys
- **Drop Rain**: Tap/click anywhere OR press Spacebar
- **Pause**: Click the ⏸ button

### Objective
- Move Nimbus (the cloud) to position above withered plants
- Drop raindrops to water all plants and turn them green
- Don't run out of water!

### Hazards & Power-ups
| Element | Effect |
|---------|--------|
| ☂️ Umbrella | Bounces raindrops away |
| 💨 Wind Zone | Pushes raindrops horizontally |
| ♨️ Steam Vent | Pushes raindrops up AND refills your water meter! |

### Win Condition
- Water ALL plants before running out of water

### Lose Condition
- Water meter reaches 0 before all plants are watered

### Star Rating
- ⭐⭐⭐ = 50%+ water remaining
- ⭐⭐ = 25%+ water remaining
- ⭐ = Level completed

## 🎨 Visual Assets

All graphics are procedurally generated using Phaser's built-in graphics API:
- ☁️ Cloud (white fluffy ellipse)
- 💧 Raindrop (blue teardrop)
- 🌱 Withered Plant (brown triangle with sad face)
- 🌸 Bloomed Plant (green with pink flower and happy face)
- ☂️ Umbrella (red semi-circle)
- 💨 Wind Zone (semi-transparent with arrows)
- ♨️ Steam Vent (grate with rising steam)

## 🔧 Configuration

### Adjust Screen Size
Edit `src/game.js`:
```javascript
scale: {
    width: 480,   // Game width in pixels
    height: 800,  // Game height in pixels
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
}
```

### Add New Levels
Edit the `LEVELS` object in `src/scenes/PlayScene.js`:
```javascript
const LEVELS = {
    6: {
        plants: [{ x: 100, y: 650 }],
        umbrellas: [],
        windZones: [],
        steamVents: []
    }
};
```

### Customize Physics
Edit `src/game.js`:
```javascript
physics: {
    arcade: {
        gravity: { y: 300 }  // Adjust raindrop fall speed
    }
}
```

## 📋 Requirements

- Node.js 16+ 
- npm 8+
- For Android builds: JDK 17+ and Android SDK

## 🌐 Web Deployment

The `dist/` folder contains the production build. Deploy to any static hosting:
- GitHub Pages
- Netlify
- Vercel
- Firebase Hosting

## 📲 Play Store Deployment

1. Create a Google Play Developer account
2. Build a release APK:
   ```bash
   cd android && ./gradlew assembleRelease
   ```
3. Sign the APK with your keystore
4. Upload to Google Play Console

## 📄 License

This project is open source for educational purposes.

---

Made with ☁️ and 💧
