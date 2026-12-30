/**
 * New Year 2027 Grand Fireworks Engine for Janiru Hansaga Portfolio
 * Features:
 *  - High-energy multi-shell fireworks volleys (chrysanthemum, willow gold rain,
 *    double-ring, crackle & secondary cluster sub-bursts)
 *  - Choreographed pyrotechnic finale where the fireworks themselves burst and form
 *    "HAPPY NEW YEAR" / "2027" out of live shimmering, twinkling ember sparks
 *    framed by simultaneous left/right celebration barrages
 *  - Floating champagne-gold glitter dust across the viewport
 *  - Subtle champagne & gold top celebration lights
 *  - Toggle control persisted in localStorage
 */

(function initNewYearVibe() {
    if (window.__newYearVibeInitialized) return;
    window.__newYearVibeInitialized = true;

    const STORAGE_KEY = 'jh_newyear_2027_vibe';
    const FINALE_INITIAL_DELAY_MS = 650;  // Launch "Happy New Year 2027" quickly after load
    const FINALE_INTERVAL_MS = 12000;     // Grand text fireworks finale every 12 seconds

    const PALETTES = [
        ['#FFFBEB', '#FEF08A', '#FBBF24', '#F59E0B', '#D97706'], // Champagne Gold
        ['#FFFFFF', '#FDE68A', '#F59E0B', '#EF4444', '#F43F5E'], // Gold & Ruby
        ['#F0F9FF', '#BAE6FD', '#38BDF8', '#6366F1', '#A855F7'], // Ice & Electric Violet
        ['#FFF1F2', '#FECDD3', '#FB7185', '#FBBF24', '#FDE047'], // Rose Gold
        ['#ECFDF5', '#A7F3D0', '#34D399', '#38BDF8', '#FEF08A'], // Emerald Spark
        ['#FDF4FF', '#F0ABFC', '#E879F9', '#FDE047', '#FFFFFF']  // Magenta & Gold
    ];

    function start() {
        if (!document.body) return;

        if (!document.querySelector('link[href="newyear.css"]')) {
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'newyear.css';
            document.head.appendChild(cssLink);
        }

        let enabled = localStorage.getItem(STORAGE_KEY) !== 'false';
        if (!enabled) {
            document.body.classList.add('newyear-off');
        }

        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Visual layers
        const lightsEl = createCelebrationLights();

        const glowFloor = document.createElement('div');
        glowFloor.id = 'newyear-glow-floor';
        glowFloor.setAttribute('aria-hidden', 'true');
        document.body.appendChild(glowFloor);

        const canvas = document.createElement('canvas');
        canvas.id = 'newyear-canvas';
        canvas.setAttribute('aria-hidden', 'true');

        // On pages with the layered portrait hero, mount the fireworks canvas
        // INSIDE #hero behind the portrait cutout (z-index: 3) and foreground copy (z-index: 5)
        const heroEl = document.querySelector('#hero.hero-portrait-cinema');
        const isHeroBehind = Boolean(heroEl);

        if (isHeroBehind) {
            canvas.classList.add('is-hero-behind');
            const floatCards = heroEl.querySelector('.hero-float-projects');
            const subjectStage = heroEl.querySelector('.hero-subject-stage');
            if (floatCards) {
                heroEl.insertBefore(canvas, floatCards);
            } else if (subjectStage) {
                heroEl.insertBefore(canvas, subjectStage);
            } else {
                heroEl.appendChild(canvas);
            }
        } else {
            document.body.appendChild(canvas);
        }
        const ctx = canvas.getContext('2d');

        const toggleBtn = createToggleButton(enabled);
        document.body.appendChild(toggleBtn);

        // Viewport / hero stage & DPR
        let width = isHeroBehind ? (heroEl.clientWidth || window.innerWidth) : window.innerWidth;
        let height = isHeroBehind ? (heroEl.clientHeight || window.innerHeight) : window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resizeCanvas() {
            width = isHeroBehind ? Math.max(320, heroEl.clientWidth || window.innerWidth) : window.innerWidth;
            height = isHeroBehind ? Math.max(320, heroEl.clientHeight || window.innerHeight) : window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            rebuildCelebrationLights(lightsEl, window.innerWidth);
            syncAmbientGlitter();
        }

        // Simulation containers
        const rockets = [];
        const sparks = [];
        const flashes = [];
        const textParticles = [];
        const glitter = [];

        // Ambient firework scheduler
        let nextRocketAt = performance.now() + 80;

        // Choreographed "HAPPY NEW YEAR 2027" finale state
        const finale = {
            phase: 'idle', // 'idle' | 'launching' | 'forming' | 'holding' | 'dissolving'
            phaseTime: 0,
            nextAt: performance.now() + FINALE_INITIAL_DELAY_MS
        };

        function randomPalette() {
            return PALETTES[Math.floor(Math.random() * PALETTES.length)];
        }

        function randomRange(min, max) {
            return min + Math.random() * (max - min);
        }

        // =====================================================================
        // 0. AMBIENT CHAMPAGNE GOLD GLITTER (Continuous New Year atmosphere)
        // =====================================================================
        function createGlitterParticle(scatterY) {
            return {
                x: Math.random() * width,
                y: scatterY ? Math.random() * height : height + 12,
                r: randomRange(0.9, 2.6),
                vy: -randomRange(14, 38),
                vx: randomRange(-12, 12),
                swayAmp: randomRange(10, 26),
                swaySpeed: randomRange(0.8, 2.1),
                phase: Math.random() * Math.PI * 2,
                color: Math.random() < 0.7 ? '#FEF08A' : (Math.random() < 0.5 ? '#FFFFFF' : '#7DD3FC'),
                alpha: randomRange(0.28, 0.75)
            };
        }

        function syncAmbientGlitter() {
            const target = width < 640 ? 28 : 56;
            while (glitter.length < target) glitter.push(createGlitterParticle(true));
            if (glitter.length > target) glitter.length = target;
        }

        function updateAndDrawGlitter(dt, nowSec) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < glitter.length; i++) {
                const g = glitter[i];
                g.y += g.vy * dt;
                g.x += (g.vx + Math.sin(nowSec * g.swaySpeed + g.phase) * g.swayAmp) * dt;
                if (g.y < -16) {
                    glitter[i] = createGlitterParticle(false);
                    continue;
                }
                if (g.x < -16) g.x = width + 10;
                else if (g.x > width + 16) g.x = -10;

                const twinkle = 0.45 + 0.55 * Math.sin(nowSec * 5.2 + g.phase);
                ctx.globalAlpha = g.alpha * twinkle;
                ctx.fillStyle = g.color;
                ctx.beginPath();
                ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // =====================================================================
        // 1. ROCKETS (Ascending firework shells with glowing spark tails)
        // =====================================================================
        function spawnRocket(opts = {}) {
            const targetX = opts.targetX !== undefined ? opts.targetX : randomRange(width * 0.06, width * 0.94);
            const targetY = opts.targetY !== undefined ? opts.targetY : randomRange(height * 0.10, height * 0.52);
            const startX = opts.startX !== undefined ? opts.startX : targetX + randomRange(-110, 110);
            const startY = height + 14;
            const duration = opts.duration || randomRange(0.58, 0.96);
            const palette = opts.palette || randomPalette();
            const shellType = opts.shellType || pickShellType();

            rockets.push({
                startX,
                startY,
                x: startX,
                y: startY,
                targetX,
                targetY,
                curveX: randomRange(-50, 50),
                elapsed: 0,
                duration,
                palette,
                shellType,
                isFinale: Boolean(opts.isFinale),
                scale: opts.scale || randomRange(0.95, 1.32),
                onExplode: opts.onExplode || null,
                trail: []
            });
        }

        function spawnVolley() {
            const count = width < 640 ? (Math.random() < 0.5 ? 2 : 1) : (Math.random() < 0.65 ? 3 : 2);
            for (let i = 0; i < count; i++) {
                const sliceStart = i / count;
                const sliceEnd = (i + 1) / count;
                const tx = width * randomRange(Math.max(0.06, sliceStart + 0.03), Math.min(0.94, sliceEnd - 0.03));
                setTimeout(() => {
                    if (!enabled) return;
                    spawnRocket({ targetX: tx });
                }, i * randomRange(90, 210));
            }
        }

        function pickShellType() {
            const r = Math.random();
            if (r < 0.28) return 'chrysanthemum';
            if (r < 0.52) return 'willow';
            if (r < 0.72) return 'ring';
            if (r < 0.88) return 'crackle';
            return 'cluster';
        }

        // =====================================================================
        // 2. EXPLOSION BURSTS (Chrysanthemum, Willow, Ring, Crackle, Cluster)
        // =====================================================================
        function explodeShell(x, y, palette, shellType, scale = 1) {
            // Bright luminous flash at burst center
            flashes.push({
                x,
                y,
                radius: (shellType === 'willow' ? 145 : 118) * scale,
                color: palette[1] || '#FEF08A',
                life: 0,
                maxLife: 0.38
            });

            const mobileFactor = width < 640 ? 0.65 : 1;

            if (shellType === 'cluster') {
                // Big peony burst that also pops 3–4 mini sub-bursts!
                const count = Math.floor(60 * mobileFactor);
                for (let i = 0; i < count; i++) {
                    const a = (i / count) * Math.PI * 2 + randomRange(-0.1, 0.1);
                    const sp = randomRange(100, 275) * scale;
                    pushSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, palette[i % palette.length], {
                        size: randomRange(2.0, 3.6),
                        gravity: 68,
                        drag: 0.958,
                        maxLife: randomRange(1.0, 1.55),
                        twinkle: true,
                        tailLen: 7
                    });
                }
                const subCount = width < 640 ? 2 : 4;
                for (let s = 0; s < subCount; s++) {
                    const ang = (s / subCount) * Math.PI * 2 + randomRange(-0.3, 0.3);
                    const dist = randomRange(55, 115) * scale;
                    setTimeout(() => {
                        if (!enabled) return;
                        explodeShell(
                            x + Math.cos(ang) * dist,
                            y + Math.sin(ang) * dist,
                            randomPalette(),
                            'crackle',
                            scale * 0.55
                        );
                    }, randomRange(180, 340));
                }
                return;
            }

            if (shellType === 'ring') {
                const count = Math.floor(54 * mobileFactor);
                const speed = randomRange(175, 245) * scale;
                for (let i = 0; i < count; i++) {
                    const a = (i / count) * Math.PI * 2;
                    pushSpark(x, y, Math.cos(a) * speed, Math.sin(a) * speed, palette[i % palette.length], {
                        size: randomRange(2.2, 3.6),
                        gravity: 54,
                        drag: 0.962,
                        maxLife: randomRange(1.15, 1.75),
                        tailLen: 7
                    });
                }
                const innerCount = Math.floor(30 * mobileFactor);
                const innerSpeed = speed * 0.54;
                for (let i = 0; i < innerCount; i++) {
                    const a = (i / innerCount) * Math.PI * 2;
                    pushSpark(x, y, Math.cos(a) * innerSpeed, Math.sin(a) * innerSpeed, '#FFFFFF', {
                        size: randomRange(1.8, 2.8),
                        gravity: 48,
                        drag: 0.96,
                        maxLife: randomRange(0.95, 1.35),
                        tailLen: 5
                    });
                }
                return;
            }

            if (shellType === 'willow') {
                const count = Math.floor(84 * mobileFactor);
                for (let i = 0; i < count; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const sp = randomRange(65, 250) * scale;
                    const col = i % 3 === 0 ? '#FFFBEB' : (i % 2 === 0 ? '#FDE047' : '#F59E0B');
                    pushSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, col, {
                        size: randomRange(1.8, 3.2),
                        gravity: 92,
                        drag: 0.955,
                        maxLife: randomRange(1.85, 2.85),
                        twinkle: true,
                        tailLen: 10
                    });
                }
                return;
            }

            if (shellType === 'crackle') {
                const count = Math.floor(68 * mobileFactor);
                for (let i = 0; i < count; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const sp = randomRange(85, 275) * scale;
                    pushSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, palette[i % palette.length], {
                        size: randomRange(2.0, 3.4),
                        gravity: 68,
                        drag: 0.952,
                        maxLife: randomRange(0.95, 1.6),
                        twinkle: true,
                        strobe: true,
                        tailLen: 6
                    });
                }
                return;
            }

            // Default: Grand Chrysanthemum burst
            const count = Math.floor(92 * mobileFactor);
            for (let i = 0; i < count; i++) {
                const a = (i / count) * Math.PI * 2 + randomRange(-0.08, 0.08);
                const sp = randomRange(100, 295) * scale;
                pushSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, palette[i % palette.length], {
                    size: randomRange(2.0, 3.6),
                    gravity: 62,
                    drag: 0.96,
                    maxLife: randomRange(1.2, 1.95),
                    twinkle: Math.random() < 0.55,
                    tailLen: 8
                });
            }
        }

        function pushSpark(x, y, vx, vy, color, opts = {}) {
            if (sparks.length > 2200) return;
            sparks.push({
                x,
                y,
                vx,
                vy,
                color,
                size: opts.size || 2.4,
                gravity: opts.gravity !== undefined ? opts.gravity : 65,
                drag: opts.drag !== undefined ? opts.drag : 0.96,
                life: 0,
                maxLife: opts.maxLife || 1.4,
                twinkle: Boolean(opts.twinkle),
                strobe: Boolean(opts.strobe),
                phase: Math.random() * Math.PI * 2,
                history: [],
                tailLen: opts.tailLen || 6
            });
        }

        // =====================================================================
        // 3. PYROTECHNIC TEXT FORMATION: "HAPPY NEW YEAR" / "2027"
        // =====================================================================
        function sampleTextPoints() {
            const off = document.createElement('canvas');
            const octx = off.getContext('2d');
            off.width = Math.max(320, Math.floor(width));
            off.height = Math.max(260, Math.floor(height * 0.58));

            const centerX = off.width * 0.5;
            const centerY = off.height * 0.52;

            // Bold responsive sizing so "HAPPY NEW YEAR / 2027" commands the sky
            const isNarrow = width < 520;
            const line1Size = Math.max(26, Math.min(isNarrow ? 36 : 82, Math.floor(width * (isNarrow ? 0.086 : 0.068))));
            const line2Size = Math.max(52, Math.min(isNarrow ? 74 : 154, Math.floor(width * (isNarrow ? 0.175 : 0.132))));

            octx.clearRect(0, 0, off.width, off.height);
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            octx.fillStyle = '#FFFFFF';

            // Line 1: HAPPY NEW YEAR
            octx.font = `800 ${line1Size}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
            const gap = line1Size * 0.72 + line2Size * 0.54;
            octx.fillText('HAPPY NEW YEAR', centerX, centerY - gap * 0.48);

            // Line 2: 2027
            octx.font = `900 ${line2Size}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
            octx.fillText('2027', centerX, centerY + gap * 0.54);

            const imgData = octx.getImageData(0, 0, off.width, off.height).data;
            const points = [];

            const step = width < 520 ? 4 : width < 960 ? 5 : 6;
            const offsetTop = isHeroBehind ? Math.max(58, height * 0.08) : Math.max(66, height * 0.10);

            for (let y = 0; y < off.height; y += step) {
                for (let x = 0; x < off.width; x += step) {
                    const alpha = imgData[(y * off.width + x) * 4 + 3];
                    if (alpha > 145) {
                        const isYear = y > centerY;
                        points.push({
                            tx: x + randomRange(-0.7, 0.7),
                            ty: y + offsetTop + randomRange(-0.7, 0.7),
                            isYear
                        });
                    }
                }
            }

            const maxPts = width < 520 ? 600 : width < 960 ? 920 : 1280;
            if (points.length > maxPts) {
                const ratio = points.length / maxPts;
                const filtered = [];
                for (let i = 0; i < maxPts; i++) {
                    filtered.push(points[Math.floor(i * ratio)]);
                }
                return filtered;
            }
            return points;
        }

        function triggerTextFinale() {
            if (finale.phase !== 'idle') return;
            finale.phase = 'launching';
            finale.phaseTime = 0;

            const originY = Math.max(175, height * 0.34);
            const launchPositions = [0.14, 0.28, 0.42, 0.5, 0.58, 0.72, 0.86];

            let explodedSoFar = 0;
            launchPositions.forEach((frac, idx) => {
                setTimeout(() => {
                    if (!enabled) return;
                    const tx = width * frac;
                    const ty = originY + (idx % 2 === 0 ? -24 : 26);
                    spawnRocket({
                        startX: tx + randomRange(-45, 45),
                        targetX: tx,
                        targetY: ty,
                        duration: 0.62 + Math.abs(frac - 0.5) * 0.22,
                        palette: idx === 3 ? PALETTES[0] : PALETTES[idx % PALETTES.length],
                        shellType: idx === 3 ? 'chrysanthemum' : (idx % 2 === 0 ? 'willow' : 'ring'),
                        isFinale: true,
                        scale: 1.28,
                        onExplode: (ex, ey) => {
                            explodedSoFar += 1;
                            if (explodedSoFar === 1) {
                                spawnTextParticles(ex, ey);
                            }
                        }
                    });
                }, idx * 75);
            });
        }

        function spawnTextParticles(burstX, burstY) {
            textParticles.length = 0;
            const targets = sampleTextPoints();

            // Big radiant golden sky flash as the text fireworks ignite
            flashes.push({
                x: width * 0.5,
                y: Math.max(170, height * 0.34),
                radius: Math.min(width * 0.55, 460),
                color: '#FEF08A',
                life: 0,
                maxLife: 0.65
            });

            // Simultaneous celebratory side bursts framing the text
            explodeShell(width * 0.14, Math.max(140, height * 0.24), PALETTES[2], 'ring', 1.15);
            explodeShell(width * 0.86, Math.max(140, height * 0.24), PALETTES[3], 'ring', 1.15);
            explodeShell(width * 0.18, Math.max(240, height * 0.44), PALETTES[0], 'willow', 1.0);
            explodeShell(width * 0.82, Math.max(240, height * 0.44), PALETTES[5], 'willow', 1.0);

            const yearColors = ['#FFFBEB', '#FEF08A', '#FDE047', '#FBBF24', '#F59E0B'];
            const lineColors = ['#FFFFFF', '#F0F9FF', '#BAE6FD', '#FDE68A', '#FEF08A'];

            for (let i = 0; i < targets.length; i++) {
                const pt = targets[i];
                const startX = burstX + (pt.tx - width * 0.5) * 0.24 + randomRange(-36, 36);
                const startY = burstY + (pt.ty - height * 0.34) * 0.24 + randomRange(-36, 36);
                const colorPool = pt.isYear ? yearColors : lineColors;

                textParticles.push({
                    x: startX,
                    y: startY,
                    tx: pt.tx,
                    ty: pt.ty,
                    vx: randomRange(-45, 45),
                    vy: randomRange(-45, 45),
                    size: pt.isYear ? randomRange(2.4, 4.1) : randomRange(1.9, 3.1),
                    color: colorPool[Math.floor(Math.random() * colorPool.length)],
                    phase: Math.random() * Math.PI * 2,
                    twinkleSpeed: randomRange(7, 15),
                    alpha: 1,
                    life: 0,
                    maxDissolve: randomRange(1.5, 2.8),
                    isYear: pt.isYear
                });
            }

            finale.phase = 'forming';
            finale.phaseTime = 0;
        }

        function updateAndDrawTextParticles(dt, nowSec) {
            if (textParticles.length === 0) return;

            finale.phaseTime += dt;

            if (finale.phase === 'forming' && finale.phaseTime >= 0.95) {
                finale.phase = 'holding';
                finale.phaseTime = 0;
            } else if (finale.phase === 'holding') {
                // Continuous grand flanking fireworks while "HAPPY NEW YEAR 2027" shines!
                if (Math.random() < dt * 3.4) {
                    const left = Math.random() < 0.5;
                    spawnRocket({
                        targetX: width * (left ? randomRange(0.06, 0.24) : randomRange(0.76, 0.94)),
                        targetY: randomRange(height * 0.10, height * 0.48),
                        duration: randomRange(0.6, 0.85),
                        scale: randomRange(0.95, 1.28)
                    });
                }
                if (finale.phaseTime >= 4.4) {
                    finale.phase = 'dissolving';
                    finale.phaseTime = 0;
                    for (let i = 0; i < textParticles.length; i++) {
                        const p = textParticles[i];
                        const angle = Math.atan2(p.y - height * 0.34, p.x - width * 0.5) + randomRange(-0.55, 0.55);
                        const force = randomRange(22, 115);
                        p.vx = Math.cos(angle) * force;
                        p.vy = Math.sin(angle) * force - randomRange(14, 48);
                        p.life = 0;
                    }
                }
            }

            let aliveCount = 0;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            for (let i = 0; i < textParticles.length; i++) {
                const p = textParticles[i];

                if (finale.phase === 'forming' || finale.phase === 'holding') {
                    const stiffness = finale.phase === 'forming' ? 6.5 : 10.5;
                    const dx = p.tx - p.x;
                    const dy = p.ty - p.y;
                    p.x += dx * Math.min(1, dt * stiffness);
                    p.y += dy * Math.min(1, dt * stiffness);

                    // Shed shimmering gold ember sparks directly off the letters
                    if (finale.phase === 'holding' && Math.random() < dt * 0.82) {
                        pushSpark(p.x, p.y, randomRange(-16, 16), randomRange(6, 30), p.isYear ? '#FDE047' : '#BAE6FD', {
                            size: randomRange(1.0, 1.9),
                            gravity: 56,
                            drag: 0.94,
                            maxLife: randomRange(0.5, 0.95),
                            twinkle: true,
                            tailLen: 3
                        });
                    }
                    p.alpha = 1;
                    aliveCount += 1;
                } else if (finale.phase === 'dissolving') {
                    p.life += dt;
                    if (p.life >= p.maxDissolve) continue;

                    p.vy += 68 * dt;
                    p.vx *= Math.pow(0.42, dt);
                    p.x += p.vx * dt;
                    p.y += p.vy * dt;
                    const t = p.life / p.maxDissolve;
                    p.alpha = Math.max(0, 1 - Math.pow(t, 1.38));
                    aliveCount += 1;
                }

                const twinkle = 0.68 + 0.32 * Math.sin(nowSec * p.twinkleSpeed + p.phase);
                const r = p.size * (0.88 + 0.24 * twinkle);

                // Radiant outer firework glow halo
                ctx.globalAlpha = p.alpha * 0.42 * twinkle;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, r * 3.1, 0, Math.PI * 2);
                ctx.fill();

                // Hot bright spark core
                ctx.globalAlpha = p.alpha * (0.82 + 0.18 * twinkle);
                ctx.fillStyle = p.isYear ? '#FFFBEB' : '#FFFFFF';
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();

            if (finale.phase === 'dissolving' && aliveCount === 0) {
                textParticles.length = 0;
                finale.phase = 'idle';
                finale.nextAt = performance.now() + FINALE_INTERVAL_MS;
            }
        }

        // =====================================================================
        // 4. RENDERING LOOP FOR ROCKETS, FLASHES & SPARKS
        // =====================================================================
        function updateAndDrawRockets(dt) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            for (let i = rockets.length - 1; i >= 0; i--) {
                const r = rockets[i];
                r.elapsed += dt;
                const progress = Math.min(1, r.elapsed / r.duration);
                const ease = 1 - Math.pow(1 - progress, 2.25);

                const prevX = r.x;
                const prevY = r.y;

                r.x = r.startX + (r.targetX - r.startX) * ease + Math.sin(progress * Math.PI) * r.curveX;
                r.y = r.startY + (r.targetY - r.startY) * ease;

                r.trail.push({ x: r.x, y: r.y });
                if (r.trail.length > 16) r.trail.shift();

                for (let t = 0; t < r.trail.length - 1; t++) {
                    const ratio = (t + 1) / r.trail.length;
                    ctx.strokeStyle = r.palette[1] || '#FEF08A';
                    ctx.globalAlpha = ratio * 0.72;
                    ctx.lineWidth = ratio * 3.2;
                    ctx.beginPath();
                    ctx.moveTo(r.trail[t].x, r.trail[t].y);
                    ctx.lineTo(r.trail[t + 1].x, r.trail[t + 1].y);
                    ctx.stroke();
                }

                ctx.globalAlpha = 1;
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.isFinale ? 3.6 : 2.9, 0, Math.PI * 2);
                ctx.fill();

                if (Math.random() < 0.85) {
                    pushSpark(prevX, prevY, randomRange(-22, 22), randomRange(10, 50), '#FDE047', {
                        size: randomRange(1.0, 2.0),
                        gravity: 78,
                        drag: 0.9,
                        maxLife: randomRange(0.26, 0.5),
                        tailLen: 3
                    });
                }

                if (progress >= 1) {
                    explodeShell(r.x, r.y, r.palette, r.shellType, r.scale);
                    if (typeof r.onExplode === 'function') {
                        r.onExplode(r.x, r.y);
                    }
                    rockets.splice(i, 1);
                }
            }

            ctx.restore();
        }

        function updateAndDrawFlashes(dt) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            for (let i = flashes.length - 1; i >= 0; i--) {
                const f = flashes[i];
                f.life += dt;
                if (f.life >= f.maxLife) {
                    flashes.splice(i, 1);
                    continue;
                }
                const t = f.life / f.maxLife;
                const alpha = (1 - t) * 0.48;
                const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * (0.4 + t * 0.6));
                grad.addColorStop(0, `rgba(255, 251, 235, ${alpha})`);
                grad.addColorStop(0.45, `rgba(253, 224, 71, ${alpha * 0.58})`);
                grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        function updateAndDrawSparks(dt, nowSec) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';

            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.life += dt;
                if (s.life >= s.maxLife) {
                    sparks.splice(i, 1);
                    continue;
                }

                s.history.push({ x: s.x, y: s.y });
                if (s.history.length > s.tailLen) s.history.shift();

                const dragPow = Math.pow(s.drag, dt * 60);
                s.vx *= dragPow;
                s.vy *= dragPow;
                s.vy += s.gravity * dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;

                const t = s.life / s.maxLife;
                let alpha = 1 - Math.pow(t, 1.5);
                if (s.twinkle) {
                    alpha *= 0.55 + 0.45 * Math.sin(nowSec * 18 + s.phase);
                }
                if (s.strobe && t > 0.32 && Math.sin(nowSec * 44 + s.phase) < -0.22) {
                    alpha *= 0.14;
                }

                if (s.history.length > 1) {
                    ctx.strokeStyle = s.color;
                    ctx.globalAlpha = Math.max(0, alpha * 0.68);
                    ctx.lineWidth = s.size * 0.95;
                    ctx.beginPath();
                    ctx.moveTo(s.history[0].x, s.history[0].y);
                    for (let h = 1; h < s.history.length; h++) {
                        ctx.lineTo(s.history[h].x, s.history[h].y);
                    }
                    ctx.lineTo(s.x, s.y);
                    ctx.stroke();
                }

                ctx.globalAlpha = Math.max(0, alpha);
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#FFFFFF';
                ctx.globalAlpha = Math.max(0, alpha * 0.85);
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size * 0.48, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        // =====================================================================
        // 5. TOP CHAMPAGNE & GOLD LIGHTS + TOGGLE BUTTON
        // =====================================================================
        function createCelebrationLights() {
            const container = document.createElement('div');
            container.id = 'newyear-lights';
            container.setAttribute('aria-hidden', 'true');
            document.body.appendChild(container);
            return container;
        }

        function rebuildCelebrationLights(container, viewWidth) {
            container.innerHTML = '';

            const spacing = viewWidth < 640 ? 56 : 72;
            const bulbCount = Math.max(6, Math.ceil(viewWidth / spacing) + 1);
            const step = viewWidth / (bulbCount - 1);

            let pathD = 'M 0 3';
            for (let i = 0; i < bulbCount - 1; i++) {
                const x1 = i * step;
                const x2 = (i + 1) * step;
                const cx = (x1 + x2) * 0.5;
                pathD += ` Q ${cx.toFixed(1)} 13, ${x2.toFixed(1)} 3`;
            }

            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('class', 'newyear-wire-svg');
            svg.setAttribute('viewBox', `0 0 ${viewWidth} 28`);
            svg.setAttribute('preserveAspectRatio', 'none');

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', pathD);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', 'rgba(251, 191, 36, 0.34)');
            path.setAttribute('stroke-width', '1.2');
            svg.appendChild(path);
            container.appendChild(svg);

            const colors = ['bulb-champagne', 'bulb-gold', 'bulb-silver', 'bulb-cyan'];
            for (let i = 0; i < bulbCount - 1; i++) {
                const x = (i + 0.5) * step;
                const wrap = document.createElement('div');
                wrap.className = 'newyear-bulb-wrap';
                wrap.style.left = `${x - 3.5}px`;
                wrap.style.top = '5px';
                wrap.style.animationDelay = `${(i * 0.32) % 3}s`;

                const socket = document.createElement('span');
                socket.className = 'newyear-bulb-socket';

                const bulb = document.createElement('span');
                bulb.className = `newyear-bulb ${colors[i % colors.length]}`;
                bulb.style.setProperty('--twinkle-dur', `${1.7 + (i % 4) * 0.38}s`);
                bulb.style.setProperty('--twinkle-delay', `${(i * 0.35) % 2.1}s`);

                wrap.appendChild(socket);
                wrap.appendChild(bulb);
                container.appendChild(wrap);
            }
        }

        function createToggleButton(isActive) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'newYearToggleBtn';
            btn.className = 'newyear-toggle-btn cursor-hover-trigger' + (isActive ? ' is-active' : '');
            btn.setAttribute('aria-label', 'Toggle New Year 2027 Fireworks');
            btn.setAttribute(
                'title',
                isActive ? 'New Year 2027 Fireworks: ON (Click to toggle)' : 'New Year 2027 Fireworks: OFF (Click to enable)'
            );
            btn.setAttribute('data-cursor', '2027');
            btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i>';

            btn.addEventListener('click', () => {
                enabled = !enabled;
                localStorage.setItem(STORAGE_KEY, String(enabled));
                document.body.classList.toggle('newyear-off', !enabled);
                btn.classList.toggle('is-active', enabled);
                btn.setAttribute(
                    'title',
                    enabled ? 'New Year 2027 Fireworks: ON (Click to toggle)' : 'New Year 2027 Fireworks: OFF (Click to enable)'
                );

                if (enabled) {
                    lastFrameTime = performance.now();
                    finale.phase = 'idle';
                    finale.nextAt = performance.now() + 250;
                    nextRocketAt = performance.now() + 100;
                    requestAnimationFrame(loop);
                } else {
                    rockets.length = 0;
                    sparks.length = 0;
                    flashes.length = 0;
                    textParticles.length = 0;
                    finale.phase = 'idle';
                    ctx.clearRect(0, 0, width, height);
                }
            });

            return btn;
        }

        // =====================================================================
        // 6. MAIN 60FPS ANIMATION LOOP
        // =====================================================================
        let lastFrameTime = performance.now();

        function loop(nowMs) {
            if (!enabled) return;

            const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
            lastFrameTime = nowMs;
            const nowSec = nowMs / 1000;

            ctx.clearRect(0, 0, width, height);

            if (!reducedMotion) {
                // Continuous multi-rocket New Year volleys!
                if (nowMs >= nextRocketAt && finale.phase !== 'launching') {
                    spawnVolley();
                    const burstGap = finale.phase === 'idle' ? randomRange(420, 860) : randomRange(900, 1450);
                    nextRocketAt = nowMs + burstGap;
                }

                // Trigger the "HAPPY NEW YEAR 2027" pyrotechnic finale on schedule
                if (finale.phase === 'idle' && nowMs >= finale.nextAt) {
                    triggerTextFinale();
                }

                updateAndDrawGlitter(dt, nowSec);
                updateAndDrawFlashes(dt);
                updateAndDrawRockets(dt);
                updateAndDrawSparks(dt, nowSec);
                updateAndDrawTextParticles(dt, nowSec);
            }

            requestAnimationFrame(loop);
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && enabled) {
                lastFrameTime = performance.now();
                if (finale.phase === 'idle' && performance.now() > finale.nextAt) {
                    finale.nextAt = performance.now() + 1400;
                }
                nextRocketAt = performance.now() + 200;
            }
        });

        window.addEventListener('resize', resizeCanvas, { passive: true });
        if (isHeroBehind && typeof ResizeObserver !== 'undefined') {
            const heroResizeObserver = new ResizeObserver(() => resizeCanvas());
            heroResizeObserver.observe(heroEl);
        }

        resizeCanvas();
        if (enabled && !reducedMotion) {
            requestAnimationFrame(loop);
        }

        // Public API for triggering or toggling the show manually
        window.NewYearVibe = {
            triggerFinale: () => {
                if (!enabled) toggleBtn.click();
                else if (finale.phase === 'idle') triggerTextFinale();
            },
            triggerVolley: () => {
                if (!enabled) toggleBtn.click();
                spawnVolley();
            },
            toggle: () => toggleBtn.click()
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
