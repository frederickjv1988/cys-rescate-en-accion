const keys = {};
let pendingGameMode = '2p';
let secretCrates = [], secretPassages = [], secretPickups = [];
const recoveredMemories = new Set();
const totalMemoryClues = levels.reduce((total, level) =>
    total + (level.secretCrates || []).length + (level.secretPassages || []).length, 0
);

function openSetup(mode) {
    pendingGameMode = mode;
    const names = { caleb: 'Caleb', sarah: 'Sarah', '2p': 'Caleb y Sarah' };
    document.getElementById('setup-title').textContent = `Aventura de ${names[mode]}`;
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('options-panel').classList.add('hidden');
    document.getElementById('setup-panel').classList.remove('hidden');
}

function startMiniGame() {
    const lvl = levels[currentLevel];
    if (lvl.relative && !lvl.relative.interacted && getActivePlayers().some(p =>
        Math.hypot(p.x + p.w / 2 - lvl.relative.x, p.y + p.h / 2 - lvl.relative.y) < 82
    )) {
        lvl.relative.interacted = true;
        showStory([
            { speaker: '👨 DR. GABRIEL', text: 'Este cuartel perteneció a nuestra familia durante generaciones. Ahora será su refugio.' },
            { speaker: '👨 DR. FREDERICK', text: 'Gracias, hermano. La señal que vimos en la nave también aparece en los registros del faro.' },
            { speaker: '👨 DR. GABRIEL', text: 'Entonces alguien dejó una pista aquí mucho antes de que llegara la Corporación.' }
        ]);
        return;
    }
    const station = lvl.miniGame;
    if (!station || station.completed || miniGameState.active) return;
    const nearby = getActivePlayers().some(p =>
        Math.hypot(p.x + p.w / 2 - station.x, p.y + p.h / 2 - station.y) < 76
    );
    if (!nearby) return;
    if (station.type === 'wordsearch') {
        miniGameState = { active: true, sequence: [], progress: 0, type: 'wordsearch' };
        if (wordSearchState.levelIndex !== currentLevel) {
            wordSearchState = { levelIndex: currentLevel, selected: [], found: [], foundCells: [], hintWord: null };
        }
        renderWordSearchBoard();
        document.getElementById('word-search-box').classList.remove('hidden');
        document.getElementById('mini-game-box').classList.add('hidden');
        document.querySelector('#word-search-grid .word-search-cell')?.focus();
    } else {
        miniGameState = { active: true, sequence: [...station.sequence], progress: 0, type: 'sequence' };
        document.getElementById('mini-game-box').classList.remove('hidden');
        updateMiniGamePrompt();
    }
}

function renderWordSearchBoard() {
    const station = levels[currentLevel].miniGame;
    const grid = document.getElementById('word-search-grid');
    const words = document.getElementById('word-search-words');
    grid.style.gridTemplateColumns = `repeat(${station.grid[0].length}, minmax(0, 1fr))`;
    grid.replaceChildren();
    words.replaceChildren();
    const hintedClue = station.words.find(item =>
        !wordSearchState.found.includes(item.word) && item.word === wordSearchState.hintWord
    );
    for (const clue of station.words) {
        const label = document.createElement('span');
        label.className = `word-search-word${wordSearchState.found.includes(clue.word) ? ' found' : ''}`;
        label.textContent = clue.word;
        words.append(label);
    }
    station.grid.forEach((row, rowIndex) => {
        for (let colIndex = 0; colIndex < row.length; colIndex++) {
            const cell = document.createElement('button');
            const key = `${rowIndex},${colIndex}`;
            cell.type = 'button';
            cell.className = 'word-search-cell';
            if (wordSearchState.selected.some(item => item.key === key)) cell.classList.add('selected');
            if (wordSearchState.foundCells.includes(key)) cell.classList.add('found');
            if (hintedClue && rowIndex === hintedClue.row && colIndex >= hintedClue.col &&
                colIndex < hintedClue.col + hintedClue.word.length) cell.classList.add('hint');
            cell.dataset.row = String(rowIndex);
            cell.dataset.col = String(colIndex);
            cell.textContent = row[colIndex];
            cell.setAttribute('aria-label', `Fila ${rowIndex + 1}, columna ${colIndex + 1}, ${row[colIndex]}`);
            grid.append(cell);
        }
    });
    const focusCell = wordSearchState.selected.at(-1) || { row: 0, col: 0 };
    grid.querySelector(`[data-row="${focusCell.row}"][data-col="${focusCell.col}"]`)?.focus();
    document.getElementById('word-search-status').textContent =
        `${wordSearchState.found.length}/${station.words.length} palabras encontradas. No hay reloj ni errores que castiguen.`;
    const nextClue = station.words.find(item => !wordSearchState.found.includes(item.word));
    const hintButton = document.getElementById('word-search-hint');
    hintButton.disabled = !nextClue;
    hintButton.textContent = nextClue ? `Ver dónde está “${nextClue.word}”` : '¡Todas encontradas!';
    hintButton.setAttribute('aria-label', nextClue ? `Mostrar las letras de ${nextClue.word}` : 'Todas las palabras encontradas');
}

function chooseWordSearchCell(row, col) {
    const station = levels[currentLevel].miniGame;
    const letter = station.grid[row]?.[col];
    if (!letter) return;
    const cell = { row, col, letter, key: `${row},${col}` };
    const selected = wordSearchState.selected;
    if (selected.some(item => item.key === cell.key)) {
        wordSearchState.selected = [cell];
    } else if (selected.length === 0) {
        selected.push(cell);
    } else {
        const previous = selected[selected.length - 1];
        if (row === previous.row && col === previous.col + 1) selected.push(cell);
        else {
            wordSearchState.selected = [cell];
        }
    }

    const attempt = wordSearchState.selected.map(item => item.letter).join('');
    const clue = station.words.find(item =>
        !wordSearchState.found.includes(item.word) &&
        (item.word === attempt || item.word === attempt.split('').reverse().join(''))
    );
    if (clue) {
        wordSearchState.found.push(clue.word);
        wordSearchState.foundCells.push(...wordSearchState.selected.map(item => item.key));
        wordSearchState.selected = [];
        wordSearchState.hintWord = null;
        gemsCollected++;
        addXP(45);
        updateUI();
        grantRandomPower();
        playSound(760, 'sine', 0.2, 1180);
        document.getElementById('word-search-status').textContent = clue.clue;
        renderWordSearchBoard();
        document.getElementById('word-search-status').textContent = clue.clue;
        if (wordSearchState.found.length === station.words.length) completeMiniGame();
        return;
    }
    if (wordSearchState.selected.length >= Math.max(...station.words.map(item => item.word.length))) {
        wordSearchState.selected = [];
    }
    renderWordSearchBoard();
}

document.getElementById('word-search-hint')?.addEventListener('click', () => {
    const station = levels[currentLevel].miniGame;
    const nextClue = station.words.find(item => !wordSearchState.found.includes(item.word));
    if (!nextClue) return;
    wordSearchState.hintWord = nextClue.word;
    wordSearchState.selected = [];
    renderWordSearchBoard();
    document.getElementById('word-search-status').textContent =
        `Toca las letras iluminadas de ${nextClue.word}, empezando por la izquierda.`;
});

function activatePressurePlate(plate) {
    if (plate.activated) return;
    plate.activated = true;
    const door = (levels[currentLevel].doors || []).find(item => item.id === plate.doorId);
    if (door) door.open = true;
    document.getElementById('mission-text').textContent = door
        ? '¡La puerta se abre! Buen trabajo en equipo.'
        : '¡Mecanismo activado!';
    spawnParticles(plate.x + plate.w / 2, plate.y, '#a7f3d0', 14);
    playSound(620, 'sine', 0.18, 1040);
}

function interactWithPet() {
    if (miniGameState.active || !storyBox.classList.contains('hidden')) return;
    const lvl = levels[currentLevel];
    const player = getActivePlayers()[0];
    const plate = (lvl.pressurePlates || [])
        .filter(item => !item.activated)
        .sort((a, b) =>
            Math.hypot(player.x - a.x, player.y - a.y) -
            Math.hypot(player.x - b.x, player.y - b.y)
        )[0];
    if (plate && Math.hypot(player.x - plate.x, player.y - plate.y) < 145) {
        player.pet.commandedPlateId = plate.id;
        document.getElementById('mission-text').textContent =
            `${petCatalog[selectedPet].name} va a activar el mecanismo.`;
        playSound(520, 'sine', 0.12, 820);
        return;
    }
    player.pet.emoteTimer = 90;
    spawnParticles(player.pet.x + 10, player.pet.y + 8, petCatalog[selectedPet].color, 8);
    document.getElementById('mission-text').textContent =
        `${petCatalog[selectedPet].name} responde con alegría.`;
    playSound(740, 'sine', 0.12, 980);
}

function updateMiniGamePrompt(message = '') {
    const symbols = { ArrowLeft: '←', ArrowUp: '↑', ArrowRight: '→' };
    document.getElementById('mini-game-sequence').textContent =
        miniGameState.sequence.map(key => symbols[key]).join('  ');
    document.getElementById('mini-game-status').textContent =
        message || `Secuencia ${miniGameState.progress + 1} de ${miniGameState.sequence.length}`;
}

function completeMiniGame() {
    levels[currentLevel].miniGame.completed = true;
    miniGameState.active = false;
    document.getElementById('mini-game-box').classList.add('hidden');
    document.getElementById('word-search-box').classList.add('hidden');
    document.getElementById('word-search-close').blur();
    canvas.focus();
    getActivePlayers().forEach(p => {
        p.hp = Math.min(p.maxHp, p.hp + (selectedPet === 'burbujas' ? 2 : 1));
        p.oxygen = 100;
    });
    gemsCollected += 2;
    addXP(75);
    document.getElementById('mission-text').textContent = '¡Reto superado! +75 XP, +2 gemas y salud';
    playSound(720, 'sine', 0.22, 1180);
}

window.addEventListener('keydown', e => {
    if (miniGameState.active) {
        e.preventDefault();
        if (e.repeat) return;
        if (e.code === 'Escape') {
            miniGameState.active = false;
            document.getElementById('mini-game-box').classList.add('hidden');
            document.getElementById('word-search-box').classList.add('hidden');
            canvas.focus();
            return;
        }
        if (miniGameState.type === 'wordsearch') {
            const current = document.activeElement.closest?.('.word-search-cell');
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
                if (!current) return;
                const row = Number(current.dataset.row), col = Number(current.dataset.col);
                const delta = {
                    ArrowLeft: [0, -1], ArrowRight: [0, 1],
                    ArrowUp: [-1, 0], ArrowDown: [1, 0]
                }[e.code];
                document.querySelector(`#word-search-grid [data-row="${row + delta[0]}"][data-col="${col + delta[1]}"]`)?.focus();
            } else if (e.code === 'Enter' || e.code === 'Space') {
                if (current) chooseWordSearchCell(Number(current.dataset.row), Number(current.dataset.col));
            }
            return;
        }
        if (!['ArrowLeft', 'ArrowUp', 'ArrowRight'].includes(e.code)) return;
        if (e.code === miniGameState.sequence[miniGameState.progress]) {
            miniGameState.progress++;
            if (miniGameState.progress === miniGameState.sequence.length) completeMiniGame();
            else updateMiniGamePrompt('¡Bien! Sigue la secuencia');
        } else {
            miniGameState.progress = 0;
            updateMiniGamePrompt('Esa no era. Prueba otra vez');
        }
        return;
    }
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyE' && !e.repeat && gameStarted) activatePetAbility();
    if (e.code === 'KeyX' && !e.repeat && gameStarted) interactWithPet();
    if (e.code === 'Enter' && !e.repeat && gameStarted) startMiniGame();
    if (e.code === 'KeyR' && gameStarted && levels[currentLevel].mode === 'platform') {
        const active = getActivePlayers();
        active.forEach(p => { p.x = active[0].safeX; p.y = active[0].safeY; p.vx = 0; p.vy = 0; });
        spawnParticles(active[0].x, active[0].y, '#00f5d4', 12);
    }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
document.getElementById('word-search-grid')?.addEventListener('click', event => {
    const cell = event.target.closest('.word-search-cell');
    if (!cell || !miniGameState.active || miniGameState.type !== 'wordsearch') return;
    chooseWordSearchCell(Number(cell.dataset.row), Number(cell.dataset.col));
});
document.getElementById('word-search-close')?.addEventListener('click', () => {
    miniGameState.active = false;
    document.getElementById('word-search-box').classList.add('hidden');
    canvas.focus();
});

document.querySelectorAll('.pet-card').forEach(button => button.addEventListener('click', () => {
    selectedPet = button.dataset.pet;
    document.querySelectorAll('.pet-card').forEach(card => {
        const isSelected = card === button;
        card.classList.toggle('selected', isSelected);
        card.setAttribute('aria-pressed', String(isSelected));
    });
    document.getElementById('pet-description').textContent =
        `${petCatalog[selectedPet].name}: ${petCatalog[selectedPet].active}. ${petCatalog[selectedPet].passive}.`;
}));
document.getElementById('btn-1p-caleb')?.addEventListener('click', () => openSetup('caleb'));
document.getElementById('btn-1p-sarah')?.addEventListener('click', () => openSetup('sarah'));
document.getElementById('btn-2p')?.addEventListener('click', () => openSetup('2p'));
document.getElementById('btn-opt')?.addEventListener('click', () => {
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('options-panel').classList.remove('hidden');
});
document.getElementById('btn-back')?.addEventListener('click', () => {
    document.getElementById('options-panel').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
});
document.getElementById('btn-setup-back')?.addEventListener('click', () => {
    document.getElementById('setup-panel').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
});
document.getElementById('btn-start-adventure')?.addEventListener('click', () => startGame(pendingGameMode));
document.getElementById('toggle-sound')?.addEventListener('click', e => {
    soundEnabled = !soundEnabled;
    e.target.textContent = soundEnabled ? 'ACTIVADO 🔊' : 'SILENCIO 🔇';
});
document.getElementById('toggle-music')?.addEventListener('click', e => {
    musicEnabled = !musicEnabled;
    e.target.textContent = musicEnabled ? 'ACTIVADA 🎵' : 'APAGADA 🔇';
});
document.getElementById('story-next')?.addEventListener('click', () => advanceStory());

function getActivePlayers() {
    if (gameMode === 'caleb') return [players[0]];
    if (gameMode === 'sarah') return [players[1]];
    return players;
}

function showStory(lines, callback = null) {
    storyQueue = [...lines];
    onStoryEnd = callback;
    advanceStory();
}

function advanceStory() {
    if (storyQueue.length === 0) {
        storyBox.classList.add('hidden');
        canvas.focus();
        if (onStoryEnd) { const cb = onStoryEnd; onStoryEnd = null; cb(); }
        return;
    }
    const line = storyQueue.shift();
    document.getElementById('story-speaker').textContent = line.speaker;
    document.getElementById('story-text').textContent = line.text;
    storyBox.classList.remove('hidden');
}

function addXP(amount) {
    xp += amount;
    while (xp >= xpLevel * 100) {
        xp -= xpLevel * 100;
        xpLevel++;
        playSound(523, 'sine', 0.3, 1046);
    }
    updateUI();
}

function grantRandomPower() {
    const pool = ['fuego', 'agua', 'piedra', 'viento', 'plasma'];
    activeElement = pool[Math.floor(Math.random() * pool.length)];
    elementTimer = 1200;
    playSound(587, 'sine', 0.35, 1174);
    getActivePlayers().forEach(p => spawnParticles(p.x + p.w / 2, p.y, '#fee440', 22));
    updateUI();
}

function activatePetAbility() {
    if (petAbilityCooldown > 0) return;
    const active = getActivePlayers();
    const targets = enemies.filter(en => Math.abs(en.x - active[0].x) < 280);
    switch (selectedPet) {
        case 'max':
            enemies.forEach(en => { en.stunTimer = 180; });
            targets.forEach(en => spawnParticles(en.x + en.w / 2, en.y, '#facc15', 10));
            playSound(190, 'sawtooth', 0.35, 70);
            break;
        case 'luna':
            active.forEach(p => { p.jumpsLeft = 3; p.vy = Math.min(p.vy, -6); p.wallClimbTimer = 300; });
            playSound(740, 'sine', 0.2, 1120);
            break;
        case 'pico': {
            const target = targets[0] || activeBoss;
            if (target) {
                target.hp -= 8;
                target.hitFlash = 8;
                spawnParticles(target.x + target.w / 2, target.y, '#fb7185', 20);
                if (activeBoss && target === activeBoss && target.hp <= 0) defeatBoss();
                else if (target.hp <= 0) enemies = enemies.filter(en => en !== target);
            }
            playSound(520, 'triangle', 0.2, 150);
            break;
        }
        case 'tortu':
            active.forEach(p => { p.shieldTimer = 300; });
            playSound(320, 'sine', 0.3, 520);
            break;
        case 'chispa':
            enemies.forEach(en => {
                if (['shooter', 'drone', 'sniper', 'jetpack'].includes(en.type)) en.stunTimer = 360;
            });
            vehicleHealth = Math.min(100, vehicleHealth + 20);
            driveWeaponCooldown = 0;
            playSound(860, 'square', 0.25, 1350);
            break;
        case 'burbujas':
            active.forEach(p => {
                p.oxygen = 100;
                p.hp = Math.min(p.maxHp, p.hp + 1);
                p.vy = Math.min(p.vy, -4);
            });
            spawnParticles(active[0].x, active[0].y, '#38bdf8', 22);
            playSound(620, 'sine', 0.3, 980);
            break;
    }
    petAbilityCooldown = 480;
    updateUI();
}

// Daño con Ayuda Suprema automática cuando un hermano se debilita (1 corazón)
function damagePlayer(p) {
    if (p.invulnTimer > 0 || p.shieldTimer > 0 || siblingAid.active) return;
    p.hp--;
    p.invulnTimer = selectedPet === 'tortu' ? 95 : 70;
    playSound(200, 'sawtooth', 0.2, 80);
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff4d6d', 12);

    if (p.hp <= 1 && gameMode !== '2p') {
        // Activar Ayuda Suprema del otro hermano
        const helperId = p.id === 1 ? 2 : 1;
        siblingAid = { active: true, timer: 110, helperId, targetPlayer: p };
        p.hp = p.maxHp;
        playSound(523, 'sine', 0.6, 1046);
        // Lluvia mágica que derrota enemigos cercanos y cura
        enemies.forEach(en => spawnParticles(en.x, en.y, '#fee440', 15));
        enemies = [];
        enemyBullets = [];
        if (activeBoss) activeBoss.hp = Math.max(1, activeBoss.hp - 5);
    } else if (p.hp <= 0) {
        p.hp = 3;
        p.x = p.safeX;
        p.y = p.safeY - 8;
        p.vx = 0;
        p.vy = 0;
        p.isDashing = false;
        p.invulnTimer = 110;
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#67e8f9', 18);
    }
    updateUI();
}

function spawnMemoryPickup(clue, x, y) {
    if (recoveredMemories.has(clue.id) || secretPickups.some(pickup => pickup.clue.id === clue.id)) return;
    secretPickups.push({ x, y, w: 16, h: 16, clue });
    spawnParticles(x + 8, y + 8, '#67e8f9', 12);
    playSound(720, 'sine', 0.18, 1080);
}

function collectMemory(clue) {
    if (recoveredMemories.has(clue.id)) return;
    recoveredMemories.add(clue.id);
    gemsCollected++;
    addXP(80);
    document.getElementById('mission-text').textContent =
        `📼 Pista recuperada: ${recoveredMemories.size}/${totalMemoryClues}`;
    updateUI();
    showStory([{ speaker: clue.speaker, text: clue.text }]);
}

function explodeBarrel(barrel) {
    barrel.destroyed = true;
    explosions.push({ x: barrel.x + barrel.w / 2, y: barrel.y + barrel.h / 2, radius: 96, timer: 16, maxTimer: 16 });
    spawnParticles(barrel.x + barrel.w / 2, barrel.y + barrel.h / 2, '#fb923c', 26);
    spawnParticles(barrel.x + barrel.w / 2, barrel.y + barrel.h / 2, '#fde047', 16);
    playSound(120, 'sawtooth', 0.25, 45);
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (Math.hypot(enemy.x + enemy.w / 2 - barrel.x, enemy.y + enemy.h / 2 - barrel.y) > 94) continue;
        enemy.hp -= 5;
        if (enemy.hp <= 0) {
            addXP(25);
            enemies.splice(i, 1);
        }
    }
    getActivePlayers().forEach(p => {
        if (Math.hypot(p.x + p.w / 2 - barrel.x, p.y + p.h / 2 - barrel.y) < 58) damagePlayer(p);
    });
}

function defeatBoss() {
    if (!activeBoss) return;
    const type = activeBoss.type;
    const boss = activeBoss;
    activeBoss = null;
    enemyBullets = [];
    addXP(type === 'skycraft' ? 300 : type === 'director' ? 250 : 120);
    spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#fee440', 36);
    const story = type === 'brutus'
        ? [
            { speaker: '🚛 BRUTUS VANCE', text: '¡El trailer no era el destino! Pase al Dr. Frederick a un helicoptero antes del choque.' },
            { speaker: '👦 CALEB', text: 'La señal del helicóptero entra en los túneles. ¡Vamos por Papá!' }
        ]
        : type === 'hydra'
            ? [
                { speaker: '🌊 CAPITANA HYDRA', text: 'La ruta hacia la Torre de los Vientos está abierta. El Director Cero espera arriba.' },
                { speaker: '👧 SARAH', text: '¡Entonces subiremos hasta encontrar a nuestro papá!' }
            ]
            : type === 'skycraft'
                ? [
                    { speaker: '🕶️ DIRECTOR CERO', text: '¡La aeronave está fuera de control! El hangar de emergencia... no podrán detenerme.' },
                    { speaker: '👨 DR. FREDERICK', text: '¡La compuerta del hangar está cerrada! Desactiven el panel y vengan por mí.' },
                    { speaker: '👦 CALEB', text: '¡Te encontramos, Papá! ¡Vamos a aterrizar!' }
                ]
                : [
                    { speaker: '🕶️ DIRECTOR CERO', text: 'El origen genético de los niños es la clave. ¡No permitiré que Frederick se la lleve!' },
                    { speaker: '👨 DR. FREDERICK', text: '¡Caleb, Sarah, el helicóptero de rescate está en la torre! ¡No dejen que escape!' },
                    { speaker: '👦👧 CALEB Y SARAH', text: '¡Tras él! ¡Papá vuelve a casa!' }
                ];
    showStory(story, () => loadLevel(currentLevel + 1));
}

function startGame(mode) {
    gameMode = mode;
    gameStarted = true;
    siblingAid = { active: false, timer: 0, helperId: 1, targetPlayer: null };
    players.forEach(p => { p.pet.type = selectedPet; });
    const startCap = parseInt(document.getElementById('chapter-select').value, 10) || 0;
    overlay.classList.add('hidden');
    menuBg.classList.add('hidden');
    document.body.classList.remove('menu-active');
    document.getElementById('hud-caleb').classList.toggle('hidden', mode === 'sarah');
    document.getElementById('hud-sarah').classList.toggle('hidden', mode === 'caleb');
    canvas.focus();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    loadLevel(startCap);
}

function loadLevel(idx) {
    storyQueue = [];
    onStoryEnd = null;
    storyBox.classList.add('hidden');
    if (idx >= levels.length) {
        gameStarted = false;
        document.body.classList.add('menu-active');
        overlay.classList.remove('hidden');
        menuBg.classList.remove('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('setup-panel').classList.add('hidden');
        document.getElementById('options-panel').classList.add('hidden');
        overlay.querySelector('.fancy-title').innerHTML = '¡MISIÓN<br><span>CUMPLIDA!</span>';
        overlay.querySelector('.subtitle').textContent = 'La familia encontró refugio en el Cuartel del Faro. Una señal desconocida anuncia la próxima temporada...';
        currentLevel = 0;
        return;
    }
    currentLevel = idx;
    const lvl = levels[currentLevel];
    miniGameState = { active: false, sequence: [], progress: 0, type: 'sequence' };
    wordSearchState = { levelIndex: currentLevel, selected: [], found: [], foundCells: [], hintWord: null };
    document.getElementById('mini-game-box').classList.add('hidden');
    if (lvl.miniGame) lvl.miniGame.completed = false;
    (lvl.pressurePlates || []).forEach(plate => { plate.activated = false; });
    (lvl.doors || []).forEach(door => { door.open = false; door.openProgress = 0; });
    if (lvl.relative) lvl.relative.interacted = false;
    cameraX = 0; cameraY = 0; bullets = []; enemyBullets = []; spaceProgress = 0;
    explosions = [];
    vehicleProgress = 0; vehicleHealth = 100; driveWeaponCooldown = 0; petAbilityCooldown = 0;
    enemies = lvl.enemies ? lvl.enemies.map(e => ({ ...e })) : [];
    birds = (lvl.birds || []).map(bird => ({ ...bird }));
    barrels = (lvl.barrels || []).map(barrel => ({ ...barrel, destroyed: false }));
    trucks = (lvl.trucks || []).map(truck => ({ ...truck }));
    (lvl.cloudPlatforms || []).forEach(cloud => { cloud.x = cloud.baseX; cloud.y = cloud.baseY; });
    secretCrates = (lvl.secretCrates || []).map(crate => ({
        ...crate, broken: recoveredMemories.has(crate.clue.id)
    }));
    secretPassages = (lvl.secretPassages || []).map(passage => ({
        ...passage, revealed: recoveredMemories.has(passage.clue.id)
    }));
    secretPickups = [];
    activeBoss = lvl.boss ? { ...lvl.boss, hitFlash: 0 } : null;
    helicopterState = { x: 110, y: 210, health: 100, progress: 0, cooldown: 0, spawnTimer: 130, invulnerable: 0 };
    if (lvl.crumblePlatforms) lvl.crumblePlatforms.forEach(p => { p.timer = 0; p.gone = false; });
    if (lvl.airPockets) lvl.airPockets.forEach(p => { p.collected = false; });
    if (lvl.secretGems) lvl.secretGems.forEach(g => { g.collected = false; });
    if (lvl.task) {
        lvl.task.progress = 0; lvl.task.done = false;
        document.getElementById('mission-text').textContent = lvl.task.title;
    }
    document.getElementById('episode-name').textContent =
        `EPISODIO ${lvl.episode}: ${episodeNames[lvl.episode].toUpperCase()}`;

    players.forEach((p, i) => {
        p.hp = p.maxHp;
        p.invulnTimer = 0;
        p.shieldTimer = 0;
        p.oxygen = 100;
        p.wasInWater = false;
        p.inWater = false;
        p.pet.type = selectedPet;
        if (lvl.mode === 'space') {
            p.x = 260 + i * 220; p.y = 370;
        } else if (lvl.mode === 'helicopter') {
            p.x = helicopterState.x; p.y = helicopterState.y;
        } else if (lvl.mode === 'climb') {
            p.x = 80 + i * 35; p.y = lvl.spawnY;
        } else if (lvl.mode === 'drive') {
            p.x = 120; p.y = 330;
        } else {
            p.x = 50 + i * 34; p.y = 350; p.safeX = p.x; p.safeY = p.y;
        }
        p.vx = 0; p.vy = 0; p.wallSide = 0;
        p.pet.x = p.x - 20; p.pet.y = p.y; p.pet.taskWorking = false;
        p.pet.emoteTimer = 0; p.pet.commandedPlateId = null;
    });

    updateUI();
    if (lvl.intro) showStory(lvl.intro);
}

function finishLevel() {
    const level = levels[currentLevel];
    if (level.outro) showStory(level.outro, () => loadLevel(currentLevel + 1));
    else loadLevel(currentLevel + 1);
}

function rescueBubble(p) {
    p.x = p.safeX; p.y = p.safeY - 10; p.vx = 0; p.vy = 0;
    damagePlayer(p);
}

function updateUI() {
    document.getElementById('lvl-num').textContent = currentLevel + 1;
    document.getElementById('level-total').textContent = levels.length;
    document.getElementById('xp-lvl').textContent = xpLevel;
    document.getElementById('gems').textContent = gemsCollected;
    document.getElementById('memory-count').textContent =
        `${recoveredMemories.size}/${totalMemoryClues}`;
    document.getElementById('p1-hp').textContent = '❤️'.repeat(Math.max(1, players[0].hp));
    document.getElementById('p2-hp').textContent = '❤️'.repeat(Math.max(1, players[1].hp));

    const icons = { normal: '⚪', fuego: '🔥', agua: '💧', piedra: '🪨', viento: '🌪️', plasma: '⚡' };
    document.getElementById('p1-power').textContent = icons[activeElement];
    document.getElementById('p2-power').textContent = icons[activeElement];

    const timerBox = document.getElementById('power-timer-box');
    if (elementTimer > 0) {
        timerBox.classList.remove('hidden');
        document.getElementById('power-timer').textContent = Math.ceil(elementTimer / 60);
    } else {
        timerBox.classList.add('hidden');
    }
    const lvl = levels[currentLevel];
    document.getElementById('air-box').classList.toggle('hidden', !players.some(p => p.inWater));
    document.getElementById('air-value').textContent = Math.ceil(Math.min(...getActivePlayers().map(p => p.oxygen)));
    document.getElementById('car-health-box').classList.toggle('hidden', lvl.mode !== 'drive');
    document.getElementById('car-health').textContent = Math.ceil(vehicleHealth);
    document.getElementById('heli-health-box').classList.toggle('hidden', lvl.mode !== 'helicopter');
    document.getElementById('heli-health').textContent = Math.ceil(helicopterState.health);
}

function rectIntersect(r1, r2) {
    return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x && r1.y < r2.y + r2.h && r1.y + r1.h > r2.y;
}

function waterGateIsOpen(gate) {
    return (frameCount + gate.phase) % gate.period < gate.period * 0.48;
}

function isHazardActive(hazard) {
    if (hazard.type !== 'steam' && hazard.type !== 'laser') return true;
    const period = hazard.period || 150;
    const activeFrames = hazard.activeFrames || (hazard.type === 'steam' ? 78 : 72);
    return (frameCount + (hazard.phase || hazard.x)) % period < activeFrames;
}

const prevJump = [false, false], prevAction = [false, false];

function update() {
    if (!gameStarted || miniGameState.active || !storyBox.classList.contains('hidden')) return;
    frameCount++;
    explosions.forEach(explosion => explosion.timer--);
    explosions = explosions.filter(explosion => explosion.timer > 0);
    const lvl = levels[currentLevel];
    if (petAbilityCooldown > 0) petAbilityCooldown--;
    players.forEach(p => {
        if (p.shieldTimer > 0) p.shieldTimer--;
        if (p.wallClimbTimer > 0) p.wallClimbTimer--;
    });

    if (elementTimer > 0) {
        elementTimer--;
        if (elementTimer % 30 === 0) updateUI();
        if (elementTimer === 0) { activeElement = 'normal'; updateUI(); }
    }

    // Animación de Ayuda Suprema entre hermanos
    if (siblingAid.active) {
        siblingAid.timer--;
        const tp = siblingAid.targetPlayer;
        if (frameCount % 3 === 0) spawnParticles(tp.x + tp.w / 2, tp.y - 20, siblingAid.helperId === 2 ? '#ff758f' : '#4cc9f0', 6);
        if (siblingAid.timer <= 0) siblingAid.active = false;
    }

    // Escena de absorción mental de poder
    if (absorbScene.active) {
        absorbScene.timer--;
        getActivePlayers().forEach(p => {
            p.y -= 0.45;
            if (frameCount % 4 === 0) spawnParticles(p.x + p.w / 2, p.y - 10, absorbScene.color, 4);
        });
            if (absorbScene.timer <= 0) {
                absorbScene.active = false;
                addXP(150);
                grantRandomPower();
                showStory([{ speaker: '✨ ENERGÍA ABSORBIDA', text: `¡Caleb y Sarah absorbieron ${absorbScene.powerLabel}!` }]);
            }
            particles.forEach(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.life--; });
            particles = particles.filter(pt => pt.life > 0);
            return;
    }

    // BIFURCACIÓN: MODO NAVES VERTICAL (CAPÍTULOS 11 AL 15) vs MODO PLATAFORMAS (1 AL 10)
    if (lvl.mode === 'drive') {
        updateDriveMode(lvl);
    } else if (lvl.mode === 'helicopter') {
        updateHelicopterMode(lvl);
    } else if (lvl.mode === 'space') {
        updateSpaceMode(lvl);
    } else {
        updatePlatformMode(lvl);
    }

    particles.forEach(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.life--; });
    particles = particles.filter(pt => pt.life > 0);
}

function updateDriveMode(lvl) {
    const soloSarah = gameMode === 'sarah';
    const up = soloSarah ? keys['ArrowUp'] : keys['KeyW'];
    const down = soloSarah ? keys['ArrowDown'] : keys['KeyS'];
    const accelerate = soloSarah ? keys['ArrowRight'] : keys['KeyD'];
    const brake = soloSarah ? keys['ArrowLeft'] : keys['KeyA'];
    const turretUp = gameMode === '2p' ? keys['ArrowUp'] : up;
    const turretDown = gameMode === '2p' ? keys['ArrowDown'] : down;
    const shoot = gameMode === '2p'
        ? (keys['KeyK'] || keys['Slash'])
        : (gameMode === 'caleb' ? (keys['KeyF'] || keys['Space']) : (keys['KeyK'] || keys['Space']));

    if (up) players[0].y -= 2.8;
    if (down) players[0].y += 2.8;
    players[0].y = Math.max(270, Math.min(390, players[0].y));
    if (gameMode === '2p') {
        if (turretUp) players[1].y -= 1.8;
        if (turretDown) players[1].y += 1.8;
        players[1].y = Math.max(270, Math.min(390, players[1].y));
    }

    vehicleProgress += accelerate ? 1.7 : brake ? 0.55 : 1;
    if (frameCount % 110 === 0) {
        const lane = 280 + Math.floor(Math.random() * 4) * 31;
        enemies.push({
            type: Math.random() < 0.55 ? 'bike' : 'van',
            x: 840, y: lane, w: 54, h: 30, vx: -2.0 - Math.random() * 0.8, hp: 3, shootTimer: 140
        });
    }
    for (const en of enemies) {
        en.x += en.vx;
        if (en.type === 'van') {
            en.shootTimer--;
            if (en.shootTimer <= 0) {
                en.shootTimer = 145;
                enemyBullets.push({ kind: 'road', x: en.x, y: en.y + 12, w: 12, h: 8, vx: -4, vy: 0, life: 130 });
            }
        }
    }

    if (shoot && driveWeaponCooldown <= 0) {
        const aimY = gameMode === '2p' ? players[1].y : players[0].y;
        const boost = selectedPet === 'chispa' ? 0.72 : 1;
        driveWeaponCooldown = 16 * boost;
        bullets.push({ kind: 'car', x: PLAYER_CAR_X + PLAYER_CAR_WIDTH - 18, y: aimY + 6, w: 24, h: 8, vx: 12, vy: 0, color: '#67e8f9', dmg: 3, life: 80 });
        if (selectedPet === 'chispa') {
            bullets.push({ kind: 'car', x: PLAYER_CAR_X + PLAYER_CAR_WIDTH - 18, y: aimY + 18, w: 18, h: 6, vx: 10, vy: 0, color: '#fde047', dmg: 2, life: 80 });
        }
        playSound(570, 'square', 0.09, 190);
    }
    driveWeaponCooldown = Math.max(0, driveWeaponCooldown - 1);

    for (const b of bullets) {
        b.x += b.vx; b.y += b.vy; b.life--;
        for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            if (rectIntersect(b, en)) {
                b.life = 0; en.hp -= b.dmg;
                spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#f97316', 10);
                if (en.hp <= 0) {
                    enemies.splice(i, 1);
                    addXP(25);
                    playSound(320, 'sawtooth', 0.16, 75);
                }
            }
        }
    }
    bullets = bullets.filter(b => b.life > 0 && b.x < canvas.width + 30);

    for (const eb of enemyBullets) {
        eb.x += eb.vx; eb.y += eb.vy; eb.life--;
        if (rectIntersect(eb, { x: PLAYER_CAR_X - 10, y: players[0].y, w: PLAYER_CAR_WIDTH + 16, h: 54 }) && frameCount % 35 === 0) {
            vehicleHealth -= 4;
            spawnParticles(180, players[0].y + 22, '#fb923c', 8);
        }
    }
    enemyBullets = enemyBullets.filter(eb => eb.life > 0 && eb.x > -30);

    for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        if (en.x < PLAYER_CAR_X + PLAYER_CAR_WIDTH - 8 && Math.abs(en.y - players[0].y) < 38) {
            vehicleHealth -= 14;
            enemies.splice(i, 1);
        } else if (en.x < -80) {
            enemies.splice(i, 1);
        }
    }
    if (vehicleHealth <= 0) {
        showStory([{ speaker: '🚗 AUTO BLINDADO', text: 'El auto necesita reparaciones. Caleb y Sarah vuelven al inicio de la persecución.' }], () => loadLevel(currentLevel));
        return;
    }
    updateUI();
    if (vehicleProgress >= lvl.duration) {
        finishLevel();
    }
}

function updateHelicopterMode(lvl) {
    const pilot = gameMode === 'sarah' ? players[1] : players[0];
    const horizontalLeft = gameMode === 'sarah' ? keys['ArrowLeft'] : keys['KeyA'];
    const horizontalRight = gameMode === 'sarah' ? keys['ArrowRight'] : keys['KeyD'];
    const verticalUp = gameMode === 'sarah' ? keys['ArrowUp'] : keys['KeyW'];
    const verticalDown = gameMode === 'sarah' ? keys['ArrowDown'] : keys['KeyS'];
    const firing = gameMode === '2p'
        ? (keys['KeyF'] || keys['KeyK'] || keys['Slash'])
        : gameMode === 'sarah'
            ? (keys['KeyK'] || keys['Space'])
            : (keys['KeyF'] || keys['Space']);

    if (horizontalLeft) helicopterState.x -= 2.8;
    if (horizontalRight) helicopterState.x += 2.8;
    if (verticalUp) helicopterState.y -= 2.8;
    if (verticalDown) helicopterState.y += 2.8;
    helicopterState.x = Math.max(34, Math.min(360, helicopterState.x));
    helicopterState.y = Math.max(58, Math.min(390, helicopterState.y));
    helicopterState.progress++;
    if (helicopterState.cooldown > 0) helicopterState.cooldown--;
    if (helicopterState.invulnerable > 0) helicopterState.invulnerable--;
    pilot.x = helicopterState.x;
    pilot.y = helicopterState.y;

    if (firing && helicopterState.cooldown === 0) {
        helicopterState.cooldown = selectedPet === 'chispa' ? 9 : 12;
        bullets.push({
            kind: 'heli', x: helicopterState.x + 72, y: helicopterState.y + 13,
            w: 22, h: 8, vx: 13, vy: 0, color: '#67e8f9', dmg: 4, life: 75
        });
        if (selectedPet === 'chispa') {
            bullets.push({
                kind: 'heli', x: helicopterState.x + 68, y: helicopterState.y + 27,
                w: 16, h: 6, vx: 11, vy: 0, color: '#fde047', dmg: 2, life: 75
            });
        }
        playSound(570, 'square', 0.08, 190);
    }

    helicopterState.spawnTimer--;
    if (helicopterState.spawnTimer <= 0 && enemies.length < 4) {
        helicopterState.spawnTimer = 145;
        enemies.push({
            type: 'interceptor', x: 830, y: 80 + Math.random() * 300,
            w: 42, h: 24, vx: -1.7 - Math.random() * 0.5,
            hp: 3, shootTimer: 150 + Math.random() * 50
        });
    }

    const helicopterHitbox = {
        x: helicopterState.x + 9, y: helicopterState.y + 7, w: 76, h: 36
    };
    for (const enemy of enemies) {
        enemy.x += enemy.vx;
        enemy.shootTimer--;
        if (enemy.shootTimer <= 0) {
            enemy.shootTimer = 175;
            const dx = helicopterHitbox.x + helicopterHitbox.w / 2 - enemy.x;
            const dy = helicopterHitbox.y + helicopterHitbox.h / 2 - enemy.y;
            const angle = Math.atan2(dy, dx);
            enemyBullets.push({
                kind: 'air', x: enemy.x, y: enemy.y + enemy.h / 2, w: 11, h: 8,
                vx: Math.cos(angle) * 2.6, vy: Math.sin(angle) * 2.6, dmg: 5, life: 150
            });
        }
        if (rectIntersect(enemy, helicopterHitbox) && helicopterState.invulnerable === 0) {
            enemy.hp = 0;
            helicopterState.health -= 8;
            helicopterState.invulnerable = 48;
            spawnParticles(helicopterState.x + 60, helicopterState.y + 24, '#fb923c', 12);
        }
    }
    enemies = enemies.filter(enemy => enemy.hp > 0 && enemy.x > -60);

    if (activeBoss) {
        activeBoss.x = 590 + Math.sin(frameCount * 0.014) * 62;
        activeBoss.y = 105 + Math.sin(frameCount * 0.024) * 72;
        activeBoss.shootTimer--;
        if (activeBoss.shootTimer <= 0) {
            activeBoss.shootTimer = 96;
            const angle = Math.atan2(
                helicopterHitbox.y + helicopterHitbox.h / 2 - (activeBoss.y + activeBoss.h / 2),
                helicopterHitbox.x + helicopterHitbox.w / 2 - activeBoss.x
            );
            for (const spread of [-0.12, 0.12]) {
                enemyBullets.push({
                    kind: 'skybolt', x: activeBoss.x + 8, y: activeBoss.y + 52,
                    w: 14, h: 10, vx: Math.cos(angle + spread) * 3.1,
                    vy: Math.sin(angle + spread) * 3.1, dmg: 6, life: 160
                });
            }
        }
    }

    for (const bullet of bullets) {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;
        bullet.life--;
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            if (!rectIntersect(bullet, enemy)) continue;
            bullet.life = 0;
            enemy.hp -= bullet.dmg;
            spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#facc15', 7);
            if (enemy.hp <= 0) {
                enemies.splice(i, 1);
                addXP(30);
            }
            break;
        }
        if (bullet.life > 0 && activeBoss && rectIntersect(bullet, activeBoss)) {
            bullet.life = 0;
            activeBoss.hp -= bullet.dmg;
            activeBoss.hitFlash = 5;
            spawnParticles(bullet.x, bullet.y, '#67e8f9', 8);
            if (activeBoss.hp <= 0) {
                defeatBoss();
                return;
            }
        }
    }
    bullets = bullets.filter(bullet => bullet.life > 0 && bullet.x < canvas.width + 30);

    for (const bullet of enemyBullets) {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;
        bullet.life--;
        if (helicopterState.invulnerable === 0 && rectIntersect(bullet, helicopterHitbox)) {
            bullet.life = 0;
            helicopterState.health -= bullet.dmg || 5;
            helicopterState.invulnerable = 42;
            spawnParticles(helicopterState.x + 60, helicopterState.y + 24, '#fb923c', 10);
        }
    }
    enemyBullets = enemyBullets.filter(bullet => bullet.life > 0);

    if (helicopterState.health <= 0) {
        showStory([{ speaker: '🚁 HELICÓPTERO', text: '¡El rotor recibió demasiado daño! Caleb y Sarah regresan al último punto seguro para intentarlo otra vez.' }], () => loadLevel(currentLevel));
        return;
    }
    if (frameCount % 12 === 0) updateUI();
}

function updateSpaceMode(lvl) {
    const activeP = getActivePlayers();
    spaceProgress++;

    // Generar enemigos espaciales y meteoritos
    if (!activeBoss && frameCount % 55 === 0) {
        const kind = Math.random() < 0.5 ? 'ufo' : 'space_octo';
        enemies.push({
            type: kind, x: 60 + Math.random() * 680, y: -30, w: 36, h: 32,
                     vx: (Math.random() - 0.5) * 2, vy: 2.0, hp: kind === 'space_octo' ? 3 : 2, shootTimer: 50
        });
    }

    for (const en of enemies) {
        en.x += en.vx * 0.78; en.y += en.vy * 0.78;
        if (en.x < 20 || en.x > 740) en.vx *= -1;
        en.shootTimer--;
        if (en.shootTimer <= 0) {
            en.shootTimer = 95;
            enemyBullets.push({ kind: 'enemy', x: en.x + 14, y: en.y + 28, w: 8, h: 12, vx: 0, vy: 4.2, life: 120 });
        }
    }
    enemies = enemies.filter(en => en.y < 500);

    if (activeBoss) {
        activeBoss.x += activeBoss.vx * 0.78;
        if (activeBoss.x <= activeBoss.minX || activeBoss.x >= activeBoss.maxX) activeBoss.vx *= -1;
        if (activeBoss.hitFlash > 0) activeBoss.hitFlash--;
        activeBoss.shootTimer--;
        if (activeBoss.shootTimer <= 0) {
            activeBoss.shootTimer = 45;
            enemyBullets.push({ kind: 'enemy', x: activeBoss.x + 30, y: activeBoss.y + 70, w: 10, h: 14, vx: -1.2, vy: 4.5, life: 120 });
            enemyBullets.push({ kind: 'enemy', x: activeBoss.x + 90, y: activeBoss.y + 70, w: 10, h: 14, vx: 0, vy: 4.8, life: 120 });
            enemyBullets.push({ kind: 'enemy', x: activeBoss.x + 140, y: activeBoss.y + 70, w: 10, h: 14, vx: 1.2, vy: 4.5, life: 120 });
        }
    }

    // Movimiento 4 direcciones de las Naves de Caleb y Sarah
    activeP.forEach(p => {
        if (p.invulnTimer > 0) p.invulnTimer--;
        if (p.shootCooldown > 0) p.shootCooldown--;
        const isSingle = gameMode !== '2p';
const left = (p.id === 1 && !isSingle) ? keys['KeyA'] : (isSingle ? (keys['KeyA'] || keys['ArrowLeft']) : keys['ArrowLeft']);
const right = (p.id === 1 && !isSingle) ? keys['KeyD'] : (isSingle ? (keys['KeyD'] || keys['ArrowRight']) : keys['ArrowRight']);
const up = (p.id === 1 && !isSingle) ? keys['KeyW'] : (isSingle ? (keys['KeyW'] || keys['ArrowUp']) : keys['ArrowUp']);
const down = (p.id === 1 && !isSingle) ? keys['KeyS'] : (isSingle ? (keys['KeyS'] || keys['ArrowDown']) : keys['ArrowDown']);
const shoot = (p.id === 1 && !isSingle) ? keys['KeyF'] : (isSingle ? (keys['KeyF'] || keys['KeyK'] || keys['Space']) : (keys['KeyK'] || keys['Slash']));
if (left) p.x -= 5;
if (right) p.x += 5;
if (up) p.y -= 5;
if (down) p.y += 5;
p.x = Math.max(15, Math.min(755, p.x));
p.y = Math.max(80, Math.min(410, p.y));
if (shoot && p.shootCooldown === 0) {
    p.shootCooldown = 12;
    const color = p.id === 1 ? '#4cc9f0' : '#ff758f';
    bullets.push({ kind: 'plasma', x: p.x + 8, y: p.y - 12, w: 8, h: 18, vx: 0, vy: -10, color, dmg: 2, life: 55 });
    bullets.push({ kind: 'plasma', x: p.x - 4, y: p.y - 4, w: 6, h: 14, vx: -1.5, vy: -9.5, color: '#fee440', dmg: 1, life: 55 });
    bullets.push({ kind: 'plasma', x: p.x + 20, y: p.y - 4, w: 6, h: 14, vx: 1.5, vy: -9.5, color: '#fee440', dmg: 1, life: 55 });
    playSound(720, 'sine', 0.07, 1100);
}
for (const en of enemies) if (rectIntersect(p, en)) damagePlayer(p);
});
// Proyectiles espaciales
for (const b of bullets) {
    b.x += b.vx; b.y += b.vy; b.life--;
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (rectIntersect(b, enemies[i])) {
            b.life = 0; enemies[i].hp -= b.dmg;
            spawnParticles(b.x, b.y, b.color, 8);
            if (enemies[i].hp <= 0) { addXP(30); enemies.splice(i, 1); }
        }
    }
    if (activeBoss && rectIntersect(b, activeBoss)) {
        b.life = 0; activeBoss.hp -= b.dmg; activeBoss.hitFlash = 5;
        spawnParticles(b.x, b.y, '#fee440', 8);
        if (activeBoss.hp <= 0) {
            activeBoss = null; enemyBullets = [];
            showStory([
                { speaker: '👨 PAPÁ LIBERADO', text: '¡Caleb, Sarah! Destruyeron la Nave Nodriza y me salvaron. ¡Son los mejores!' },
                { speaker: '👦👧 LOS AVENTUREROS CYS', text: '¡Misión cumplida, Papá! Volvamos a casa.' }
            ], () => loadLevel(currentLevel + 1));
        }
    }
}
bullets = bullets.filter(b => b.life > 0 && b.y > -20);
for (const eb of enemyBullets) {
    eb.x += eb.vx; eb.y += eb.vy; eb.life--;
    activeP.forEach(p => { if (rectIntersect(eb, p)) { eb.life = 0; damagePlayer(p); } });
}
enemyBullets = enemyBullets.filter(eb => eb.life > 0 && eb.y < 480);
if (!activeBoss && spaceProgress >= lvl.duration) {
    addXP(120);
    loadLevel(currentLevel + 1);
}
}
function updatePlatformMode(lvl) {
    const activeP = getActivePlayers();
    for (const door of lvl.doors || []) {
        if (door.open) door.openProgress = Math.min(door.h, door.openProgress + 4);
    }
    for (const cloud of lvl.cloudPlatforms || []) {
        cloud.x = cloud.baseX + Math.sin((frameCount + cloud.phase * 30) * cloud.speed) * cloud.range;
        cloud.y = cloud.baseY + Math.sin((frameCount + cloud.phase * 24) * cloud.speed * 0.7) * 5;
    }
    const platforms = [
        ...lvl.platforms,
        ...(lvl.crumblePlatforms || []).filter(platform => !platform.gone),
        ...(lvl.mazeWalls || []),
        ...(lvl.climbWalls || []),
        ...(lvl.doors || []).filter(door => !door.open),
        ...(lvl.cloudPlatforms || []),
        ...trucks,
        ...barrels.filter(barrel => !barrel.destroyed)
    ];
    for (const platform of lvl.crumblePlatforms || []) {
        if (platform.started && platform.timer > 0) platform.timer--;
        if (platform.started && platform.timer <= 0) platform.gone = true;
    }
    for (const bird of birds) {
        bird.x += bird.vx;
        if (bird.x <= bird.minX || bird.x + bird.w >= bird.maxX) bird.vx *= -1;
        bird.y = bird.baseY + Math.sin(frameCount * 0.08 + bird.phase) * bird.amplitude;
        activeP.forEach(p => { if (rectIntersect(p, bird)) damagePlayer(p); });
    }
    for (const en of enemies) {
        if (en.stunTimer > 0) {
            en.stunTimer--;
            continue;
        }
        if (en.type === 'copyling') {
            const target = activeP.reduce((closest, player) =>
                Math.abs(player.x - en.x) < Math.abs(closest.x - en.x) ? player : closest, activeP[0]);
            if (Math.abs(target.x - en.x) < 280) en.vx = Math.sign(target.x - en.x || 1) * 1.15;
            en.copyTimer = (en.copyTimer ?? en.shootTimer ?? 130) - 1;
            if (Math.abs(target.x - en.x) < 300 && en.copyTimer <= 0) {
                en.copyTimer = 175;
                const angle = Math.atan2(target.y + target.h / 2 - en.y, target.x + target.w / 2 - en.x);
                enemyBullets.push({
                    kind: 'echo', x: en.x + en.w / 2, y: en.y + en.h / 2,
                    w: 12, h: 12, vx: Math.cos(angle) * 2.4, vy: Math.sin(angle) * 2.4, life: 130
                });
            }
        }
        en.x += en.vx * 0.72;
        if (en.minX !== undefined && (en.x <= en.minX || en.x + en.w >= en.maxX)) en.vx *= -1;
        if (en.type === 'bat' || en.type === 'octopus' || en.type === 'drone' || en.type === 'jetpack') {
            en.baseY ??= en.y;
            en.y = en.baseY + Math.sin(frameCount * (en.type === 'jetpack' ? 0.055 : 0.05) + en.x * 0.015) *
                (en.type === 'jetpack' ? 10 : 11);
        }
        if (['shooter', 'drone', 'sniper', 'jetpack', 'turret'].includes(en.type)) {
            en.shootTimer--;
            if (en.shootTimer <= 0) {
                en.shootTimer = en.type === 'sniper' ? 108 : en.type === 'turret' ? 156 : 132;
                const target = activeP[0];
                if (Math.abs(target.x - en.x) < 420) {
                    const dx = target.x + target.w / 2 - en.x;
                    const dy = target.y + target.h / 2 - en.y;
                    const angle = Math.atan2(dy, dx);
                    const speed = en.type === 'sniper' ? 4.1 : en.type === 'turret' ? 2.5 : 2.9;
                    const spread = en.type === 'sniper' || en.type === 'turret' ? [0] : [-0.12, 0, 0.12];
                    for (const offset of spread) {
                        enemyBullets.push({
                            kind: en.type, x: en.x + en.w / 2, y: en.y + en.h / 2,
                            w: 10, h: 8, vx: Math.cos(angle + offset) * speed,
                            vy: Math.sin(angle + offset) * speed, life: 120
                        });
                    }
                    playSound(en.type === 'sniper' ? 170 : 220, 'square', 0.07, 110);
                }
            }
        }
    }
    if (activeBoss) {
        const target = activeP[0];
        activeBoss.x += activeBoss.vx * 0.72;
        if (activeBoss.x <= activeBoss.minX || activeBoss.x + activeBoss.w >= activeBoss.maxX) activeBoss.vx *= -1;
        if (activeBoss.hitFlash > 0) activeBoss.hitFlash--;
        activeBoss.shootTimer--;
        if (activeBoss.shootTimer <= 0) {
            activeBoss.shootTimer = activeBoss.type === 'brutus' ? 74 : activeBoss.type === 'hydra' ? 64 : 54;
            const dir = target.x > activeBoss.x ? 1 : -1;
            if (activeBoss.type === 'brutus') {
                enemyBullets.push({ kind: 'wrench', x: activeBoss.x + 20, y: activeBoss.y + 45, w: 18, h: 12, vx: dir * 4.1, vy: -0.8, life: 130 });
                enemyBullets.push({ kind: 'oil', x: activeBoss.x + 30, y: activeBoss.y + 60, w: 18, h: 18, vx: dir * 3, vy: -2.8, gravity: 0.12, life: 140 });
                activeBoss.chargeTimer = (activeBoss.attackCount || 0) % 3 === 2 ? 30 : 0;
                activeBoss.attackCount = (activeBoss.attackCount || 0) + 1;
                activeBoss.minionWave = (activeBoss.minionWave || 0) + 1;
                if (activeBoss.minionWave % 2 === 0 && enemies.length < 3) enemies.push({
                    type: 'shooter', x: activeBoss.x + 80, y: 360, w: 26, h: 34,
                    minX: Math.max(70, activeBoss.x - 170), maxX: Math.min(lvl.width - 30, activeBoss.x + 170),
                    vx: -0.8, hp: 3, shootTimer: 125
                });
                playSound(300, 'sawtooth', 0.12, 90);
            } else if (activeBoss.type === 'hydra') {
                const dx = target.x - activeBoss.x;
                const dy = target.y - activeBoss.y;
                const angle = Math.atan2(dy, dx);
                for (const offset of [-0.22, 0, 0.22]) {
                    enemyBullets.push({
                        kind: 'harpoon', x: activeBoss.x + 20, y: activeBoss.y + 45,
                        w: 16, h: 7, vx: Math.cos(angle + offset) * 3.9,
                        vy: Math.sin(angle + offset) * 3.9, life: 130
                    });
                }
                if (enemies.length < 4) enemies.push({
                    type: 'drone', x: activeBoss.x, y: activeBoss.y - 30,
                    w: 32, h: 24, minX: 120, maxX: lvl.width - 80, vx: 1.4, hp: 5, shootTimer: 65
                });
                playSound(240, 'sawtooth', 0.11, 120);
            } else if (activeBoss.type === 'director') {
                for (const offset of [-0.42, -0.21, 0, 0.21, 0.42]) {
                    enemyBullets.push({
                        kind: 'energy', x: activeBoss.x + activeBoss.w / 2, y: activeBoss.y + 42,
                        w: 13, h: 13, vx: Math.cos(offset + (dir === 1 ? 0 : Math.PI)) * 3.8,
                        vy: Math.sin(offset + (dir === 1 ? 0 : Math.PI)) * 3.8, life: 130
                    });
                }
                activeBoss.minionWave = (activeBoss.minionWave || 0) + 1;
                if (activeBoss.minionWave % 2 === 0 && enemies.length < 3) enemies.push({
                    type: 'jetpack', x: activeBoss.x + 70, y: 245, w: 26, h: 32,
                    minX: Math.max(70, activeBoss.x - 170), maxX: Math.min(lvl.width - 30, activeBoss.x + 170),
                    vx: -0.9, hp: 3, shootTimer: 130
                });
                playSound(170, 'sawtooth', 0.16, 55);
            } else {
                enemyBullets.push({ kind: 'energy', x: activeBoss.x + 20, y: activeBoss.y + 40, w: 14, h: 14, vx: dir * 5.0, vy: 0, life: 130 });
            }
        }
        if (activeBoss.type === 'brutus' && activeBoss.chargeTimer > 0) {
            activeBoss.chargeTimer--;
            activeBoss.x += (target.x > activeBoss.x ? 1 : -1) * 3.5;
            activeBoss.x = Math.max(activeBoss.minX, Math.min(activeBoss.maxX, activeBoss.x));
        }
    }
    for (const eb of enemyBullets) {
        eb.x += eb.vx; eb.y += eb.vy; eb.vy += eb.gravity || 0; eb.life--;
        activeP.forEach(p => { if (rectIntersect(eb, p)) { eb.life = 0; damagePlayer(p); } });
    }
    enemyBullets = enemyBullets.filter(eb => eb.life > 0);
    for (const b of bullets) {
        b.x += b.vx; b.y += b.vy;
        if (b.gravity) b.vy += b.gravity;
        b.life--;
        for (const barrel of barrels) {
            if (barrel.destroyed || !rectIntersect(b, barrel)) continue;
            b.life = 0;
            barrel.hp = (barrel.hp || 2) - b.dmg;
            if (barrel.hp <= 0) explodeBarrel(barrel);
            break;
        }
        if (b.life <= 0) continue;
        for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            if (rectIntersect(b, en)) {
                b.life = 0; en.hp -= b.dmg;
                spawnParticles(en.x + en.w / 2, en.y + en.h / 2, b.color, 8);
                playSound(320, 'sine', 0.08, 180);
                if (en.hp <= 0) {
                    addXP(25);
                    spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#fee440', 14);
                    enemies.splice(i, 1);
                }
            }
        }
        if (activeBoss && rectIntersect(b, activeBoss)) {
            b.life = 0; activeBoss.hp -= b.dmg; activeBoss.hitFlash = 6;
            spawnParticles(b.x, b.y, b.color, 10);
            playSound(280, 'triangle', 0.1, 140);
            if (activeBoss.hp <= 0) {
                defeatBoss();
                return;
            }
        }
    }
    bullets = bullets.filter(b => b.life > 0 && b.x > cameraX - 60 && b.x < cameraX + 860);
    activeP.forEach((p, idx) => {
        if (!storyBox.classList.contains('hidden')) return;
        if (p.invulnTimer > 0) p.invulnTimer--;
        if (p.shootCooldown > 0) p.shootCooldown--;
        if (p.pet.emoteTimer > 0) p.pet.emoteTimer--;
        const isSingle = gameMode !== '2p';
        const left = (p.id === 1 && !isSingle) ? keys['KeyA'] : (isSingle ? (keys['KeyA'] || keys['ArrowLeft']) : keys['ArrowLeft']);
        const right = (p.id === 1 && !isSingle) ? keys['KeyD'] : (isSingle ? (keys['KeyD'] || keys['ArrowRight']) : keys['ArrowRight']);
        const up = (p.id === 1 && !isSingle) ? keys['KeyW'] : (isSingle ? (keys['KeyW'] || keys['ArrowUp'] || keys['Space']) : keys['ArrowUp']);
        const down = (p.id === 1 && !isSingle) ? keys['KeyS'] : (isSingle ? (keys['KeyS'] || keys['ArrowDown']) : keys['ArrowDown']);
        const previousWallSide = p.wallSide || 0;
        p.wallSide = 0;
        const dashKey = p.id === 1 ? (keys['KeyQ'] || keys['ShiftLeft']) : false;
        const shootKey = (p.id === 1 && !isSingle) ? keys['KeyF'] : (isSingle ? (keys['KeyF'] || keys['KeyK']) : (keys['KeyK'] || keys['Slash']));
        p.inWater = lvl.waterY !== undefined && p.y + p.h > lvl.waterY;
        if (p.inWater) {
            if (!p.wasInWater && selectedPet === 'burbujas') p.hp = Math.min(p.maxHp, p.hp + 1);
            p.oxygen -= selectedPet === 'burbujas' ? 0.012 : 0.04;
            p.vx += lvl.current * (selectedPet === 'tortu' ? 0.3 : 1);
            if (up) p.vy -= 0.18;
            if (down) p.vy += 0.2;
            if (p.oxygen <= 0) {
                damagePlayer(p);
                p.oxygen = 55;
            }
            if (frameCount % 30 === 0) updateUI();
        } else {
            p.oxygen = Math.min(100, p.oxygen + 0.25);
        }
        p.wasInWater = p.inWater;
        if (shootKey && p.shootCooldown === 0) {
            const bx = p.facing === 1 ? p.x + p.w : p.x - 12;
            const cooldownScale = selectedPet === 'chispa' ? 0.72 : 1;
            if (activeElement === 'normal') {
                p.shootCooldown = 15 * cooldownScale;
                bullets.push({ kind: 'normal', x: bx, y: p.y + 12, w: 10, h: 6, vx: p.facing * 9, vy: 0, color: '#ffffff', dmg: 1, life: 60 });
                playSound(480, 'triangle', 0.07, 260);
            } else if (activeElement === 'fuego') {
                p.shootCooldown = Math.round(13 * cooldownScale);
                bullets.push({ kind: 'fuego', x: bx, y: p.y + 10, w: 14, h: 14, vx: p.facing * 9.5, vy: 0, color: '#ff5400', dmg: 2, life: 65 });
                playSound(320, 'sawtooth', 0.1, 140);
            } else if (activeElement === 'agua') {
                p.shootCooldown = Math.round(14 * cooldownScale);
                bullets.push({ kind: 'agua', x: bx, y: p.y + 12, w: 14, h: 8, vx: p.facing * 9.5, vy: 0, color: '#00b4d8', dmg: 2, life: 65 });
                bullets.push({ kind: 'agua', x: bx, y: p.y + 6, w: 10, h: 6, vx: p.facing * 9, vy: -1.3, color: '#90e0ef', dmg: 1, life: 60 });
                bullets.push({ kind: 'agua', x: bx, y: p.y + 18, w: 10, h: 6, vx: p.facing * 9, vy: 1.3, color: '#90e0ef', dmg: 1, life: 60 });
                playSound(520, 'sine', 0.1, 780);
            } else if (activeElement === 'piedra') {
                p.shootCooldown = Math.round(16 * cooldownScale);
                bullets.push({ kind: 'piedra', x: bx, y: p.y + 8, w: 15, h: 15, vx: p.facing * 8.2, vy: -2.5, gravity: 0.16, color: '#adb5bd', dmg: 3, life: 70 });
                playSound(210, 'triangle', 0.12, 90);
            } else if (activeElement === 'viento') {
                p.shootCooldown = Math.round(10 * cooldownScale);
                bullets.push({ kind: 'viento', x: bx, y: p.y + 6, w: 18, h: 18, vx: p.facing * 12, vy: Math.sin(frameCount * 0.5) * 2, color: '#06d6a0', dmg: 2, life: 60 });
                playSound(680, 'sine', 0.08, 950);
            } else if (activeElement === 'plasma') {
                p.shootCooldown = Math.round(9 * cooldownScale);
                bullets.push({ kind: 'plasma', x: bx, y: p.y + 10, w: 32, h: 8, vx: p.facing * 14, vy: 0, color: '#e0aaff', dmg: 3, life: 55 });
                playSound(980, 'square', 0.08, 350);
            }
        }
        if (p.id === 1 && dashKey && !prevAction[idx] && p.canDash && !p.isDashing) {
            let dx = (right ? 1 : 0) - (left ? 1 : 0), dy = (down ? 1 : 0) - (up ? 1 : 0);
            if (dx === 0 && dy === 0) dx = p.facing;
            const len = Math.hypot(dx, dy);
            p.dashDir = { x: dx / len, y: dy / len };
            p.isDashing = true; p.canDash = false; p.dashTimer = 8;
            playSound(520, 'sine', 0.12, 220);
        }
        prevAction[idx] = dashKey;
        if (p.isDashing) {
            p.vx = p.dashDir.x * 10; p.vy = p.dashDir.y * 10; p.dashTimer--;
            p.trail.push({ x: p.x, y: p.y, alpha: 0.6 });
            if (p.dashTimer <= 0) { p.isDashing = false; p.vx *= 0.5; p.vy *= 0.5; }
        } else {
            const speed = p.speed + (selectedPet === 'luna' ? 1 : 0);
            if (left) { p.vx = -speed; p.facing = -1; p.animFrame += 0.22; }
            else if (right) { p.vx = speed; p.facing = 1; p.animFrame += 0.22; }
            else { p.vx *= 0.75; p.animFrame = 0; }
            const inWind = (lvl.windZones || []).some(zone => rectIntersect(p, zone));
            const gliding = selectedPet === 'pico' && inWind && p.vy > 0;
            const grav = p.inWater ? 0.1 : gliding ? p.gravity * 0.38 : (p.id === 2 && p.vy > 0) ? p.gravity * 0.65 : p.gravity;
            p.vy += grav;
            if (previousWallSide && p.vy > 0 &&
                ((previousWallSide > 0 && right) || (previousWallSide < 0 && left))) {
                p.vy = Math.min(p.vy, 2.2);
            }
            if (lvl.mode === 'climb') {
                const ladder = (lvl.ladders || []).find(item => rectIntersect(p, { x: item.x, y: item.y, w: item.w || 28, h: item.h }));
                p.onLadder = Boolean(ladder && (up || down || p.onLadder));
                if (ladder && up) p.vy = -3.2;
                else if (ladder && down) p.vy = 3.2;
                else if (ladder && p.onLadder) p.vy = 0;
                else if (!ladder) p.onLadder = false;
            }
            for (const zone of lvl.windZones || []) {
                if (rectIntersect(p, zone)) {
                    const resistance = selectedPet === 'tortu' ? 0.35 : selectedPet === 'pico' ? 0.5 : 1;
                    p.vx += zone.force * resistance;
                    p.vy += Math.abs(zone.force) * 0.12;
                }
            }
        }
        if (p.onGround) { if (p.id === 1) p.canDash = true; p.jumpsLeft = selectedPet === 'luna' ? 3 : 2; }
        if (up && !p.onLadder && !prevJump[idx] && (p.jumpsLeft > 0 || previousWallSide)) {
            if (previousWallSide) {
                p.vy = p.jumpForce * 0.92;
                p.vx = -previousWallSide * 5.2;
                p.jumpsLeft = Math.max(1, p.jumpsLeft);
                spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#67e8f9', 8);
                playSound(460, 'triangle', 0.12, 760);
            } else {
                p.vy = p.jumpForce; p.jumpsLeft--;
                playSound(340, 'sine', 0.1, 560);
                spawnParticles(p.x + p.w / 2, p.y + p.h, '#fff', 5);
            }
            p.isDashing = false;
        }
        prevJump[idx] = up;
        p.x += p.vx;
        if (p.x < 0) p.x = 0;
        if (p.x + p.w > lvl.width) p.x = lvl.width - p.w;
        for (const plat of platforms) {
            if (rectIntersect(p, plat)) {
                if (plat.wallClimb && p.vx !== 0) p.wallSide = Math.sign(p.vx);
                if (p.vx > 0) p.x = plat.x - p.w;
                else if (p.vx < 0) p.x = plat.x + plat.w;
                p.vx = 0;
            }
        }
        for (const crate of secretCrates) {
            if (crate.broken || !rectIntersect(p, crate)) continue;
            if (p.id === 1 && p.isDashing) {
                crate.broken = true;
                spawnMemoryPickup(crate.clue, crate.x + crate.w / 2 - 8, crate.y - 20);
                spawnParticles(crate.x + crate.w / 2, crate.y + crate.h / 2, '#facc15', 18);
                document.getElementById('mission-text').textContent = '¡Caleb abrió un escondite! Recoge la grabación';
                continue;
            }
            if (p.vx > 0) p.x = crate.x - p.w;
            else if (p.vx < 0) p.x = crate.x + crate.w;
            else p.x = p.x + p.w / 2 < crate.x + crate.w / 2 ? crate.x - p.w : crate.x + crate.w;
            p.vx = 0;
        }
        p.y += p.vy; p.onGround = false;
        for (const plat of platforms) {
            if (rectIntersect(p, plat)) {
                if (p.vy > 0) {
                    p.y = plat.y - p.h; p.onGround = true; p.safeX = p.x; p.safeY = p.y;
                    if (lvl.crumblePlatforms && lvl.crumblePlatforms.includes(plat) && !plat.started) {
                        plat.started = true; plat.timer = 45;
                    }
                    if ((lvl.cloudPlatforms || []).includes(plat)) {
                        p.vy = plat.boost;
                        p.onGround = false;
                        spawnParticles(p.x + p.w / 2, plat.y, '#e0f2fe', 8);
                        playSound(540, 'sine', 0.12, 980);
                    } else {
                        p.vy = 0;
                    }
                }
                else {
                    if (p.vy < 0) p.y = plat.y + plat.h;
                    p.vy = 0;
                }
            }
        }
        for (const crate of secretCrates) {
            if (crate.broken || !rectIntersect(p, crate)) continue;
            if (p.vy > 0) {
                p.y = crate.y - p.h;
                p.onGround = true;
                p.safeX = p.x;
                p.safeY = p.y;
            } else if (p.vy < 0) {
                p.y = crate.y + crate.h;
            } else {
                p.x = p.x + p.w / 2 < crate.x + crate.w / 2 ? crate.x - p.w : crate.x + crate.w;
            }
            p.vy = 0;
        }
        if (p.y > canvas.height + cameraY) rescueBubble(p);
        for (const en of enemies) if (rectIntersect(p, en)) damagePlayer(p);
        if (activeBoss && rectIntersect(p, activeBoss)) damagePlayer(p);
        for (const hazard of lvl.hazards || []) {
            if (isHazardActive(hazard) && rectIntersect(p, hazard)) damagePlayer(p);
        }
        for (const passage of secretPassages) {
            if (passage.revealed || p.id !== 2 || !rectIntersect(p, passage)) continue;
            passage.revealed = true;
            spawnMemoryPickup(passage.clue, passage.x + passage.w / 2 - 8, passage.y - 12);
            document.getElementById('mission-text').textContent = '¡Sarah encontró un hueco secreto!';
            spawnParticles(passage.x + passage.w / 2, passage.y + passage.h / 2, '#f472b6', 16);
        }
        for (let i = secretPickups.length - 1; i >= 0; i--) {
            const pickup = secretPickups[i];
            if (!rectIntersect(p, pickup)) continue;
            collectMemory(pickup.clue);
            secretPickups.splice(i, 1);
            break;
        }
        for (const gate of lvl.waterGates || []) {
            if (!waterGateIsOpen(gate) && rectIntersect(p, gate)) {
                p.x = p.safeX;
                p.vx = 0;
                damagePlayer(p);
            }
        }
        for (const bubble of lvl.airPockets || []) {
            if (!bubble.collected && Math.hypot(p.x - bubble.x, p.y - bubble.y) < bubble.radius + 12) {
                bubble.collected = true; p.oxygen = 100;
                spawnParticles(bubble.x, bubble.y, '#7dd3fc', 14);
                playSound(720, 'sine', 0.15, 1100);
            }
        }
        for (const plate of lvl.pressurePlates || []) {
            if (!plate.activated && p.onGround && rectIntersect(p, plate)) activatePressurePlate(plate);
        }
        const magnetRange = p.id === 1 ? 80 : 45;
        for (let i = lvl.gems.length - 1; i >= 0; i--) {
            const g = lvl.gems[i];
            if (Math.hypot(p.x - g.x, p.y - g.y) < magnetRange) {
                lvl.gems.splice(i, 1); gemsCollected++; addXP(20);
                playSound(660, 'sine', 0.15, 990);
                spawnParticles(g.x, g.y, '#00f5d4', 10);
            }
        }
        if (selectedPet === 'max') {
            for (let i = (lvl.secretGems || []).length - 1; i >= 0; i--) {
                const gem = lvl.secretGems[i];
                if (!gem.collected && Math.hypot(p.x - gem.x, p.y - gem.y) < magnetRange) {
                    gem.collected = true; gemsCollected++; addXP(35);
                    spawnParticles(gem.x, gem.y, '#facc15', 16);
                    playSound(880, 'sine', 0.18, 1320);
                }
            }
        }
        // Mascota realiza actividad en el Altar de Tarea cuando el jugador se acerca
        const t = lvl.task;
        const distToTask = Math.abs(p.x - (t.x + t.w / 2));
        const commandedPlate = (lvl.pressurePlates || []).find(plate =>
            !plate.activated && plate.id === p.pet.commandedPlateId
        );
        if (commandedPlate) {
            p.pet.taskWorking = false;
            const targetX = commandedPlate.x + commandedPlate.w / 2 - 10;
            const targetY = commandedPlate.y - 18;
            p.pet.x += (targetX - p.pet.x) * 0.18;
            p.pet.y += (targetY - p.pet.y) * 0.18;
            if (Math.abs(targetX - p.pet.x) < 10 && Math.abs(targetY - p.pet.y) < 10) {
                activatePressurePlate(commandedPlate);
                p.pet.commandedPlateId = null;
                p.pet.emoteTimer = 90;
            }
        } else if (!t.done && distToTask < 130) {
            p.pet.taskWorking = true;
            p.pet.x += ((t.x + t.w / 2) - p.pet.x) * 0.15;
            p.pet.y += ((t.y + t.h - 14) - p.pet.y) * 0.15;
            t.progress++;
            if (frameCount % 5 === 0) spawnParticles(t.x + t.w / 2, t.y + t.h - 8, '#fee440', 4);
            if (t.progress >= t.goal) {
                t.done = true; p.pet.taskWorking = false;
                addXP(70); grantRandomPower();
                document.getElementById('mission-text').textContent = `🎲 ¡Tu mascota activó el poder de ${activeElement.toUpperCase()}!`;
            }
        } else {
            p.pet.taskWorking = false;
            const targetX = p.x - p.facing * 28;
            p.pet.x += (targetX - p.pet.x) * 0.12;
            p.pet.y += (p.y + (p.h - 14) - p.pet.y) * 0.15;
        }
        if (selectedPet === 'max' && p.id === 1 && !p.pet.taskWorking) {
            p.pet.shootTimer++;
            if (p.pet.shootTimer >= 95) {
                p.pet.shootTimer = 0;
                const nearEn = enemies.find(e => Math.abs(e.x - p.pet.x) < 260);
                const targetObj = nearEn || (activeBoss && Math.abs(activeBoss.x - p.pet.x) < 300 ? activeBoss : null);
                if (targetObj) {
                    const dir = targetObj.x > p.pet.x ? 1 : -1;
                    bullets.push({ kind: 'petstar', x: p.pet.x + 8, y: p.pet.y, w: 8, h: 8, vx: dir * 7.5, vy: -0.4, color: '#fee440', dmg: 1, life: 45 });
                }
            }
        }
        p.trail.forEach(tr => tr.alpha -= 0.08);
        p.trail = p.trail.filter(tr => tr.alpha > 0);
    });
    const avgX = activeP.reduce((acc, p) => acc + p.x, 0) / activeP.length;
    if (lvl.mode === 'climb') {
        const avgY = activeP.reduce((acc, p) => acc + p.y, 0) / activeP.length;
        const targetCamY = Math.max(-lvl.worldHeight + canvas.height, Math.min(0, avgY - 250));
        cameraY += (targetCamY - cameraY) * 0.12;
        cameraX = 0;
    } else {
        const targetCam = Math.max(0, Math.min(lvl.width - canvas.width, avgX - 320));
        cameraX += (targetCam - cameraX) * 0.1;
    }
    if (!activeBoss && activeP.every(p => rectIntersect(p, lvl.goal))) {
        if (lvl.rescuePoint && !lvl.task.done) {
            document.getElementById('mission-text').textContent = 'Completa el panel de Frederick para abrir la compuerta';
        } else {
            playSound(440, 'sine', 0.25, 880);
            finishLevel();
        }
    }
}
