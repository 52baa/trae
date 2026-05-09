
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

class InputManager {
  constructor() {
    this.keys = {};
    window.addEventListener('keydown', (e) =&gt; {
      this.keys[e.key.toLowerCase()] = true;
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) =&gt; {
      this.keys[e.key.toLowerCase()] = false;
      this.keys[e.code] = false;
    });
  }
  
  isKeyPressed(key) {
    return this.keys[key.toLowerCase()] || this.keys[key];
  }
}

class Mech {
  constructor(x, y, colors, controls) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.colors = colors;
    this.controls = controls;
    this.health = 100;
    this.maxHealth = 100;
    this.state = 'idle';
    this.facing = controls === 'player1' ? 1 : -1;
    this.width = 48;
    this.height = 64;
    this.speed = 5;
    this.attackCooldown = 0;
    this.attackRange = 80;
    this.isDefending = false;
    this.hitFlash = 0;
    this.animFrame = 0;
    this.animTimer = 0;
  }
  
  update(input, enemy) {
    if (this.hitFlash &gt; 0) this.hitFlash--;
    if (this.attackCooldown &gt; 0) this.attackCooldown--;
    
    this.animTimer++;
    if (this.animTimer &gt; 8) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }
    
    let moving = false;
    if (!this.isDefending &amp;&amp; this.state !== 'attack') {
      if (input.isKeyPressed(this.controls.left)) {
        this.x -= this.speed;
        this.facing = -1;
        moving = true;
      }
      if (input.isKeyPressed(this.controls.right)) {
        this.x += this.speed;
        this.facing = 1;
        moving = true;
      }
      if (input.isKeyPressed(this.controls.up)) {
        this.y -= this.speed;
        moving = true;
      }
      if (input.isKeyPressed(this.controls.down)) {
        this.y += this.speed;
        moving = true;
      }
    }
    
    this.x = Math.max(20, Math.min(canvas.width - 20 - this.width, this.x));
    this.y = Math.max(200, Math.min(canvas.height - 100 - this.height, this.y));
    
    if (input.isKeyPressed(this.controls.attack) &amp;&amp; this.attackCooldown === 0 &amp;&amp; !this.isDefending) {
      this.state = 'attack';
      this.attackCooldown = 48;
      setTimeout(() =&gt; {
        this.state = 'idle';
      }, 300);
      
      const dist = Math.abs(this.x - enemy.x);
      if (dist &lt; this.attackRange) {
        const dx = enemy.x - this.x;
        if ((dx &gt; 0 &amp;&amp; this.facing &gt; 0) || (dx &lt; 0 &amp;&amp; this.facing &lt; 0)) {
          const damage = Math.floor(Math.random() * 11) + 15;
          enemy.takeDamage(damage);
        }
      }
    }
    
    if (input.isKeyPressed(this.controls.defend)) {
      this.isDefending = true;
      this.state = 'defend';
    } else {
      this.isDefending = false;
      if (this.state === 'defend') this.state = 'idle';
    }
    
    if (moving &amp;&amp; this.state === 'idle') {
      this.state = 'walk';
    } else if (!moving &amp;&amp; this.state === 'walk') {
      this.state = 'idle';
    }
  }
  
  takeDamage(amount) {
    if (this.isDefending) {
      amount = Math.floor(amount * 0.3);
    }
    this.health -= amount;
    if (this.health &lt; 0) this.health = 0;
    this.hitFlash = 10;
    this.state = 'hit';
    setTimeout(() =&gt; {
      if (this.state === 'hit') this.state = 'idle';
    }, 200);
  }
  
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x + this.width/2, this.y + this.height/2);
    ctx.scale(this.facing, 1);
    
    if (this.hitFlash &gt; 0 &amp;&amp; this.hitFlash % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    
    this.drawMech(ctx);
    
    if (this.isDefending) {
      ctx.strokeStyle = this.colors.shield;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = this.colors.shield + '30';
      ctx.fill();
    }
    
    if (this.state === 'attack') {
      this.drawAttackEffect(ctx);
    }
    
    ctx.restore();
  }
  
  drawMech(ctx) {
    const bounce = this.state === 'walk' ? Math.sin(this.animFrame * Math.PI / 2) * 2 : 0;
    
    ctx.fillStyle = this.colors.body;
    this.drawPixelRect(ctx, -16, -20 + bounce, 32, 40);
    
    ctx.fillStyle = this.colors.secondary;
    this.drawPixelRect(ctx, -12, -36 + bounce, 24, 20);
    
    ctx.fillStyle = this.colors.highlight;
    this.drawPixelRect(ctx, -8, -32 + bounce, 4, 4);
    this.drawPixelRect(ctx, 4, -32 + bounce, 4, 4);
    
    ctx.fillStyle = this.colors.body;
    if (this.state === 'attack') {
      this.drawPixelRect(ctx, 16, -16 + bounce, 24, 12);
      this.drawPixelRect(ctx, 36, -20 + bounce, 12, 20);
    } else {
      this.drawPixelRect(ctx, 16, -16 + bounce, 12, 24);
    }
    this.drawPixelRect(ctx, -28, -16 + bounce, 12, 24);
    
    const legOffset = this.state === 'walk' ? Math.sin(this.animFrame * Math.PI / 2) * 4 : 0;
    this.drawPixelRect(ctx, -12, 20 + bounce, 10, 24);
    this.drawPixelRect(ctx, 2, 20 + bounce, 10, 24);
    
    ctx.fillStyle = this.colors.secondary;
    this.drawPixelRect(ctx, -14, 40 + bounce, 14, 8);
    this.drawPixelRect(ctx, 0, 40 + bounce, 14, 8);
  }
  
  drawAttackEffect(ctx) {
    ctx.fillStyle = this.colors.attack;
    ctx.globalAlpha = 0.8;
    
    const pulse = Math.sin(Date.now() / 100) * 5;
    this.drawPixelRect(ctx, 40 + pulse, -24, 20, 8);
    this.drawPixelRect(ctx, 50 + pulse, -28, 20, 8);
    this.drawPixelRect(ctx, 60 + pulse, -20, 20, 8);
  }
  
  drawPixelRect(ctx, x, y, w, h) {
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }
}

class Game {
  constructor() {
    this.input = new InputManager();
    this.gameOver = false;
    this.winner = null;
    
    this.player1 = new Mech(150, 320, {
      body: '#e63946',
      secondary: '#9d0208',
      highlight: '#ffd166',
      shield: '#ffd700',
      attack: '#ff6b6b'
    }, {
      left: 'a',
      right: 'd',
      up: 'w',
      down: 's',
      attack: 'j',
      defend: 'k'
    });
    
    this.player2 = new Mech(600, 320, {
      body: '#457b9d',
      secondary: '#1d3557',
      highlight: '#a8dadc',
      shield: '#00ffff',
      attack: '#60a5fa'
    }, {
      left: 'arrowleft',
      right: 'arrowright',
      up: 'arrowup',
      down: 'arrowdown',
      attack: '1',
      defend: '2'
    });
    
    this.lastTime = 0;
    
    document.getElementById('restartBtn').addEventListener('click', () =&gt; this.restart());
  }
  
  start() {
    this.gameLoop();
  }
  
  gameLoop(timestamp = 0) {
    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;
    
    if (!this.gameOver) {
      this.update();
    }
    this.render();
    requestAnimationFrame((t) =&gt; this.gameLoop(t));
  }
  
  update() {
    this.player1.update(this.input, this.player2);
    this.player2.update(this.input, this.player1);
    
    this.updateHealthUI();
    
    if (this.player1.health &lt;= 0) {
      this.endGame('玩家2 (蓝色机甲)');
    } else if (this.player2.health &lt;= 0) {
      this.endGame('玩家1 (红色机甲)');
    }
  }
  
  updateHealthUI() {
    const health1 = (this.player1.health / this.player1.maxHealth) * 100;
    const health2 = (this.player2.health / this.player2.maxHealth) * 100;
    
    document.getElementById('health1').style.width = health1 + '%';
    document.getElementById('health2').style.width = health2 + '%';
    document.getElementById('healthText1').textContent = `${this.player1.health}/${this.player1.maxHealth}`;
    document.getElementById('healthText2').textContent = `${this.player2.health}/${this.player2.maxHealth}`;
  }
  
  render() {
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    this.drawBackground();
    this.drawGround();
    this.player1.draw(ctx);
    this.player2.draw(ctx);
  }
  
  drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i &lt; 50; i++) {
      const x = (i * 73) % canvas.width;
      const y = (i * 37) % 200;
      const size = (i % 3) + 1;
      ctx.fillRect(x, y, size, size);
    }
    
    ctx.fillStyle = '#0a0a1a';
    this.drawBuilding(ctx, 50, 250, 60, 150);
    this.drawBuilding(ctx, 150, 280, 40, 120);
    this.drawBuilding(ctx, 250, 240, 80, 160);
    this.drawBuilding(ctx, 400, 270, 50, 130);
    this.drawBuilding(ctx, 500, 250, 70, 150);
    this.drawBuilding(ctx, 620, 290, 45, 110);
    this.drawBuilding(ctx, 700, 260, 65, 140);
  }
  
  drawBuilding(ctx, x, y, w, h) {
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffd700';
    for (let row = 0; row &lt; Math.floor(h/30); row++) {
      for (let col = 0; col &lt; Math.floor(w/20); col++) {
        if (Math.random() &gt; 0.3) {
          ctx.fillRect(x + 5 + col * 18, y + 10 + row * 28, 8, 12);
        }
      }
    }
    ctx.fillStyle = '#0a0a1a';
  }
  
  drawGround() {
    ctx.fillStyle = '#2d2d44';
    ctx.fillRect(0, 400, canvas.width, 80);
    
    ctx.fillStyle = '#1e1e33';
    for (let i = 0; i &lt; canvas.width; i += 16) {
      ctx.fillRect(i, 400, 8, 4);
    }
  }
  
  endGame(winner) {
    this.gameOver = true;
    this.winner = winner;
    document.getElementById('winnerText').textContent = `${winner} 胜利！`;
    document.getElementById('gameOver').classList.add('active');
  }
  
  restart() {
    this.gameOver = false;
    this.winner = null;
    this.player1.health = 100;
    this.player2.health = 100;
    this.player1.x = 150;
    this.player1.y = 320;
    this.player2.x = 600;
    this.player2.y = 320;
    this.player1.state = 'idle';
    this.player2.state = 'idle';
    document.getElementById('gameOver').classList.remove('active');
  }
}

const game = new Game();
game.start();

