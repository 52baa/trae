
## 1. Architecture Design
```mermaid
graph TD
    A[HTML/CSS/JS] --> B[Game Engine]
    B --> C[Canvas Renderer]
    B --> D[Input Manager]
    B --> E[Game State Manager]
    C --> F[Scene Renderer]
    C --> G[Character Renderer]
    C --> H[Effect Renderer]
    D --> I[Keyboard Handler]
    E --> J[Player State]
    E --> K[Collision Detection]
    E --> L[Game Logic]
```

## 2. Technology Description
- **Frontend**: Vanilla JavaScript + HTML5 Canvas
- **Styling**: CSS3
- **Build Tool**: None (直接在浏览器运行)
- **架构**: 单文件应用，包含游戏引擎和渲染系统

## 3. File Structure
```
/workspace/
├── index.html          # 主页面
├── game.js             # 游戏核心逻辑
├── styles.css          # 样式文件
└── README.md           # 项目说明
```

## 4. Game Core Modules

### 4.1 Game Engine
```javascript
// 主游戏循环
class GameEngine {
  constructor(canvasId) { }
  start() { }
  update(deltaTime) { }
  render() { }
}
```

### 4.2 Player Character
```javascript
class Mech {
  constructor(x, y, color, controls) {
    this.x = x;
    this.y = y;
    this.health = 100;
    this.state = 'idle'; // idle, walk, attack, defend, hit
    this.facing = 1; // 1 or -1
  }
  
  move(direction) { }
  attack() { }
  defend() { }
  takeDamage(amount) { }
}
```

### 4.3 Input Manager
```javascript
class InputManager {
  constructor() {
    this.keys = {};
  }
  isKeyPressed(key) { }
  handleKeyDown(event) { }
  handleKeyUp(event) { }
}
```

## 5. Pixel Art Rendering
- 使用Canvas 2D API直接绘制像素风格图形
- 不使用外部图片素材，全部通过代码绘制
- 实现简单的动画系统(帧动画)
- 色彩限制在像素风格调色板

## 6. Game Mechanics
- **移动速度**: 5像素/帧
- **攻击距离**: 80像素
- **攻击伤害**: 15-25点(随机)
- **防御效果**: 减少70%伤害
- **攻击冷却**: 800ms
- **血量上限**: 100点

## 7. Controls
- **玩家1 (左侧红色机甲)**:
  - W/A/S/D: 上/左/下/右移动
  - J: 攻击
  - K: 防御
  
- **玩家2 (右侧蓝色机甲)**:
  - 方向键: 上/左/下/右移动
  - 1 (数字键): 攻击
  - 2 (数字键): 防御
