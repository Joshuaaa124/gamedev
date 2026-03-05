// script.js – 15 levels, now with a super fun parachute game (replaces crate)
// ========== DOM ==========
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const levelGrid = document.getElementById('levelGrid');
const homeBtn = document.getElementById('homeBtn');
const resetBtn = document.getElementById('resetBtn');
const nextBtn = document.getElementById('nextLevelBtn');
const levelDisplay = document.getElementById('levelDisplay');
const messageText = document.getElementById('messageText');
const controlPanel = document.getElementById('controlPanel');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const themeToggle = document.getElementById('themeToggleBtn');
const twistBtn = document.getElementById('twistToggleBtn');
const guideBtn = document.getElementById('guideBtn');
const guideModal = document.getElementById('guideModal');
const guideText = document.getElementById('guideText');
const closeGuide = document.getElementById('closeGuide');

let currentLevelIndex = 0;
let levelCompleted = false;
let completedLevels = new Array(15).fill(false);
let twistMode = false;

// ========== progress ==========
function loadProgress() {
    const saved = localStorage.getItem('fmz_completed_15_v2');
    if (saved) try { completedLevels = JSON.parse(saved); } catch (e) {}
}
function saveProgress() {
    localStorage.setItem('fmz_completed_15_v2', JSON.stringify(completedLevels));
}

// ========== level metadata (new level 2 is Parachute) ==========
const levelMeta = [
    { icon: '⚡', title: 'Circuit', guide: 'Click the two broken wire ends to light the bulb!' },
    { icon: '🪂', title: 'Parachute', guide: 'Adjust the parachute size to slow the drop. Land safely inside the green zone.' },
    { icon: '⚖️', title: 'Lever', guide: 'Move the right mass slider until the lever balances.' },
    { icon: '📐', title: 'Incline', guide: 'Increase the angle and press SLIDE to reach the target.' },
    { icon: '⏱️', title: 'Pendulum', guide: 'Release the pendulum at the right angle to hit the bell.' },
    { icon: '🎯', title: 'Spring', guide: 'Compress the spring to launch the ball into the goal.' },
    { icon: '🔌', title: 'Resistor', guide: 'Adjust resistance to light the LED.' },
    { icon: '🧲', title: 'Magnet', guide: 'Increase strength to pick up the nail.' },
    { icon: '💥', title: 'Collision', guide: 'Set the speed to make the carts stick together.' },
    { icon: '🎢', title: 'Coaster', guide: 'Raise the height to complete the loop.' },
    { icon: '🔄', title: 'Pulley', guide: 'Balance the buckets by adjusting the counterweight.' },
    { icon: '💧', title: 'Buoyancy', guide: 'Change the density to make the boat float level.' },
    { icon: '🏹', title: 'Projectile', guide: 'Aim the cannon to hit the target.' },
    { icon: '🧊', title: 'Friction', guide: 'Change surface roughness to stop the block on the line.' },
    { icon: '🔋', title: 'Capacitor', guide: 'Charge the capacitor to the exact voltage.' }
];

// ========== home grid ==========
function buildHomeGrid() {
    levelGrid.innerHTML = '';
    levelMeta.forEach((meta, idx) => {
        const card = document.createElement('div');
        card.className = `level-card ${completedLevels[idx] ? 'completed' : ''}`;
        card.innerHTML = `
            <div class="level-icon">${meta.icon}</div>
            <div class="level-title">LEVEL ${idx+1}<br>${meta.title}</div>
            <div class="level-status">${completedLevels[idx] ? '✓' : '○'}</div>
        `;
        card.addEventListener('click', () => {
            if (levels[currentLevelIndex]?.stopAnimation) levels[currentLevelIndex].stopAnimation();
            currentLevelIndex = idx;
            loadLevel(currentLevelIndex);
            homeScreen.classList.add('hidden');
            gameScreen.classList.remove('hidden');
        });
        levelGrid.appendChild(card);
    });
}

// ========== twist helper ==========
function twistValue(base, variance, min, max) {
    if (!twistMode) return base;
    let val = base + (Math.random() * 2 - 1) * variance;
    if (min !== undefined) val = Math.max(min, val);
    if (max !== undefined) val = Math.min(max, val);
    return Math.round(val * 10) / 10;
}

// ========== LEVEL 1 : CIRCUIT ==========
const level1 = {
    guide: levelMeta[0].guide,
    init() {
        this.terminals = { A: { x: 280, y: 170 }, B: { x: 420, y: 170 } };
        if (twistMode) {
            this.terminals.A.x += (Math.random()*40-20);
            this.terminals.B.x += (Math.random()*40-20);
        }
        this.connected = false;
        this.selectedTerminal = null;
        levelCompleted = false;
        nextBtn.disabled = true;
        messageText.innerText = 'click the two broken ends';
        controlPanel.innerHTML = '';
        this.draw();
    },
    draw() { /* (same as before, but using new colors) */
        ctx.clearRect(0,0,700,350);
        ctx.fillStyle = document.body.classList.contains('theme-dark') ? '#3f617f' : '#b7e0ff';
        ctx.fillRect(0,0,700,350);
        ctx.fillStyle = '#2d3e4f';
        ctx.fillRect(150,130,70,70);
        ctx.fillStyle = '#f5cd7a';
        ctx.font = 'bold 24px monospace';
        ctx.fillText('+', 160, 175);
        ctx.fillText('−', 195, 175);
        ctx.beginPath();
        ctx.arc(530,135,30,0,2*Math.PI);
        ctx.fillStyle = this.connected ? '#f7e05e' : '#b0c4d9';
        ctx.shadowColor = this.connected ? '#f7d44a' : 'transparent';
        ctx.shadowBlur = 30;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#4a5c6b';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = this.connected ? '#ffe484' : '#8a9aad';
        ctx.font = '22px monospace';
        ctx.fillText('💡', 512, 145);
        ctx.beginPath();
        ctx.strokeStyle = '#3a4f5f';
        ctx.lineWidth = 6;
        ctx.moveTo(215,165);
        ctx.lineTo(this.terminals.A.x-20, this.terminals.A.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.terminals.B.x+20, this.terminals.B.y);
        ctx.lineTo(500,130);
        ctx.stroke();
        ['A','B'].forEach(t => {
            const pos = this.terminals[t];
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 14, 0, 2*Math.PI);
            ctx.fillStyle = (this.selectedTerminal === t) ? '#ffb570' : '#e0e0e0';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00a6ff';
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#0f1f2b';
            ctx.font = 'bold 18px monospace';
            ctx.fillText('⚡', pos.x-12, pos.y+8);
        });
        if (this.connected) {
            ctx.beginPath();
            ctx.strokeStyle = '#4cd964';
            ctx.lineWidth = 8;
            ctx.moveTo(this.terminals.A.x, this.terminals.A.y);
            ctx.lineTo(this.terminals.B.x, this.terminals.B.y);
            ctx.stroke();
        }
    },
    handleClick(x,y) {
        if (this.connected || levelCompleted) return;
        const distA = Math.hypot(x-this.terminals.A.x, y-this.terminals.A.y);
        const distB = Math.hypot(x-this.terminals.B.x, y-this.terminals.B.y);
        if (distA < 22) {
            if (this.selectedTerminal === null) this.selectedTerminal = 'A';
            else if (this.selectedTerminal === 'B') this.complete();
            else this.selectedTerminal = 'A';
        } else if (distB < 22) {
            if (this.selectedTerminal === null) this.selectedTerminal = 'B';
            else if (this.selectedTerminal === 'A') this.complete();
            else this.selectedTerminal = 'B';
        } else {
            this.selectedTerminal = null;
        }
        this.draw();
    },
    complete() {
        this.connected = true;
        levelCompleted = true;
        completedLevels[0] = true;
        saveProgress();
        buildHomeGrid();
        messageText.innerText = '⚡ circuit complete!';
        nextBtn.disabled = false;
        this.draw();
    },
    reset() { this.init(); },
    stopAnimation() {}
};

// ========== LEVEL 2 : PARACHUTE (new, fun for kids) ==========
const level2 = {
    guide: levelMeta[1].guide,
    init() {
        // skydiver position
        this.diverY = 50;          // start near top
        this.diverX = 350;
        this.velocity = 0;
        this.gravity = 0.2;
        this.parachuteSize = 50;   // 0-100 slider
        this.targetY = 280;         // safe landing zone top
        this.landingZoneY = 300;    // bottom of safe zone
        this.falling = false;
        this.animFrame = null;
        levelCompleted = false;
        nextBtn.disabled = true;
        messageText.innerText = 'adjust parachute then DROP!';
        controlPanel.innerHTML = `
            <div class="force-layout" style="justify-content: center;">
                <div class="slider-group" style="max-width: 300px;">
                    <label>🪂 parachute size <span id="chuteVal" class="value-badge">50</span></label>
                    <input type="range" id="chuteSlider" min="0" max="100" value="50" step="1">
                </div>
                <button id="dropBtn" class="push-btn" style="background:#5fa7ff;">🪂 DROP</button>
            </div>
        `;
        this.slider = document.getElementById('chuteSlider');
        this.valSpan = document.getElementById('chuteVal');
        this.slider.addEventListener('input', () => {
            this.parachuteSize = parseInt(this.slider.value);
            this.valSpan.innerText = this.parachuteSize;
            this.draw();
        });
        document.getElementById('dropBtn').addEventListener('click', () => {
            if (levelCompleted) return;
            this.falling = true;
            this.diverY = 50;
            this.velocity = 0;
            this.animate();
        });
        this.draw();
    },
    draw() {
        ctx.clearRect(0,0,700,350);
        // sky gradient
        const grad = ctx.createLinearGradient(0,0,0,350);
        grad.addColorStop(0,'#b2e5ff');
        grad.addColorStop(1,'#f0f9ff');
        ctx.fillStyle = grad;
        ctx.fillRect(0,0,700,350);
        // ground
        ctx.fillStyle = '#6b8e4c';
        ctx.fillRect(0,300,700,50);
        ctx.fillStyle = '#8fbc6e';
        ctx.fillRect(0,310,700,30);
        // safe landing zone (green)
        ctx.fillStyle = '#6fcf9790';
        ctx.fillRect(280, 280, 140, 20);
        ctx.strokeStyle = '#2ecc71';
        ctx.lineWidth = 4;
        ctx.strokeRect(280, 280, 140, 20);
        ctx.fillStyle = '#2d4a5c';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('🏁 SAFE ZONE', 300, 270);
        
        // draw skydiver
        // parachute (size affects canopy)
        const chute = this.parachuteSize;
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(this.diverX, this.diverY-10, 20 + chute*0.3, 0, Math.PI, true);
        ctx.fill();
        ctx.fillStyle = '#f03e3e';
        for (let i=0; i<4; i++) {
            ctx.beginPath();
            ctx.moveTo(this.diverX-15 + i*10, this.diverY-20);
            ctx.lineTo(this.diverX-10 + i*10, this.diverY-5);
            ctx.lineTo(this.diverX-20 + i*10, this.diverY-5);
            ctx.fill();
        }
        // person
        ctx.fillStyle = '#f9d71c';
        ctx.beginPath();
        ctx.arc(this.diverX, this.diverY, 8, 0, 2*Math.PI);
        ctx.fill();
        ctx.fillStyle = '#333';
        ctx.fillRect(this.diverX-4, this.diverY+5, 8, 15);
        // strings
        ctx.beginPath();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        for (let i=0; i<4; i++) {
            ctx.moveTo(this.diverX-12 + i*8, this.diverY-12);
            ctx.lineTo(this.diverX-4 + i*2, this.diverY);
        }
        ctx.stroke();

        // display drag
        ctx.fillStyle = '#1f3a4f';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`drag: ${Math.floor(this.parachuteSize*0.3)}`, 500, 70);
    },
    animate() {
        if (!this.falling) return;
        // physics: acceleration = gravity - drag (depends on parachute size)
        const drag = 0.002 * this.parachuteSize; // bigger chute = more drag
        this.velocity += this.gravity - drag;
        this.diverY += this.velocity;
        // stop when reaches ground
        if (this.diverY >= 315) {
            this.diverY = 315;
            this.falling = false;
            // check if landed in safe zone (between x 280-420 and y within 280-300)
            if (this.diverX >= 280 && this.diverX <= 420 && this.diverY >= 280 && this.diverY <= 300) {
                levelCompleted = true;
                completedLevels[1] = true;
                saveProgress();
                buildHomeGrid();
                nextBtn.disabled = false;
                messageText.innerText = '🎉 safe landing!';
            } else {
                messageText.innerText = '😮 missed the zone, try again';
            }
            this.draw();
            return;
        }
        this.draw();
        this.animFrame = requestAnimationFrame(() => this.animate());
    },
    reset() {
        if (this.animFrame) cancelAnimationFrame(this.animFrame);
        this.falling = false;
        this.diverY = 50;
        this.velocity = 0;
        this.parachuteSize = 50;
        if (this.slider) this.slider.value = 50;
        if (this.valSpan) this.valSpan.innerText = '50';
        levelCompleted = false;
        nextBtn.disabled = true;
        messageText.innerText = 'adjust parachute then DROP!';
        this.draw();
    },
    stopAnimation() { if (this.animFrame) cancelAnimationFrame(this.animFrame); this.animFrame = null; }
};

// ========== LEVEL 3 : LEVER (unchanged, just for completeness) ==========
const level3 = {
    guide: levelMeta[2].guide,
    init() {
        this.leftMass = twistValue(10, 2, 5, 15);
        this.leftDist = twistValue(3, 1, 1, 5);
        this.rightDist = twistValue(2, 0.5, 1, 4);
        this.targetTorque = this.leftMass * this.leftDist;
        this.rightMass = twistValue(5, 3, 1, 20);
        levelCompleted = false;
        nextBtn.disabled = true;
        messageText.innerText = 'balance the lever';
        controlPanel.innerHTML = `
            <div class="slider-group">
                <label>right mass (kg) <span id="rightMassVal" class="value-badge">${this.rightMass.toFixed(1)}</span></label>
                <input type="range" id="rightMassSlider" min="1" max="20" value="${this.rightMass}" step="0.5">
            </div>
        `;
        this.slider = document.getElementById('rightMassSlider');
        this.valueSpan = document.getElementById('rightMassVal');
        this.slider.addEventListener('input', () => {
            this.rightMass = parseFloat(this.slider.value);
            this.valueSpan.innerText = this.rightMass.toFixed(1);
            this.checkBalance();
            this.draw();
        });
        this.draw();
    },
    checkBalance() {
        const torqueRight = this.rightMass * this.rightDist;
        if (Math.abs(this.targetTorque - torqueRight) < 1.0) {
            levelCompleted = true;
            completedLevels[2] = true;
            saveProgress();
            buildHomeGrid();
            nextBtn.disabled = false;
            messageText.innerText = 'balanced!';
        } else {
            levelCompleted = false;
            nextBtn.disabled = true;
            messageText.innerText = 'not balanced';
        }
    },
    draw() {
        ctx.clearRect(0,0,700,350);
        ctx.fillStyle = document.body.classList.contains('theme-dark') ? '#3f617f' : '#b7e0ff';
        ctx.fillRect(0,0,700,350);
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(340,190,20,60);
        ctx.fillStyle = '#b98c5f';
        ctx.fillRect(150,170,400,20);
        ctx.fillStyle = '#c44536';
        ctx.beginPath();
        ctx.arc(200,140,20,0,2*Math.PI);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.fillText(this.leftMass+'kg',175,145);
        ctx.fillStyle = '#197278';
        ctx.beginPath();
        ctx.arc(500,140,20,0,2*Math.PI);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.fillText(this.rightMass.toFixed(1)+'kg',475,145);
        ctx.fillStyle = '#1f3a4f';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(`left torque: ${this.targetTorque.toFixed(1)}`,50,80);
        ctx.fillText(`right torque: ${(this.rightMass*this.rightDist).toFixed(1)}`,450,80);
    },
    reset() { this.init(); },
    stopAnimation() {}
};

// ========== generic level creator for levels 4-15 ==========
function createGenericLevel(levelIndex, icon, msg, guideText) {
    return {
        guide: guideText,
        init() {
            this.val = twistValue(5, 3, 1, 20);
            this.threshold = twistMode ? 8 + Math.floor(Math.random()*10) : 15;
            levelCompleted = false;
            nextBtn.disabled = true;
            messageText.innerText = `${icon} ${msg}`;
            controlPanel.innerHTML = `
                <div class="slider-group">
                    <label>value <span id="val${levelIndex}" class="value-badge">${this.val}</span></label>
                    <input type="range" id="slider${levelIndex}" min="1" max="20" value="${this.val}">
                </div>
                <button id="btn${levelIndex}" class="action-btn">GO</button>
            `;
            this.slider = document.getElementById(`slider${levelIndex}`);
            this.valSpan = document.getElementById(`val${levelIndex}`);
            this.slider.addEventListener('input', () => {
                this.val = parseInt(this.slider.value);
                this.valSpan.innerText = this.val;
            });
            document.getElementById(`btn${levelIndex}`).addEventListener('click', () => {
                if (levelCompleted) return;
                if (this.val >= this.threshold) {
                    levelCompleted = true;
                    completedLevels[levelIndex-1] = true;
                    saveProgress();
                    buildHomeGrid();
                    nextBtn.disabled = false;
                    messageText.innerText = 'success!';
                } else {
                    messageText.innerText = `need ≥ ${this.threshold}`;
                }
            });
            this.draw();
        },
        draw() {
            ctx.clearRect(0,0,700,350);
            ctx.fillStyle = document.body.classList.contains('theme-dark') ? '#3f617f' : '#b7e0ff';
            ctx.fillRect(0,0,700,350);
            ctx.fillStyle='#b16d4b';
            ctx.fillRect(100,250,40,30);
            ctx.fillStyle='#f4d03f';
            ctx.fillRect(580,200,30,30);
            ctx.fillStyle='#1f3a4f';
            ctx.font='bold 18px sans-serif';
            ctx.fillText(`target: ${this.threshold}`,500,100);
        },
        reset() { this.init(); },
        stopAnimation() {}
    };
}

const level4 = createGenericLevel(4, '📐', 'slide', levelMeta[3].guide);
const level5 = createGenericLevel(5, '⏱️', 'pendulum', levelMeta[4].guide);
const level6 = createGenericLevel(6, '🎯', 'spring', levelMeta[5].guide);
const level7 = createGenericLevel(7, '🔌', 'resistor', levelMeta[6].guide);
const level8 = createGenericLevel(8, '🧲', 'magnet', levelMeta[7].guide);
const level9 = createGenericLevel(9, '💥', 'collision', levelMeta[8].guide);
const level10 = createGenericLevel(10, '🎢', 'coaster', levelMeta[9].guide);
const level11 = createGenericLevel(11, '🔄', 'pulley', levelMeta[10].guide);
const level12 = createGenericLevel(12, '💧', 'buoyancy', levelMeta[11].guide);
const level13 = createGenericLevel(13, '🏹', 'projectile', levelMeta[12].guide);
const level14 = createGenericLevel(14, '🧊', 'friction', levelMeta[13].guide);
const level15 = createGenericLevel(15, '🔋', 'capacitor', levelMeta[14].guide);

const levels = [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10, level11, level12, level13, level14, level15];

// ========== load level ==========
function loadLevel(index) {
    if (levels[currentLevelIndex]?.stopAnimation) levels[currentLevelIndex].stopAnimation();
    controlPanel.innerHTML = '';
    levelDisplay.innerText = `LEVEL ${index+1} · ${levelMeta[index].title}`;
    levels[index].init();
}

// ========== event listeners ==========
homeBtn.addEventListener('click', () => {
    if (levels[currentLevelIndex]?.stopAnimation) levels[currentLevelIndex].stopAnimation();
    gameScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
});
resetBtn.addEventListener('click', () => levels[currentLevelIndex].reset());
nextBtn.addEventListener('click', () => {
    if (currentLevelIndex < levels.length - 1) {
        currentLevelIndex++;
        loadLevel(currentLevelIndex);
    } else {
        messageText.innerText = '🏆 you finished all 15 levels!';
        nextBtn.disabled = true;
    }
});
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    if (!levelCompleted && levels[currentLevelIndex].handleClick) {
        levels[currentLevelIndex].handleClick(x, y);
    }
});
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('theme-dark');
    document.body.classList.toggle('theme-light');
    themeToggle.innerHTML = document.body.classList.contains('theme-dark') ? '☀️ THEME' : '🌓 THEME';
    if (levels[currentLevelIndex]?.draw) levels[currentLevelIndex].draw();
});
twistBtn.addEventListener('click', () => {
    twistMode = !twistMode;
    twistBtn.innerHTML = twistMode ? '🌀 TWIST ON' : '🌀 TWIST';
    twistBtn.classList.toggle('active', twistMode);
    messageText.innerText = twistMode ? '🎲 random mode on!' : 'twist off';
    levels[currentLevelIndex].reset();
});
guideBtn.addEventListener('click', () => {
    guideText.innerText = levels[currentLevelIndex].guide;
    guideModal.classList.remove('hidden');
});
closeGuide.addEventListener('click', () => guideModal.classList.add('hidden'));
window.addEventListener('click', (e) => { if (e.target === guideModal) guideModal.classList.add('hidden'); });

// ========== start ==========
loadProgress();
buildHomeGrid();
homeScreen.classList.remove('hidden');
gameScreen.classList.add('hidden');