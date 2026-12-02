const keys = {};
window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyR' && gameStarted) resetLevel();
    if (e.code === 'Enter' && !gameStarted) startGame();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
startBtn.addEventListener('click', startGame);

function startGame() {
    gameStarted = true;
    overlay.classList.add('hidden');
    canvas.focus();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    loadLevel(0);
}

function loadLevel(idx) {
    if (idx >= levels.length) {
        gameStarted = false;
        overlay.classList.remove('hidden');
        overlay.querySelector('h1').textContent = '¡VICTORIA EN EQUIPO!';
        overlay.querySelector('p').textContent = `Fresas: ${berriesCollected}/${levels.length} | Caídas: ${deaths}`;
        startBtn.textContent = 'JUGAR DE NUEVO';
        currentLevel = 0; deaths = 0; berriesCollected = 0;
        levels.forEach(l => l.berry.collected = false);
        updateUI();
        return;
    }
    currentLevel = idx;
    resetLevel();
    updateUI();
}

function resetLevel() {
    const lvl = levels[currentLevel];
    bullets = [];
    enemies = lvl.enemies.map(e => ({ ...e }));
    lvl.crystals.forEach(c => c.timer = 0);
    players.forEach((p, idx) => {
        p.x = lvl.spawn.x + idx * 28; p.y = lvl.spawn.y;
        p.vx = 0; p.vy = 0;
        p.canDash = p.id === 1; p.isDashing = false;
        p.jumpsLeft = p.id === 1 ? 1 : 2;
        p.deadTimer = 0; p.trail = [];
    });
}

function killPlayer(p) {
    if (p.deadTimer > 0) return;
    deaths++; shakeTime = 10;
    playSound(170, 'sawtooth', 0.25, 50);
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, p.id === 1 ? '#4cc9f0' : '#ff758f', 18);
    updateUI();
    const other = players.find(o => o.id !== p.id && o.deadTimer === 0);
    if (!other) resetLevel();
    else p.deadTimer = 90;
}

function updateUI() {
    document.getElementById('lvl-num').textContent = currentLevel + 1;
    document.getElementById('berries').textContent = berriesCollected;
    document.getElementById('deaths').textContent = deaths;
}

function rectIntersect(r1, r2) {
    return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x && r1.y < r2.y + r2.h && r1.y + r1.h > r2.y;
}

const prevJump = [false, false];
const prevAction = [false, false];

function update() {
    if (!gameStarted) return;
    frameCount++;
    const lvl = levels[currentLevel];

    for (const en of enemies) {
        en.x += en.vx;
        if (en.x <= en.minX || en.x + en.w >= en.maxX) en.vx *= -1;
        if (en.type === 'bat') en.y = en.baseY + Math.sin(frameCount * 0.08) * 18;
    }

    for (const b of bullets) {
        b.x += b.vx; b.y += b.vy; b.life--;
        for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            if (rectIntersect(b, en)) {
                b.life = 0; en.hp--;
                spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#c77dff', 8);
                playSound(300, 'square', 0.08, 120);
                if (en.hp <= 0) {
                    spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#fee440', 16);
                    playSound(450, 'sawtooth', 0.18, 90);
                    enemies.splice(i, 1);
                }
            }
        }
    }
    bullets = bullets.filter(b => b.life > 0 && b.x > 0 && b.x < canvas.width);

    players.forEach((p, idx) => {
        if (p.deadTimer > 0) {
            p.deadTimer--;
            if (p.deadTimer === 0) {
                const ally = players.find(o => o.id !== p.id);
                p.x = ally.x; p.y = ally.y - 10; p.vx = 0; p.vy = 0;
                spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#fff', 12);
            }
            return;
        }

        if (p.shootCooldown > 0) p.shootCooldown--;
        const left = p.id === 1 ? keys['KeyA'] : keys['ArrowLeft'];
        const right = p.id === 1 ? keys['KeyD'] : keys['ArrowRight'];
        const up = p.id === 1 ? keys['KeyW'] : keys['ArrowUp'];
        const down = p.id === 1 ? keys['KeyS'] : keys['ArrowDown'];
        const dashKey = p.id === 1 ? (keys['KeyQ'] || keys['ShiftLeft']) : false;
        const shootKey = p.id === 1 ? keys['KeyF'] : (keys['KeyK'] || keys['Slash']);

        if (shootKey && p.shootCooldown === 0) {
            p.shootCooldown = p.id === 1 ? 18 : 14;
            p.vx -= p.facing * 1.5;
            if (p.id === 1) {
                bullets.push({ x: p.facing === 1 ? p.x + p.w : p.x - 10, y: p.y + 14, w: 12, h: 5, vx: p.facing * 9.5, vy: 0, color: '#00f5d4', life: 55 });
                playSound(750, 'square', 0.08, 250);
            } else {
                bullets.push({ x: p.facing === 1 ? p.x + p.w : p.x - 10, y: p.y + 10, w: 10, h: 10, vx: p.facing * 7.5, vy: -0.6, color: '#fee440', life: 60 });
                playSound(980, 'sine', 0.1, 1400);
            }
        }

        if (p.id === 1 && dashKey && !prevAction[idx] && p.canDash && !p.isDashing) {
            let dx = (right ? 1 : 0) - (left ? 1 : 0);
            let dy = (down ? 1 : 0) - (up ? 1 : 0);
            if (dx === 0 && dy === 0) dx = p.facing;
            const len = Math.hypot(dx, dy);
            p.dashDir = { x: dx / len, y: dy / len };
            p.isDashing = true; p.canDash = false; p.dashTimer = 8; shakeTime = 5;
            playSound(520, 'square', 0.12, 160);
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#4cc9f0', 8);
        }
        prevAction[idx] = dashKey;

        if (p.isDashing) {
            p.vx = p.dashDir.x * 11; p.vy = p.dashDir.y * 11; p.dashTimer--;
            p.trail.push({ x: p.x, y: p.y, alpha: 0.7 });
            if (p.dashTimer <= 0) { p.isDashing = false; p.vx *= 0.5; p.vy *= 0.5; }
        } else {
            if (left) { p.vx = -p.speed; p.facing = -1; p.animFrame += 0.25; }
            else if (right) { p.vx = p.speed; p.facing = 1; p.animFrame += 0.25; }
            else { p.vx *= 0.75; p.animFrame = 0; }
            p.vy += p.gravity;
            if (p.onWall !== 0 && p.vy > 2.2) p.vy = 2.2;
        }

        if (p.onGround) {
            p.coyoteTimer = 6;
            if (p.id === 1) p.canDash = true;
            p.jumpsLeft = p.id === 1 ? 1 : 2;
        } else if (p.coyoteTimer > 0) p.coyoteTimer--;

        if (up && !prevJump[idx]) {
            if (p.coyoteTimer > 0) {
                p.vy = p.jumpForce; p.coyoteTimer = 0; p.jumpsLeft--; p.isDashing = false;
                playSound(p.id === 1 ? 260 : 360, 'triangle', 0.1, 520);
                spawnParticles(p.x + p.w / 2, p.y + p.h, '#fff', 5);
            } else if (p.onWall !== 0) {
                p.vy = p.jumpForce * 0.9; p.vx = -p.onWall * 6.2; p.facing = -p.onWall; p.isDashing = false;
                playSound(310, 'triangle', 0.1, 550);
            } else if (p.id === 2 && p.jumpsLeft > 0) {
                p.vy = p.jumpForce * 0.92; p.jumpsLeft--;
                playSound(440, 'sine', 0.12, 780);
                spawnParticles(p.x + p.w / 2, p.y + p.h, '#ff758f', 8);
            }
        }
        prevJump[idx] = up;

        p.x += p.vx; p.onWall = 0;
        if (p.x < 0) p.x = 0;
        if (p.x + p.w > canvas.width) p.x = canvas.width - p.w;
        for (const plat of lvl.platforms) {
            if (rectIntersect(p, plat)) {
                if (p.vx > 0) { p.x = plat.x - p.w; p.onWall = 1; }
                else if (p.vx < 0) { p.x = plat.x + plat.w; p.onWall = -1; }
                p.vx = 0;
            }
        }

        p.y += p.vy; p.onGround = false;
        for (const plat of lvl.platforms) {
            if (rectIntersect(p, plat)) {
                if (p.vy > 0) { p.y = plat.y - p.h; p.onGround = true; }
                else if (p.vy < 0) { p.y = plat.y + plat.h; }
                p.vy = 0;
            }
        }

        if (p.y > canvas.height) killPlayer(p);
        for (const s of lvl.spikes) if (rectIntersect(p, s)) killPlayer(p);
        for (const en of enemies) if (rectIntersect(p, en)) killPlayer(p);

        for (const c of lvl.crystals) {
            if (c.timer === 0 && rectIntersect(p, { x: c.x - 10, y: c.y - 10, w: 20, h: 20 })) {
                p.canDash = true; p.jumpsLeft = 2; c.timer = 150;
                playSound(600, 'sine', 0.12, 900);
                spawnParticles(c.x, c.y, '#00f5d4', 10);
            }
        }

        const b = lvl.berry;
        if (!b.collected && rectIntersect(p, { x: b.x - 10, y: b.y - 10, w: 20, h: 20 })) {
            b.collected = true; berriesCollected++;
            playSound(523, 'sine', 0.25, 1046);
            spawnParticles(b.x, b.y, '#ff4d6d', 15);
            updateUI();
        }

        p.trail.forEach(t => t.alpha -= 0.08);
        p.trail = p.trail.filter(t => t.alpha > 0);
    });

    lvl.crystals.forEach(c => { if (c.timer > 0) c.timer--; });
    if (players.every(p => p.deadTimer === 0 && rectIntersect(p, lvl.goal))) {
        playSound(440, 'triangle', 0.3, 880);
        spawnParticles(lvl.goal.x, lvl.goal.y, '#fee440', 25);
        loadLevel(currentLevel + 1);
    }

    particles.forEach(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.life--; });
    particles = particles.filter(pt => pt.life > 0);
    if (shakeTime > 0) shakeTime--;
}

function drawPixelBoy(p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const step = p.onGround && Math.abs(p.vx) > 0.5 ? Math.sin(p.animFrame) * 3 : 0;
    ctx.fillStyle = p.canDash ? '#3a86ff' : '#90e0ef';
    ctx.fillRect(x + 2, y, 20, 6);
    ctx.fillRect(p.facing === 1 ? x + 12 : x - 2, y + 4, 14, 3);
    ctx.fillStyle = '#ffcdb2'; ctx.fillRect(x + 4, y + 7, 16, 10);
    ctx.fillStyle = '#111'; ctx.fillRect(p.facing === 1 ? x + 15 : x + 6, y + 10, 3, 3);
    ctx.fillStyle = '#e63946'; ctx.fillRect(x + 4, y + 17, 16, 9);
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(x + 5, y + 26 + step, 5, 6 - step);
    ctx.fillRect(x + 14, y + 26 - step, 5, 6 + step);
    ctx.fillStyle = '#adb5bd';
    const gunX = p.facing === 1 ? x + 16 : x - 6;
    ctx.fillRect(gunX, y + 18, 12, 5);
    ctx.fillStyle = '#00f5d4'; ctx.fillRect(p.facing === 1 ? gunX + 10 : gunX, y + 19, 3, 3);
}

function drawPixelGirl(p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const step = p.onGround && Math.abs(p.vx) > 0.5 ? Math.sin(p.animFrame) * 2.5 : 0;
    const hairBounce = Math.sin(frameCount * 0.15) * 1.5;
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(x - 2, y + 4 + hairBounce, 4, 8);
    ctx.fillRect(x + 18, y + 4 - hairBounce, 4, 8);
    ctx.fillRect(x + 2, y, 16, 5);
    ctx.fillStyle = '#ffcdb2'; ctx.fillRect(x + 3, y + 5, 14, 8);
    ctx.fillStyle = '#111'; ctx.fillRect(p.facing === 1 ? x + 12 : x + 5, y + 8, 3, 3);
    ctx.fillStyle = '#fee440'; ctx.fillRect(x + 2, y + 13, 16, 7);
    ctx.fillStyle = '#ffcdb2';
    ctx.fillRect(x + 4, y + 20 + step, 4, 4 - step);

    ctx.fillRect(x + 12, y + 20 - step, 4, 4 + step);
    ctx.fillStyle = '#b5179e';
    const wandX = p.facing === 1 ? x + 16 : x - 6;
    ctx.fillRect(wandX, y + 14, 9, 3);
    ctx.fillStyle = '#fee440'; ctx.fillRect(p.facing === 1 ? wandX + 7 : wandX - 2, y + 12, 5, 5);
}
function draw() {
    ctx.save();
    if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const lvl = levels[currentLevel];
    for (const p of lvl.platforms) {
        ctx.fillStyle = '#4a4e69'; ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#9a8c98'; ctx.fillRect(p.x, p.y, p.w, 4);
    }
    ctx.fillStyle = '#e63946';
    for (const s of lvl.spikes) {
        const count = Math.floor(s.w / 10);
        for (let i = 0; i < count; i++) {
            ctx.beginPath();
            ctx.moveTo(s.x + i * 10, s.y + s.h);
            ctx.lineTo(s.x + i * 10 + 5, s.y);
            ctx.lineTo(s.x + (i + 1) * 10, s.y + s.h);
            ctx.fill();
        }
    }
    for (const c of lvl.crystals) {
        if (c.timer === 0) {
            ctx.fillStyle = '#00f5d4';
            ctx.beginPath();
            ctx.moveTo(c.x, c.y - 10); ctx.lineTo(c.x + 8, c.y);
            ctx.lineTo(c.x, c.y + 10); ctx.lineTo(c.x - 8, c.y);
            ctx.fill();
        }
    }
    const b = lvl.berry;
    if (!b.collected) {
        const floatY = Math.sin(Date.now() / 200) * 4;
        ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(b.x, b.y + floatY, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#06d6a0'; ctx.fillRect(b.x - 4, b.y - 10 + floatY, 8, 4);
    }
    ctx.fillStyle = '#fee440';
    ctx.fillRect(lvl.goal.x, lvl.goal.y, 4, lvl.goal.h);
    ctx.fillRect(lvl.goal.x + 4, lvl.goal.y, 24, 16);
    for (const en of enemies) {
        if (en.type === 'slime') {
            const squish = Math.sin(frameCount * 0.2) * 2;
            ctx.fillStyle = '#9d4edd'; ctx.fillRect(en.x, en.y + squish, en.w, en.h - squish);
            ctx.fillStyle = '#fff'; ctx.fillRect(en.x + 5, en.y + 6 + squish, 4, 4); ctx.fillRect(en.x + 15, en.y + 6 + squish, 4, 4);
        } else {
            const wing = Math.sin(frameCount * 0.4) * 6;
            ctx.fillStyle = '#5a189a'; ctx.fillRect(en.x + 6, en.y + 4, 14, 12);
            ctx.fillStyle = '#ff4d6d'; ctx.fillRect(en.x + 9, en.y + 8, 2, 2); ctx.fillRect(en.x + 15, en.y + 8, 2, 2);
            ctx.fillStyle = '#7b2cbf'; ctx.fillRect(en.x - 4, en.y + wing, 10, 5); ctx.fillRect(en.x + 20, en.y + wing, 10, 5);
        }
    }
    for (const bul of bullets) { ctx.fillStyle = bul.color; ctx.fillRect(bul.x, bul.y, bul.w, bul.h); }
    for (const p of players) {
        if (p.deadTimer > 0) continue;
        for (const t of p.trail) { ctx.fillStyle = rgba(76, 201, 240, ${t.alpha}); ctx.fillRect(t.x, t.y, p.w, p.h); }
        if (p.id === 1) drawPixelBoy(p); else drawPixelGirl(p);
    }
    for (const pt of particles) { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, 4, 4); }
    ctx.restore();
}
function loop() { update(); draw(); requestAnimationFrame(loop); }
resetLevel();
loop();
