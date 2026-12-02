const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const menuBg = document.getElementById('menu-bg');
const bgCtx = menuBg.getContext('2d');
const overlay = document.getElementById('overlay');
const storyBox = document.getElementById('story-box');

let gameStarted = false, gameMode = '2p', soundEnabled = true, musicEnabled = true;
let currentLevel = 0, gemsCollected = 0, xp = 0, xpLevel = 1;
let cameraX = 0, cameraY = 0, frameCount = 0;
let selectedPet = 'max', petAbilityCooldown = 0;
let vehicleProgress = 0, vehicleHealth = 100, driveWeaponCooldown = 0;
let birds = [], barrels = [], trucks = [], explosions = [];
const PLAYER_CAR_X = 138, PLAYER_CAR_WIDTH = 112;
let helicopterState = { x: 120, y: 220, health: 100, progress: 0, cooldown: 0, spawnTimer: 0, invulnerable: 0 };
let miniGameState = { active: false, sequence: [], progress: 0, type: 'sequence' };
let wordSearchState = { selected: [], found: [], foundCells: [], hintWord: null };

let activeElement = 'normal';
let elementTimer = 0;

// Escenas especiales: Absorción de poder y Ayuda Suprema entre hermanos
let absorbScene = { active: false, timer: 0, color: '#4cc9f0', powerLabel: '' };
let siblingAid = { active: false, timer: 0, helperId: 1, targetPlayer: null };
let storyQueue = [], onStoryEnd = null;
let particles = [], bullets = [], enemyBullets = [], enemies = [], activeBoss = null, spaceProgress = 0;

const petCatalog = {
    max: { name: 'Max', species: 'Perro robótico', active: 'Ladrido sónico: aturde enemigos cercanos', passive: 'Revela gemas secretas', color: '#c0843d' },
    luna: { name: 'Luna', species: 'Gata ninja', active: 'Impulso felino: recupera saltos y escala', passive: 'Mayor velocidad y salto doble', color: '#4b5563' },
    pico: { name: 'Pico', species: 'Halcón cibernético', active: 'Ataque aéreo: golpea al enemigo cercano', passive: 'Caída lenta en zonas de viento', color: '#b91c1c' },
    tortu: { name: 'Tortu', species: 'Tortuga escudo', active: 'Domo de energía: bloquea daño por 5 s', passive: 'Recibe menos daño al ser golpeada', color: '#16804a' },
    chispa: { name: 'Chispa', species: 'Hurón eléctrico', active: 'Sobrecarga: desactiva torretas y trampas', passive: 'Armas del auto recargan más rápido', color: '#eab308' },
    burbujas: { name: 'Burbujas', species: 'Nutria ingeniera', active: 'Impulso de burbujas: recupera salud y salta', passive: 'Obtiene una curación adicional en los mini retos', color: '#168aad' }
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let musicStep = 0;
const musicProfiles = {
    1: { interval: 390, wave: 'triangle', melody: [392, 440, 523, 587, 523, 440, 392, 330], bass: [98, 110, 131, 147], boss: { interval: 250, wave: 'sawtooth', melody: [196, 262, 294, 349, 294, 262, 220, 196], bass: [65, 73, 82, 98] } },
    2: { interval: 520, wave: 'sine', melody: [220, 262, 294, 262, 196, 220, 247, 196], bass: [73, 82, 98, 82], boss: { interval: 285, wave: 'triangle', melody: [147, 196, 220, 262, 220, 196, 164, 147], bass: [55, 65, 73, 65] } },
    3: { interval: 430, wave: 'triangle', melody: [262, 294, 330, 392, 440, 523, 440, 392], bass: [87, 98, 110, 131], boss: { interval: 265, wave: 'sawtooth', melody: [175, 220, 262, 330, 262, 220, 196, 175], bass: [58, 65, 73, 87] } },
    4: { interval: 470, wave: 'sine', melody: [330, 392, 440, 392, 349, 392, 523, 440], bass: [82, 98, 110, 98], boss: { interval: 230, wave: 'square', melody: [165, 220, 247, 330, 294, 247, 220, 165], bass: [55, 73, 82, 73] } },
    5: { interval: 400, wave: 'triangle', melody: [392, 523, 587, 659, 587, 523, 440, 523], bass: [98, 131, 147, 131], boss: { interval: 245, wave: 'sawtooth', melody: [196, 247, 294, 392, 349, 294, 247, 220], bass: [65, 82, 98, 82] } },
    6: { interval: 450, wave: 'sine', melody: [294, 349, 392, 440, 392, 349, 330, 262], bass: [73, 87, 98, 110], boss: { interval: 260, wave: 'triangle', melody: [175, 220, 294, 349, 330, 262, 220, 196], bass: [58, 73, 87, 73] } },
    7: { interval: 560, wave: 'triangle', melody: [392, 440, 523, 440, 392, 330, 349, 392], bass: [98, 110, 131, 98], boss: { interval: 300, wave: 'sawtooth', melody: [196, 247, 294, 330, 294, 247, 220, 196], bass: [65, 82, 98, 82] } }
};
let lastMusicAt = 0;
let musicTrackKey = '';

function playMusicNote(frequency, wave, duration, volume) {
    const oscillator = audioCtx.createOscillator(), gain = audioCtx.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, audioCtx.currentTime + duration);
    oscillator.connect(gain); gain.connect(audioCtx.destination);
    oscillator.start(); oscillator.stop(audioCtx.currentTime + duration);
}

setInterval(() => {
    if (!gameStarted || !musicEnabled || !storyBox.classList.contains('hidden')) return;
    const episode = levels[currentLevel]?.episode || 1;
    const bossBattle = Boolean(activeBoss);
    const profile = musicProfiles[episode] || musicProfiles[1];
    const track = bossBattle ? profile.boss : profile;
    const trackKey = `${episode}-${bossBattle ? 'boss' : 'stage'}`;
    if (trackKey !== musicTrackKey) {
        musicTrackKey = trackKey;
        musicStep = 0;
        lastMusicAt = 0;
    }
    const now = Date.now();
    if (now - lastMusicAt < track.interval) return;
    lastMusicAt = now;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const duration = track.interval / 1000 * 0.82;
    playMusicNote(track.melody[musicStep % track.melody.length], track.wave, duration, bossBattle ? 0.035 : 0.025);
    if (musicStep % 2 === 0) {
        const bass = track.bass[(musicStep / 2) % track.bass.length];
        playMusicNote(bass, 'sine', duration * 1.25, bossBattle ? 0.027 : 0.018);
        const harmony = track.melody[(musicStep + 2) % track.melody.length] * 1.5;
        playMusicNote(harmony, 'triangle', duration * 0.72, bossBattle ? 0.012 : 0.007);
    }
    if (musicStep % 4 === 0) {
        playMusicNote(track.melody[musicStep % track.melody.length] * 2, 'triangle', duration * 0.32, bossBattle ? 0.009 : 0.005);
    }
    musicStep++;
}, 80);

function playSound(freq, type, duration, slideTo = null) {
    if (!soundEnabled) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + duration);
}

function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        particles.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 16 + Math.random() * 12, color });
    }
}

function createPlayer(id) {
    const isCaleb = id === 1;
    return {
        id, name: isCaleb ? 'Caleb' : 'Sarah', age: isCaleb ? 8 : 4,
        w: isCaleb ? 24 : 20, h: isCaleb ? 32 : 24, x: 50, y: 360, safeX: 50, safeY: 360,
        vx: 0, vy: 0, speed: isCaleb ? 4.3 : 4.6, jumpForce: isCaleb ? -9.8 : -9.2, gravity: 0.42,
        hp: 5, maxHp: 5, invulnTimer: 0, shieldTimer: 0, oxygen: 100, wasInWater: false,
        onGround: false, canDash: isCaleb, isDashing: false, dashTimer: 0,
        dashDir: { x: 0, y: 0 }, jumpsLeft: 2, facing: 1,
        shootCooldown: 0, animFrame: 0, trail: [],
        pet: { x: 30, y: 360, type: selectedPet, shootTimer: 0, taskWorking: false, emoteTimer: 0, commandedPlateId: null }
    };
}

const players = [createPlayer(1), createPlayer(2)];

const levels = [
    {
        name: 'El secuestro de Papá', episode: 1, theme: 'street', mode: 'platform', width: 2200,
        intro: [
            { speaker: '📖 HISTORIA', text: 'La Corporación Sombra irrumpe en casa y se lleva al Dr. Frederick. En su mesa queda encendida una pantalla: muestra los nombres de Caleb y Sarah junto a una fecha que todavía no ha llegado.' },
            { speaker: '👦 CALEB', text: '¡No vamos a dejar a Papá! ¡Sigamos sus huellas!' },
            { speaker: '👧 SARAH', text: '¡Espera, Caleb! Hay guardias entre nosotros y la carretera.' }
        ],
        platforms: [
            { x: 0, y: 410, w: 360, h: 50 }, { x: 410, y: 350, w: 330, h: 110 },
            { x: 780, y: 300, w: 420, h: 160 }, { x: 1260, y: 350, w: 400, h: 110 },
            { x: 1720, y: 300, w: 440, h: 160 }
        ],
        trees: [120, 310, 690, 1040, 1510, 1910],
        enemies: [
            { type: 'shooter', x: 205, y: 378, w: 24, h: 30, minX: 150, maxX: 325, vx: 0.8, hp: 2, shootTimer: 150 },
            { type: 'slime', x: 520, y: 326, w: 26, h: 24, minX: 450, maxX: 690, vx: 0.8, hp: 2 },
            { type: 'drone', x: 910, y: 235, w: 32, h: 24, minX: 820, maxX: 1120, vx: -0.75, hp: 3, shootTimer: 170 },
            { type: 'shooter', x: 1450, y: 318, w: 24, h: 30, minX: 1300, maxX: 1600, vx: -0.8, hp: 2, shootTimer: 170 }
        ],
        barrels: [{ x: 590, y: 320, w: 24, h: 30, hp: 2 }, { x: 1535, y: 318, w: 24, h: 30, hp: 2 }],
        gems: [{ x: 290, y: 370 }, { x: 590, y: 310 }, { x: 980, y: 260 }, { x: 1450, y: 310 }, { x: 1900, y: 260 }],
        task: { x: 950, y: 250, w: 80, h: 50, title: 'Abre paso entre los guardias', progress: 0, goal: 45, done: false },
        goal: { x: 2118, y: 240, w: 32, h: 60 },
        outro: [
            { speaker: '👦 CALEB', text: '¡Los guardias huyeron hacia la carretera! Papá dejó un auto preparado en el garaje.' },
            { speaker: '👧 SARAH', text: '¡Vamos, cuchicuchi! ¡Alcancemos a los malos!' },
            { speaker: '📼 GRABACIÓN DE FREDERICK', text: 'Si encuentran mi mensaje, no sigan la señal del convoy. Alguien la está usando para guiarlos... y para guiarlos a ustedes.' }
        ]
    },
    {
        name: 'La Carretera del Caos', episode: 1, theme: 'highway', mode: 'drive', duration: 1350,
        intro: [
            { speaker: '📖 HISTORIA', text: 'En el garaje encuentran el auto blindado que Frederick preparó. La Corporación Sombra huye por la autopista rumbo al tráiler de Brutus.' },
            { speaker: '👦 CALEB', text: 'Yo conduzco. Sarah, activa la torreta: ¡no dejemos que escapen!' },
            { speaker: '👧 SARAH', text: '¡Lista! ¡Por Papá!' }
        ],
        task: { title: 'Alcanza el trailer blindado de Brutus', done: false },
        outro: [
            { speaker: '👦 CALEB', text: '¡Lo logramos! El tráiler está perdiendo velocidad. Ya casi alcanzamos a Brutus.' },
            { speaker: '👧 SARAH', text: '¡Aterricemos y preguntemos por Papá! Esta vez no se nos escapan.' }
        ]
    },
{
    name: 'Carretera del Bosque', episode: 1, theme: 'forest', mode: 'platform', width: 4800,
    platforms: [
        { x: 0, y: 410, w: 400, h: 50 }, { x: 450, y: 350, w: 380, h: 110 },
        { x: 880, y: 290, w: 400, h: 170 }, { x: 1330, y: 330, w: 450, h: 130 },
        { x: 1830, y: 270, w: 570, h: 190 }
    ],
    trees: [120, 310, 700, 1100, 1640, 2050, 2600, 3200, 3700],
    enemies: [
        { type: 'bear', x: 540, y: 308, w: 48, h: 42, minX: 460, maxX: 780, vx: 1.0, hp: 5 },
        { type: 'bat', x: 1050, y: 200, w: 28, h: 18, baseY: 200, vx: -1.2, minX: 900, maxX: 1240, hp: 2 },
        { type: 'rat', x: 930, y: 264, w: 26, h: 26, minX: 900, maxX: 1240, vx: 1.1, hp: 2 },
        { type: 'wolf', x: 1420, y: 292, w: 38, h: 38, minX: 1350, maxX: 1740, vx: -0.85, hp: 4 },
        { type: 'tiger', x: 1900, y: 232, w: 44, h: 38, minX: 1850, maxX: 2310, vx: 0.75, hp: 5 },
        { type: 'shooter', x: 2050, y: 240, w: 24, h: 30, minX: 1860, maxX: 2280, vx: -1.0, hp: 3, shootTimer: 80 }
    ],
    gems: [{ x: 320, y: 370 }, { x: 620, y: 310 }, { x: 1050, y: 250 }, { x: 1520, y: 290 }, { x: 2050, y: 230 }],
    task: { x: 1480, y: 280, w: 80, h: 50, title: 'Mision de Mascota: Excavar Cristal (+60 XP)', progress: 0, goal: 65, done: false },
    goal: { x: 2300, y: 210, w: 32, h: 60 }
},
{
    name: 'Persecución en el Pueblo', episode: 1, theme: 'street', mode: 'platform', width: 4900,
    platforms: [
        { x: 0, y: 410, w: 520, h: 50 }, { x: 570, y: 350, w: 380, h: 110 },
        { x: 1000, y: 300, w: 420, h: 160 }, { x: 1470, y: 350, w: 400, h: 110 },
        { x: 1920, y: 290, w: 530, h: 170 }
    ],
    trees: [160, 530, 900, 1500, 1900, 2580, 3050, 3700],
    enemies: [
        { type: 'shooter', x: 720, y: 320, w: 24, h: 30, minX: 590, maxX: 910, vx: -1.1, hp: 3, shootTimer: 75 },
        { type: 'slime', x: 1150, y: 276, w: 26, h: 24, minX: 1020, maxX: 1380, vx: 1.2, hp: 2 },
        { type: 'shooter', x: 2100, y: 260, w: 24, h: 30, minX: 1950, maxX: 2350, vx: -1.1, hp: 3, shootTimer: 75 }
    ],
    gems: [{ x: 400, y: 370 }, { x: 750, y: 310 }, { x: 1180, y: 260 }, { x: 1650, y: 310 }, { x: 2150, y: 250 }],
    task: { x: 1120, y: 250, w: 80, h: 50, title: 'Mascota activa Cabina de Suerte (+70 XP)', progress: 0, goal: 65, done: false },
    goal: { x: 2350, y: 230, w: 32, h: 60 }
},
{
    name: 'Avenida de la Corporación', episode: 1, theme: 'street', mode: 'platform', width: 5000,
    platforms: [
        { x: 0, y: 410, w: 440, h: 50 }, { x: 500, y: 340, w: 420, h: 120 },
        { x: 980, y: 280, w: 440, h: 180 }, { x: 1480, y: 240, w: 460, h: 220 },
        { x: 2000, y: 290, w: 500, h: 170 }
    ],
    trees: [100, 430, 920, 1430, 1970, 2420, 3010, 3590, 4200],
    enemies: [
        { type: 'shooter', x: 750, y: 310, w: 24, h: 30, minX: 520, maxX: 880, vx: -1.2, hp: 3, shootTimer: 70 },
        { type: 'octopus', x: 1180, y: 170, w: 40, h: 42, baseY: 170, vx: 1.1, minX: 1000, maxX: 1380, hp: 4 },
        { type: 'shooter', x: 1720, y: 210, w: 24, h: 30, minX: 1500, maxX: 1900, vx: -1.2, hp: 3, shootTimer: 70 }
    ],
    gems: [{ x: 300, y: 370 }, { x: 700, y: 300 }, { x: 1180, y: 240 }, { x: 1680, y: 200 }, { x: 2200, y: 250 }],
    task: { x: 1620, y: 190, w: 80, h: 50, title: 'Generador de Suerte (+80 XP)', progress: 0, goal: 65, done: false },
    goal: { x: 2400, y: 230, w: 32, h: 60 }
},
{
    name: 'Jefe 1: Brutus Vance, el Camionero', episode: 1, theme: 'street', mode: 'platform', width: 1200,
    intro: [
        { speaker: '🚛 BRUTUS VANCE', text: '¡El trailer de la Corporacion Sombra no se detiene por dos niños!' },
        { speaker: '👧 SARAH', text: '¡Los barriles de aceite no me dan miedo!' }
    ],
    platforms: [{ x: 0, y: 410, w: 1200, h: 50 }, { x: 140, y: 300, w: 180, h: 18 }, { x: 630, y: 300, w: 180, h: 18 }],
    trees: [],
    enemies: [],
    boss: { type: 'brutus', name: 'BRUTUS VANCE', x: 900, y: 315, w: 92, h: 95, hp: 48, maxHp: 48, vx: -1.8, minX: 300, maxX: 1060, shootTimer: 55, powerLabel: 'LA RUTA DEL HELICOPTERO' },
    gems: [{ x: 220, y: 260 }, { x: 710, y: 260 }],
    task: { x: 435, y: 360, w: 80, h: 50, title: 'Desactiva el blindaje del trailer', progress: 0, goal: 50, done: false },
    goal: { x: 1130, y: 350, w: 32, h: 60 }
},
{
    name: 'Túneles de Sombra I', episode: 2, theme: 'tunnel', mode: 'platform', width: 5000,
    platforms: [
        { x: 0, y: 410, w: 420, h: 50 }, { x: 480, y: 365, w: 400, h: 95 },
        { x: 940, y: 355, w: 420, h: 105 }, { x: 1420, y: 370, w: 460, h: 90 },
        { x: 1940, y: 355, w: 560, h: 105 }
    ],
    trees: [],
    hazards: [{ type: 'steam', x: 1180, y: 318, w: 34, h: 46 }, { type: 'fan', x: 2900, y: 318, w: 48, h: 48 }],
    enemies: [
        { type: 'shooter', x: 580, y: 321, w: 24, h: 30, minX: 500, maxX: 830, vx: 0.9, hp: 3, shootTimer: 150 },
        { type: 'drone', x: 1150, y: 260, w: 32, h: 24, minX: 960, maxX: 1320, vx: -0.8, hp: 3, shootTimer: 160 },
        { type: 'shooter', x: 2050, y: 326, w: 24, h: 30, minX: 1960, maxX: 2380, vx: -0.9, hp: 3, shootTimer: 160 }
    ],
    gems: [{ x: 300, y: 370 }, { x: 660, y: 305 }, { x: 1120, y: 250 }, { x: 1620, y: 200 }, { x: 2150, y: 240 }],
    barrels: [{ x: 790, y: 335, w: 24, h: 30, hp: 2 }, { x: 2210, y: 325, w: 24, h: 30, hp: 2 }],
    task: { x: 640, y: 305, w: 80, h: 50, title: 'Desactiva el primer cierre de seguridad', progress: 0, goal: 65, done: false },
    goal: { x: 2400, y: 220, w: 32, h: 60 }
},
{
    name: 'Galerías de la Corporación', episode: 2, theme: 'tunnel', mode: 'platform', width: 5100,
    platforms: [
        { x: 0, y: 410, w: 380, h: 50 }, { x: 440, y: 360, w: 360, h: 100 },
        { x: 860, y: 350, w: 380, h: 110 }, { x: 1300, y: 365, w: 500, h: 95 },
        { x: 1860, y: 350, w: 690, h: 110 }
    ],
    trees: [],
    hazards: [{ type: 'steam', x: 1040, y: 315, w: 36, h: 48 }, { type: 'fan', x: 3100, y: 312, w: 48, h: 48 }],
    enemies: [
        { type: 'drone', x: 600, y: 220, w: 32, h: 24, minX: 450, maxX: 760, vx: 0.8, hp: 4, shootTimer: 150 },
        { type: 'shooter', x: 1450, y: 326, w: 24, h: 30, minX: 1320, maxX: 1750, vx: -0.9, hp: 3, shootTimer: 160 },
        { type: 'drone', x: 2050, y: 210, w: 32, h: 24, minX: 1880, maxX: 2300, vx: 0.8, hp: 4, shootTimer: 170 }
    ],
    gems: [{ x: 590, y: 310 }, { x: 1020, y: 250 }, { x: 1520, y: 200 }, { x: 2050, y: 250 }, { x: 2250, y: 250 }],

barrels: [{ x: 1680, y: 335, w: 24, h: 30, hp: 2 }, { x: 2290, y: 320, w: 24, h: 30, hp: 2 }],
task: { x: 1500, y: 300, w: 80, h: 50, title: 'Activa el elevador de carga', progress: 0, goal: 65, done: false },
goal: { x: 2450, y: 230, w: 32, h: 60 }
},
{
    name: 'Jefe 2: Capitana Hydra', episode: 2, theme: 'tunnel', mode: 'platform', width: 1200,
    platforms: [
        { x: 0, y: 410, w: 350, h: 50 }, { x: 380, y: 350, w: 280, h: 110 },
        { x: 700, y: 300, w: 280, h: 160 }, { x: 1020, y: 350, w: 180, h: 110 }
    ],
    trees: [],
    hazards: [{ type: 'steam', x: 540, y: 306, w: 38, h: 50 }, { type: 'fan', x: 1000, y: 300, w: 48, h: 48 }],
    enemies: [{ type: 'drone', x: 260, y: 220, w: 32, h: 24, minX: 150, maxX: 460, vx: 1.1, hp: 5, shootTimer: 60 }],
    barrels: [{ x: 435, y: 320, w: 24, h: 30, hp: 2 }],
    boss: { type: 'hydra', name: 'CAPITANA HYDRA', x: 820, y: 285, w: 82, h: 86, hp: 58, maxHp: 58, vx: -1.4, minX: 180, maxX: 1030, shootTimer: 68, powerLabel: 'LAS COORDENADAS DE LA TORRE' },
    gems: [{ x: 320, y: 370 }, { x: 660, y: 290 }, { x: 1080, y: 220 }],
    task: { x: 520, y: 300, w: 80, h: 50, title: 'Desactiva el cierre y alcanza a Hydra', progress: 0, goal: 50, done: false },
    goal: { x: 1120, y: 350, w: 32, h: 60 }
},
{
    name: 'Ascenso del Reactor I', episode: 3, theme: 'reactor', mode: 'climb', width: 800, worldHeight: 1050, spawnY: 405,
    intro: [
        { speaker: '👦 CALEB', text: 'Brutus alcanzó a pasar a Papá a un helicóptero. Pero la señal del reactor contiene una segunda voz que pronuncia nuestros nombres.' },
        { speaker: '👧 SARAH', text: '¡Yo puedo pasar por los huecos pequeños y abrir el camino!' }
    ],
    platforms: [
        { x: 0, y: 420, w: 800, h: 50 }, { x: 35, y: 330, w: 210, h: 14 }, { x: 410, y: 245, w: 210, h: 14 },
        { x: 100, y: 160, w: 210, h: 14 }, { x: 470, y: 75, w: 210, h: 14 }, { x: 180, y: -10, w: 210, h: 14 },
        { x: 430, y: -95, w: 220, h: 14 }, { x: 70, y: -180, w: 220, h: 14 }, { x: 380, y: -265, w: 220, h: 14 },
        { x: 180, y: -350, w: 220, h: 14 }, { x: 480, y: -435, w: 220, h: 14 }, { x: 120, y: -520, w: 220, h: 14 }
    ],
    ladders: [{ x: 230, y: 260, h: 80 }, { x: 570, y: 90, h: 80 }, { x: 280, y: -255, h: 80 }],
    crumblePlatforms: [{ x: 380, y: -95, w: 42, h: 14 }, { x: 340, y: -350, w: 42, h: 14 }],
    enemies: [
        { type: 'sniper', x: 530, y: 42, w: 28, h: 34, minX: 470, maxX: 650, vx: 0.8, hp: 6, shootTimer: 65 },
        { type: 'drone', x: 180, y: -300, w: 32, h: 24, minX: 100, maxX: 560, vx: 1.2, hp: 5, shootTimer: 70 }
    ],
    gems: [{ x: 150, y: 290 }, { x: 500, y: 205 }, { x: 200, y: 120 }, { x: 560, y: 35 }, { x: 220, y: -465 }],
    task: { x: 450, y: -520, w: 70, h: 40, title: 'Activa el ascensor de mantenimiento', progress: 0, goal: 55, done: false },
    goal: { x: 690, y: -585, w: 32, h: 60 }
},
{
    name: 'Ascenso del Reactor II', episode: 3, theme: 'reactor', mode: 'climb', width: 800, worldHeight: 1250, spawnY: 405,
    platforms: [
        { x: 0, y: 420, w: 800, h: 50 }, { x: 440, y: 335, w: 220, h: 14 }, { x: 110, y: 245, w: 230, h: 14 },
        { x: 450, y: 155, w: 230, h: 14 }, { x: 100, y: 65, w: 230, h: 14 }, { x: 440, y: -25, w: 230, h: 14 },
        { x: 100, y: -115, w: 230, h: 14 }, { x: 450, y: -205, w: 230, h: 14 }, { x: 120, y: -295, w: 230, h: 14 },
        { x: 430, y: -385, w: 230, h: 14 }, { x: 90, y: -475, w: 230, h: 14 }, { x: 440, y: -565, w: 230, h: 14 },
        { x: 150, y: -655, w: 230, h: 14 }
    ],
    ladders: [{ x: 610, y: 280, h: 70 }, { x: 215, y: 100, h: 70 }, { x: 545, y: -255, h: 70 }, { x: 205, y: -615, h: 70 }],
    crumblePlatforms: [{ x: 385, y: 65, w: 44, h: 14 }, { x: 350, y: -295, w: 44, h: 14 }, { x: 390, y: -475, w: 44, h: 14 }],
    enemies: [
        { type: 'sniper', x: 500, y: 120, w: 28, h: 34, minX: 450, maxX: 640, vx: -0.8, hp: 7, shootTimer: 55 },
        { type: 'drone', x: 250, y: -410, w: 32, h: 24, minX: 100, maxX: 630, vx: -1.3, hp: 6, shootTimer: 60 }
    ],
    gems: [{ x: 530, y: 300 }, { x: 200, y: 210 }, { x: 530, y: 120 }, { x: 200, y: -205 }, { x: 520, y: -515 }],
    task: { x: 450, y: -655, w: 70, h: 40, title: 'Cruza los balcones del reactor', progress: 0, goal: 55, done: false },
    goal: { x: 700, y: -720, w: 32, h: 60 }
},
{
    name: 'El Hueco del Núcleo', episode: 3, theme: 'reactor', mode: 'climb', width: 800, worldHeight: 1400, spawnY: 405,
    intro: [
        { speaker: '📖 HISTORIA', text: 'La señal del helicóptero apunta a la Torre de los Vientos. La Corporación Sombra protege la salida con francotiradores.' }
    ],
    platforms: [
        { x: 0, y: 420, w: 800, h: 50 }, { x: 90, y: 330, w: 210, h: 14 }, { x: 450, y: 240, w: 220, h: 14 },
        { x: 120, y: 150, w: 220, h: 14 }, { x: 460, y: 60, w: 220, h: 14 }, { x: 80, y: -30, w: 220, h: 14 },
        { x: 430, y: -120, w: 240, h: 14 }, { x: 100, y: -210, w: 220, h: 14 }, { x: 470, y: -300, w: 220, h: 14 },
        { x: 110, y: -390, w: 220, h: 14 }, { x: 440, y: -480, w: 220, h: 14 }, { x: 90, y: -570, w: 220, h: 14 },
        { x: 420, y: -660, w: 240, h: 14 }, { x: 170, y: -750, w: 220, h: 14 }
    ],
    ladders: [{ x: 240, y: 270, h: 70 }, { x: 570, y: -30, h: 70 }, { x: 250, y: -420, h: 70 }, { x: 560, y: -690, h: 70 }],
    crumblePlatforms: [{ x: 390, y: 150, w: 44, h: 14 }, { x: 380, y: -300, w: 44, h: 14 }, { x: 360, y: -570, w: 44, h: 14 }],
    enemies: [{ type: 'sniper', x: 500, y: -520, w: 28, h: 34, minX: 440, maxX: 650, vx: 0.9, hp: 8, shootTimer: 50 }],
    gems: [{ x: 180, y: 285 }, { x: 530, y: 195 }, { x: 200, y: 105 }, { x: 530, y: -75 }, { x: 180, y: -615 }, { x: 250, y: -705 }],
    task: { x: 180, y: -750, w: 70, h: 40, title: 'Llega a la salida del reactor', progress: 0, goal: 55, done: false },
    goal: { x: 700, y: -820, w: 32, h: 60 }
},
{
    name: 'La Torre de los Vientos I', episode: 4, theme: 'wind', mode: 'platform', width: 5200, windStrength: 0.16,
    platforms: [
        { x: 0, y: 410, w: 440, h: 50 }, { x: 500, y: 340, w: 400, h: 120 },
        { x: 960, y: 270, w: 420, h: 190 }, { x: 1440, y: 220, w: 500, h: 240 },
        { x: 2000, y: 260, w: 600, h: 200 }
    ],
    trees: [250, 750, 1280, 1850, 2400, 3000, 3600, 4200],
    windZones: [{ x: 900, y: 120, w: 650, h: 320, force: 0.18 }, { x: 2600, y: 100, w: 700, h: 340, force: -0.2 }],
    hazards: [{ type: 'fan', x: 1320, y: 235, w: 48, h: 48 }, { type: 'fan', x: 2980, y: 225, w: 48, h: 48 }],
    enemies: [
        { type: 'jetpack', x: 740, y: 280, w: 32, h: 38, minX: 520, maxX: 870, vx: 1.2, hp: 7, shootTimer: 70 },
        { type: 'sniper', x: 2180, y: 225, w: 28, h: 34, minX: 2050, maxX: 2480, vx: -0.8, hp: 7, shootTimer: 60 }
    ],
    gems: [{ x: 320, y: 370 }, { x: 680, y: 300 }, { x: 1140, y: 230 }, { x: 1660, y: 180 }, { x: 2250, y: 220 }],
    task: { x: 1620, y: 170, w: 80, h: 50, title: 'Cruza las ráfagas y desactiva los ventiladores', progress: 0, goal: 65, done: false },
    goal: { x: 2500, y: 200, w: 32, h: 60 }
},
{
    name: 'La Torre de los Vientos II', episode: 4, theme: 'wind', mode: 'platform', width: 5100, windStrength: -0.18,
    platforms: [
        { x: 0, y: 410, w: 380, h: 50 }, { x: 440, y: 350, w: 360, h: 110 },
        { x: 860, y: 290, w: 380, h: 170 }, { x: 1300, y: 240, w: 500, h: 220 },
        { x: 1860, y: 290, w: 690, h: 170 }
    ],
    trees: [250, 800, 1400, 2050, 2700, 3350, 4000, 4550],
    windZones: [{ x: 500, y: 110, w: 800, h: 350, force: -0.2 }, { x: 2300, y: 80, w: 820, h: 380, force: 0.22 }],
    hazards: [{ type: 'fan', x: 960, y: 275, w: 48, h: 48 }, { type: 'fan', x: 2740, y: 200, w: 48, h: 48 }],
    enemies: [
        { type: 'jetpack', x: 620, y: 290, w: 32, h: 38, minX: 470, maxX: 760, vx: -1.3, hp: 7, shootTimer: 55 },
        { type: 'octopus', x: 1540, y: 190, w: 40, h: 42, baseY: 190, vx: 1.2, minX: 1340, maxX: 1740, hp: 7 },
        { type: 'sniper', x: 2200, y: 250, w: 28, h: 34, minX: 1920, maxX: 2470, vx: 1.0, hp: 8, shootTimer: 55 }
    ],
    gems: [{ x: 260, y: 370 }, { x: 650, y: 310 }, { x: 1020, y: 250 }, { x: 1520, y: 200 }, { x: 2200, y: 250 }],
    task: { x: 1500, y: 190, w: 80, h: 50, title: 'Desactiva las torretas de la Corporación Sombra', progress: 0, goal: 65, done: false },
    goal: { x: 2450, y: 230, w: 32, h: 60 }
},
{
    name: 'La Torre de los Vientos III', episode: 4, theme: 'wind', mode: 'platform', width: 5200, windStrength: 0.22,
    platforms: [
        { x: 0, y: 410, w: 420, h: 50 }, { x: 480, y: 330, w: 400, h: 130 },
        { x: 940, y: 260, w: 420, h: 200 }, { x: 1420, y: 210, w: 520, h: 250 },
        { x: 2000, y: 260, w: 600, h: 200 }
    ],
    trees: [260, 850, 1430, 2040, 2700, 3350, 4050, 4750],
    windZones: [{ x: 900, y: 90, w: 900, h: 370, force: 0.22 }, { x: 2800, y: 80, w: 900, h: 380, force: -0.24 }],
    hazards: [{ type: 'fan', x: 1180, y: 245, w: 48, h: 48 }, { type: 'fan', x: 3320, y: 190, w: 48, h: 48 }],
    enemies: [
        { type: 'jetpack', x: 620, y: 270, w: 32, h: 38, minX: 490, maxX: 830, vx: 1.4, hp: 8, shootTimer: 50 },
        { type: 'jetpack', x: 2180, y: 205, w: 32, h: 38, minX: 2020, maxX: 2500, vx: -1.4, hp: 8, shootTimer: 50 }
    ],
    gems: [{ x: 300, y: 370 }, { x: 660, y: 290 }, { x: 1120, y: 220 }, { x: 1650, y: 170 }, { x: 2200, y: 220 }],
    task: { x: 1100, y: 210, w: 80, h: 50, title: 'Alcanza la plataforma de aterrizaje', progress: 0, goal: 65, done: false },
    goal: { x: 2500, y: 200, w: 32, h: 60 }
},
{
    name: 'Jefe Final: Director Cero', episode: 4, theme: 'wind', mode: 'platform', width: 1600,
    intro: [
        { speaker: '🕶️ DIRECTOR CERO', text: 'Frederick siempre fue brillante. Lo que escondía el gobierno no era el secreto: el origen genético de tus hijos es la verdadera clave.' },
        { speaker: '👦 CALEB', text: '¡No somos un experimento! Vamos a encontrar a Papá.' },
        { speaker: '👧 SARAH', text: '¡Y mi papá es el Dr. Frederick!' }
    ],
    platforms: [{ x: 0, y: 410, w: 1600, h: 50 }, { x: 240, y: 300, w: 220, h: 18 }, { x: 720, y: 245, w: 220, h: 18 }, { x: 1160, y: 300, w: 250, h: 18 }],
    trees: [],
    windZones: [{ x: 300, y: 100, w: 850, h: 340, force: 0.2 }],
    hazards: [{ type: 'fan', x: 940, y: 285, w: 48, h: 48 }],
    enemies: [{ type: 'jetpack', x: 460, y: 240, w: 32, h: 38, minX: 280, maxX: 700, vx: 1.4, hp: 8, shootTimer: 50 }],
    boss: { type: 'director', name: 'DIRECTOR CERO', x: 1230, y: 305, w: 88, h: 100, hp: 76, maxHp: 76, vx: -2, minX: 220, maxX: 1460, shootTimer: 38, powerLabel: 'EL ORIGEN DE LOS HERMANOS' },
    gems: [{ x: 320, y: 260 }, { x: 800, y: 205 }, { x: 1260, y: 260 }],
    task: { x: 680, y: 360, w: 80, h: 50, title: 'Detén al Director Cero', progress: 0, goal: 50, done: false },
    goal: { x: 1510, y: 350, w: 32, h: 60 }
},
{
    name: 'Cacería en el cielo', episode: 5, theme: 'flight', mode: 'helicopter', duration: 1800,
    intro: [
        { speaker: '📖 HISTORIA', text: 'El Director Cero escapa en una aeronave de carga con Frederick a bordo. Caleb y Sarah despegan en el helicóptero de rescate que su padre escondió en la torre.' },
        { speaker: '👦 CALEB', text: '¡Mantén el rumbo, Sarita! ¡Esta vez vamos juntos por Papá!' },
        { speaker: '👧 SARAH', text: '¡Tú vuela y yo me encargo de las defensas!' }
    ],
    task: { title: 'Esquiva la escolta y alcanza la aeronave del Director', done: false },
    enemies: [
        { type: 'interceptor', x: 700, y: 115, w: 42, h: 24, vx: -1.8, hp: 3, shootTimer: 145 },
        { type: 'interceptor', x: 820, y: 325, w: 42, h: 24, vx: -2, hp: 3, shootTimer: 185 }
    ],
    boss: { type: 'skycraft', name: 'AERONAVE DEL DIRECTOR', x: 610, y: 150, w: 132, h: 84, hp: 72, maxHp: 72, vx: -1, minX: 500, maxX: 740, shootTimer: 95, powerLabel: 'EL ÚLTIMO VUELO' }
},
{
    name: 'El Hangar de la Esperanza', episode: 5, theme: 'hangar', mode: 'platform', width: 1100,
    intro: [
        { speaker: '👨 DR. FREDERICK', text: '¡Caleb! ¡Sarah! La salida está bloqueada. Desactiven el cierre y vengan por el corredor iluminado.' },
        { speaker: '👧 SARAH', text: '¡Papi! ¡Ya vamos! Caleb, yo puedo abrir el panel.' }
    ],
    platforms: [
        { x: 0, y: 410, w: 260, h: 50 },
        { x: 300, y: 340, w: 190, h: 14 },
        { x: 530, y: 300, w: 180, h: 14 },
        { x: 750, y: 360, w: 350, h: 100 }
    ],
    ladders: [{ x: 440, y: 280, h: 70 }],
    enemies: [
        { type: 'turret', x: 590, y: 266, w: 34, h: 34, vx: 0, hp: 6, shootTimer: 115 },
        { type: 'shooter', x: 820, y: 326, w: 24, h: 30, minX: 780, maxX: 1040, vx: -0.7, hp: 4, shootTimer: 125 }
    ],
    hazards: [{ type: 'laser', x: 900, y: 328, w: 44, h: 32, period: 150, activeFrames: 65, phase: 22 }],
    gems: [{ x: 230, y: 370 }, { x: 410, y: 300 }, { x: 620, y: 260 }, { x: 880, y: 320 }],
    miniGame: { x: 845, y: 310, sequence: ['ArrowUp', 'ArrowLeft', 'ArrowRight'], completed: false },
    rescuePoint: { x: 970, y: 322 },
    task: { x: 790, y: 300, w: 86, h: 54, title: 'Abre el panel y llega hasta Frederick', progress: 0, goal: 35, done: false },
    goal: { x: 1032, y: 300, w: 32, h: 60 },
    outro: [
        { speaker: '👨 DR. FREDERICK', text: '¡Mis pequeños! Sabía que encontrarían el camino. Estoy orgulloso de ustedes.' },
        { speaker: '👦 CALEB', text: '¡La familia vuelve a estar junta, papá! Y todavía tenemos muchas preguntas.' },
        { speaker: '👧 SARAH', text: '¡Vamos a casa, cuchicuchi! Pero primero quiero escuchar toda la historia.' },
        { speaker: '📖 HISTORIA', text: 'Mientras el helicóptero se aleja, una luz parpadea en la aeronave vacía. El Director escapó... y dejó un archivo con un tercer nombre.' }
    ]
},
{
    name: 'El Laberinto de los Ecos', episode: 6, theme: 'maze', mode: 'platform', width: 2020,
    intro: [
        { speaker: '📖 HISTORIA', text: 'En el hangar, Sarah descubre una ruta escondida bajo el archivo del Director. El pasillo cambia de forma y las criaturas de la nave parecen imitar cada movimiento.' },
        { speaker: '👦 CALEB', text: '¡Subimos por los escalones y cruzamos por las nubes! Busquemos la salida juntos.' },
        { speaker: '👧 SARAH', text: '¡Y esa consola tiene una sopa de letras! Tal vez revele qué buscaba el Director.' }
    ],
    platforms: [
        { x: 0, y: 410, w: 460, h: 50 },
        { x: 650, y: 410, w: 420, h: 50 },
        { x: 1280, y: 390, w: 740, h: 70 }
    ],
    mazeWalls: [
        { x: 250, y: 370, w: 36, h: 40 },
        { x: 286, y: 330, w: 36, h: 80 },
        { x: 322, y: 290, w: 36, h: 120 },
        { x: 1390, y: 330, w: 34, h: 60 },
        { x: 1490, y: 285, w: 34, h: 105 },
        { x: 1590, y: 330, w: 34, h: 60 }
    ],
    cloudPlatforms: [
        { x: 495, y: 330, baseX: 495, baseY: 330, w: 82, h: 18, boost: -11.8, range: 18, phase: 0.4, speed: 0.035 },
        { x: 565, y: 255, baseX: 565, baseY: 255, w: 84, h: 18, boost: -12.4, range: 24, phase: 2, speed: 0.03 },
        { x: 760, y: 320, baseX: 760, baseY: 320, w: 90, h: 18, boost: -11.8, range: 22, phase: 1, speed: 0.04 },
        { x: 1110, y: 335, baseX: 1110, baseY: 335, w: 82, h: 18, boost: -12, range: 18, phase: 3, speed: 0.032 },
        { x: 1185, y: 270, baseX: 1185, baseY: 270, w: 88, h: 18, boost: -12.4, range: 18, phase: 1.5, speed: 0.03 }
    ],
    trucks: [
        { x: 830, y: 342, w: 142, h: 68, color: '#256d85', cabColor: '#f97316' }
    ],
    barrels: [
        { x: 695, y: 380, w: 24, h: 30, hp: 2 },
        { x: 1010, y: 380, w: 24, h: 30, hp: 2 },
        { x: 1750, y: 360, w: 24, h: 30, hp: 2 }
    ],
    enemies: [
        { type: 'copyling', x: 1080, y: 370, w: 30, h: 30, minX: 1040, maxX: 1270, vx: -1, hp: 4, shootTimer: 125 },
        { type: 'drone', x: 1680, y: 245, w: 32, h: 24, minX: 1640, maxX: 1880, vx: 0.8, hp: 4, shootTimer: 155 }
    ],
    gems: [
        { x: 390, y: 340 }, { x: 535, y: 290 }, { x: 790, y: 280 },
        { x: 1170, y: 300 }, { x: 1560, y: 270 }, { x: 1870, y: 350 }
    ],
    miniGame: {
        type: 'wordsearch', x: 1655, y: 350, completed: false,
        grid: ['PAPAQ', 'LUZQA', 'ECOXZ', 'NUBES', 'RAYOS'],
        words: [
            { word: 'PAPA', clue: 'Frederick sigue con vida. La señal indica que está a salvo.', row: 0, col: 0 },
            { word: 'LUZ', clue: 'La luz del faro señala el camino al refugio familiar.', row: 1, col: 0 },
            { word: 'ECO', clue: 'La señal repite una voz conocida, pero nadie sabe de quién es.', row: 2, col: 0 }
        ]
    },
    task: { x: 1605, y: 310, w: 100, h: 80, title: 'Descifra el archivo y encuentra la salida', progress: 0, goal: 55, done: false },
    goal: { x: 1950, y: 330, w: 32, h: 60 },
    outro: [
        { speaker: '👧 SARAH', text: '¡Encontré tres pistas! El archivo dice que el tercer nombre todavía está aquí, con nosotros.' },
        { speaker: '👦 CALEB', text: 'Entonces no terminó. Volvamos con Papá y averigüemos quién dejó ese archivo.' },
        { speaker: '📖 HISTORIA', text: 'En la última página, una huella digital coincide con alguien que ayudó a los niños durante toda la aventura.' },
        { speaker: '👨 DR. FREDERICK', text: 'Ahora iremos al Cuartel del Faro. Mi hermano Gabriel nos dará refugio mientras descubrimos quién envió esa señal.' }
    ]
},
{
    name: 'El Cuartel del Faro', episode: 7, theme: 'safehouse', mode: 'platform', width: 1400,
    intro: [
        { speaker: '📖 HISTORIA', text: 'Tras rescatar a Frederick, Caleb y Sarah llegan con él al Cuartel del Faro, un refugio secreto de la familia.' },
        { speaker: '👨 DR. GABRIEL', text: 'Soy Gabriel, el hermano de Frederick. Quédense aquí mientras preparamos el siguiente viaje.' },
        { speaker: '👨 DR. FREDERICK', text: 'La nave dejó una señal que no pertenece a la Corporación. No sabemos quién está al otro lado.' }
    ],
    platforms: [
        { x: 0, y: 410, w: 1450, h: 50 },
        { x: 390, y: 345, w: 160, h: 14 },
        { x: 690, y: 280, w: 170, h: 14 },
        { x: 900, y: 350, w: 150, h: 14 }
    ],
    climbWalls: [{ x: 570, y: 235, w: 24, h: 175, wallClimb: true }],
    pressurePlates: [
        { id: 'lighthouse-plate', x: 1035, y: 398, w: 48, h: 12, doorId: 'lighthouse-door', activated: false }
    ],
    doors: [
        { id: 'lighthouse-door', x: 1180, y: 300, w: 24, h: 110, open: false, openProgress: 0 }
    ],
    relative: { x: 1260, y: 362, interacted: false },
    enemies: [],
    gems: [{ x: 480, y: 310 }, { x: 760, y: 245 }, { x: 980, y: 315 }],
    task: { x: 1015, y: 350, w: 90, h: 48, title: 'Pisa la placa o pide ayuda a tu mascota para abrir la puerta', progress: 0, goal: 45, done: false },
    goal: { x: 1340, y: 340, w: 32, h: 70 },
    outro: [
        { speaker: '👨 DR. GABRIEL', text: 'El cuartel es seguro por ahora. Pueden descansar aquí mientras nos preparamos para lo que viene.' },
        { speaker: '👧 SARAH', text: '¡Miren el cielo! Esa nave estaba escondida detrás de las nubes.' },
        { speaker: '👦 CALEB', text: 'No parece una nave de la Corporación... ¿nos está buscando?' },
        { speaker: '📖 HISTORIA', text: 'Una luz desconocida parpadea tres veces. En la pantalla del cuartel aparece un mensaje: «SEÑAL DE ORIGEN: FAMILIA». La aventura continuará en la próxima temporada.' }
    ]
}
];

levels[0].secretCrates = [{
    id: 'memory-crate-1', x: 650, y: 320, w: 30, h: 30,
    clue: {
        id: 'memory-1', speaker: '📼 GRABACIÓN DE FREDERICK',
        text: 'Sus nombres ya estaban escritos en un archivo antes de que yo los conociera. ¿Quién pudo saber que llegarían?'
    }
}];
levels[0].hazards = [{ type: 'laser', x: 1370, y: 318, w: 36, h: 32, period: 160, activeFrames: 82, phase: 18 }];
levels[2].secretPassages = [{
    id: 'memory-passage-2', x: 1130, y: 258, w: 24, h: 28,
    clue: {
        id: 'memory-2', speaker: '📼 MENSAJE OCULTO',
        text: 'La voz de la grabación cambia: «Sarah, si oyes a tu papá llamarte desde un lugar vacío, no respondas. Esa voz todavía no sabe cómo suenas».'
    }
}];
levels[2].hazards = [{ type: 'laser', x: 1510, y: 298, w: 40, h: 32, period: 150, activeFrames: 72, phase: 55 }];
levels[6].secretCrates = [{
    id: 'memory-crate-3', x: 1600, y: 340, w: 30, h: 30,
    clue: {
        id: 'memory-3', speaker: '📼 REGISTRO DEL TÚNEL',
        text: 'El archivo del reactor registra dos señales infantiles... y una tercera que responde desde un lugar marcado como «fuera del tiempo».'
    }
}];
levels[6].hazards.push({ type: 'laser', x: 1680, y: 338, w: 38, h: 32, period: 170, activeFrames: 78, phase: 92 });
levels[12].secretCrates = [{
    id: 'memory-crate-5', x: 2280, y: 225, w: 30, h: 30,
    clue: {
        id: 'memory-5', speaker: '📼 ÚLTIMA NOTA DE FREDERICK',
        text: 'Si llegaron a la Torre, el portal ya despertó. No lo abran, aunque escuchen mi voz al otro lado. Puede que no sea yo.'
    }
}];
levels[12].hazards.push({ type: 'laser', x: 2360, y: 228, w: 42, h: 32, period: 150, activeFrames: 68, phase: 33 });

for (const level of levels) {
    if (level.mode === 'platform' && !level.boss && level.episode !== 5 && level.episode !== 6 && level.episode !== 7) {
        level.width = Math.ceil(level.width * 1.1 / 100) * 100;
    }
    if (level.mode !== 'climb') continue;
    const topY = Math.min(...level.platforms.map(platform => platform.y));
    const platformX = level.platforms[level.platforms.length - 1].x < 400 ? 450 : 100;
    const upperPlatform = { x: platformX, y: topY - 90, w: 220, h: 14 };
    level.platforms.push(upperPlatform);
    level.ladders.push({ x: platformX + 104, y: upperPlatform.y + 20, h: 70 });
    level.gems.push({ x: platformX + 110, y: upperPlatform.y - 30 });
    level.enemies.push({
        type: 'drone', x: platformX + 120, y: upperPlatform.y - 62, w: 32, h: 24,
        minX: platformX + 20, maxX: platformX + 200, vx: -1, hp: 4, shootTimer: 125
    });
    level.goal.x = platformX + 168;
    level.goal.y = upperPlatform.y - 65;
    level.worldHeight += 120;
}

levels[9].secretPassages = [{
    id: 'memory-passage-4', x: 520, y: -654, w: 24, h: 28,
    clue: {
        id: 'memory-4', speaker: '📼 TRANSMISIÓN DEL REACTOR',
        text: 'La señal vuelve a hablar con la voz de Frederick: «Caleb, Sarah, ya estoy aquí». Pero el sistema confirma que el doctor sigue lejos.'
    }
}];
levels[12].secretPassages = [{
    id: 'memory-passage-6', x: 2580, y: 220, w: 24, h: 28,
    clue: {
        id: 'memory-6', speaker: '📼 FRAGMENTO FINAL',
        text: '«La tercera señal no viene del portal. Viene de alguien que está con ustedes desde el principio». La grabación termina antes de revelar a quién se refiere.'
    }
}];

const episodeNames = {
    1: 'La Carretera del Caos',
    2: 'Los Túneles de la Corporación',
    3: 'El Ascenso Infinito',
    4: 'La Torre de los Vientos',
    5: 'Operación Reencuentro',
    6: 'El Archivo Perdido',
    7: 'El Cuartel del Faro'
};

for (const level of levels) {
    if (level.goal && level.gems) {
        level.secretGems = [{
            x: Math.max(50, level.goal.x - 150),
            y: level.goal.y - 30,
            collected: false
        }];
    }
    if (level.mode !== 'platform' || level.boss || level.episode === 3 || level.episode === 5 || level.episode === 6 || level.episode === 7) continue;
    const lastPlatform = level.platforms[level.platforms.length - 1];
    let x = lastPlatform.x + lastPlatform.w;
    let y = lastPlatform.y;
    const end = level.width;
    let segment = 0;
    while (x < end - 80) {
        const nextY = level.theme === 'tunnel'
            ? Math.round(350 + Math.sin(segment * 1.1) * 10)
            : Math.max(220, Math.min(410, y + (segment % 2 === 0 ? 35 : -35)));
        const width = Math.min(360, end - x);
        level.platforms.push({ x: x + 24, y: nextY, w: width, h: Math.max(50, 460 - nextY) });
        if (segment % 2 === 1) {
            level.enemies.push({
                type: level.episode === 4 ? 'jetpack' : 'drone',
                x: x + 110, y: nextY - 38, w: level.episode === 4 ? 32 : 30, h: 30,
                minX: x + 40, maxX: Math.min(end - 30, x + width - 15), vx: segment % 4 === 1 ? 1.2 : -1.2,
                hp: level.episode === 4 ? 7 : 5, shootTimer: 75
            });
        }
        level.gems.push({ x: x + width / 2, y: nextY - 35 });
        if (level.episode === 4 && segment % 2 === 0) {
            level.windZones.push({ x: x + 30, y: Math.max(60, nextY - 180), w: width - 30, h: 180, force: level.windStrength });
        }
        x += width;
        y = nextY;
        segment++;
    }
    const finalPlatform = level.platforms[level.platforms.length - 1];
    level.goal.x = Math.min(end - 42, finalPlatform.x + finalPlatform.w - 42);
    level.goal.y = finalPlatform.y - 60;
}

levels[6].miniGame = { x: 1580, y: 350, sequence: ['ArrowLeft', 'ArrowUp', 'ArrowRight'], completed: false };
levels[9].miniGame = { x: 550, y: 75, sequence: ['ArrowUp', 'ArrowRight', 'ArrowLeft'], completed: false };
levels[12].miniGame = { x: 1660, y: 220, sequence: ['ArrowRight', 'ArrowLeft', 'ArrowUp'], completed: false };

for (const level of levels) {
    if (level.mode !== 'platform' || !['forest', 'street', 'wind'].includes(level.theme)) continue;
    const count = Math.max(2, Math.floor((level.width - 400) / 1100));
    level.birds = Array.from({ length: count }, (_, index) => {
        const minX = 120 + index * 1080;
        const maxX = Math.min(level.width - 80, minX + 430);
        const y = 145 + (index % 3) * 38;
        return {
            x: Math.min(minX + 120, maxX - 20), y, baseY: y,
            minX, maxX, vx: index % 2 === 0 ? 0.85 : -0.85,
            amplitude: 10 + (index % 2) * 4, phase: index * 1.7, w: 30, h: 20
        };
    }).filter(bird => bird.maxX > bird.minX + 40);
}

const stageStyles = [
    { scenery: 'rooftops', time: 'night' },
    { scenery: 'highway', time: 'dawn' },
    { scenery: 'canyon', time: 'day' },
    { scenery: 'market', time: 'sunset', rain: true },
    { scenery: 'foundry', time: 'night' },
    { scenery: 'truckyard', time: 'storm', rain: true, lightning: true },
    { scenery: 'tunnel', time: 'night' },
    { scenery: 'substation', time: 'night' },
    { scenery: 'floodgate', time: 'dawn', rain: true },
    { scenery: 'reactor', time: 'night' },
    { scenery: 'reactor', time: 'day' },
    { scenery: 'reactor', time: 'storm', lightning: true },
    { scenery: 'rooftops', time: 'sunset' },
    { scenery: 'skybridges', time: 'storm', rain: true, lightning: true },
    { scenery: 'skybridges', time: 'dawn' },
    { scenery: 'tower', time: 'night', rain: true, lightning: true },
    { scenery: 'sky', time: 'storm', rain: true, lightning: true },
    { scenery: 'hangar', time: 'dawn' },
    { scenery: 'maze', time: 'sunset' },
    { scenery: 'safehouse', time: 'night' }
];
levels.forEach((level, index) => { level.weather = stageStyles[index]; });

const extraHazards = [
    { index: 2, type: 'spikes', ratio: 0.62 },
    { index: 3, type: 'fan', ratio: 0.48 },
    { index: 4, type: 'spikes', ratio: 0.67 },
    { index: 5, type: 'steam', ratio: 0.52 },
    { index: 7, type: 'steam', ratio: 0.57 },
    { index: 8, type: 'fan', ratio: 0.55 },
    { index: 10, type: 'spikes', ratio: 0.64 },
    { index: 11, type: 'fan', ratio: 0.53 },
    { index: 14, type: 'spikes', ratio: 0.57 },
    { index: 15, type: 'steam', ratio: 0.62 }
];
for (const setup of extraHazards) {
    const level = levels[setup.index];
    const platforms = level.platforms.filter(platform => platform.w > 120 && platform.y > 80);
    if (!platforms.length) continue;
    const platform = platforms[Math.floor((platforms.length - 1) * setup.ratio)];
    const width = setup.type === 'spikes' ? 54 : 42;
    const height = setup.type === 'spikes' ? 14 : 38;
    const x = platform.x + Math.min(platform.w - width - 8, Math.max(12, Math.floor(platform.w * 0.65)));
    level.hazards ??= [];
    level.hazards.push({
        type: setup.type, x, y: platform.y - height, w: width, h: height,
        period: setup.type === 'steam' ? 170 : 130, activeFrames: 70, phase: setup.index * 19
    });
}

const extraTurrets = [
    { index: 2, ratio: 0.72 },
    { index: 4, ratio: 0.6 },
    { index: 7, ratio: 0.64 },
    { index: 11, ratio: 0.65 },
    { index: 14, ratio: 0.58 }
];
for (const setup of extraTurrets) {
    const level = levels[setup.index];
    const platforms = level.platforms.filter(platform => platform.w > 120 && platform.y > 80);
    if (!platforms.length) continue;
    const platform = platforms[Math.floor((platforms.length - 1) * setup.ratio)];
    level.enemies.push({
        type: 'turret',
        x: platform.x + Math.min(platform.w - 42, Math.floor(platform.w * 0.72)),
        y: platform.y - 34, w: 34, h: 34, vx: 0, hp: 6, shootTimer: 130
    });
}

const miniGameSequences = [
    ['ArrowLeft', 'ArrowUp', 'ArrowRight'],
    ['ArrowUp', 'ArrowRight', 'ArrowLeft'],
    ['ArrowRight', 'ArrowLeft', 'ArrowUp']
];
levels.forEach((level, index) => {
    if (level.mode !== 'platform' || level.miniGame) return;
    const platforms = level.platforms.filter(platform => platform.w > 100 && platform.y > 80);
    if (!platforms.length) return;
    const platform = platforms[Math.floor((platforms.length - 1) * 0.55)];
    level.miniGame = {
        x: platform.x + Math.floor(platform.w * 0.55),
        y: platform.y - 44,
        sequence: miniGameSequences[index % miniGameSequences.length],
        completed: false
    };
});
