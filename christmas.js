/**
 * Christmas Vibe Engine for Janiru Hansaga Portfolio
 * Features:
 *  - Multi-layered crystalline snowfall visible on both light & dark surfaces
 *  - Every 25 seconds: Santa Claus & 3 articulated galloping reindeer fly across
 *    the site, trailing shimmering golden stardust & dropping festive gifts
 *  - Subtle top fairy lights garland & frosted winter accent
 *  - Toggle control persisted in localStorage
 */

(function initChristmasVibe() {
    if (window.__christmasVibeInitialized) return;
    window.__christmasVibeInitialized = true;

    const STORAGE_KEY = 'jh_christmas_vibe';
    const SANTA_INTERVAL_MS = 25000; // Every 25 seconds
    const INITIAL_SANTA_DELAY_MS = 2500; // First magical welcome pass shortly after load

    function start() {
        if (!document.body) return;

        // Inject stylesheet if not already present
        if (!document.querySelector('link[href="christmas.css"]')) {
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'christmas.css';
            document.head.appendChild(cssLink);
        }

        // State
        let enabled = localStorage.getItem(STORAGE_KEY) !== 'false';
        if (!enabled) {
            document.body.classList.add('christmas-off');
        }

        // Create visual layers
        const lightsEl = createFairyLights();
        const frostEl = document.createElement('div');
        frostEl.id = 'christmas-frost-floor';
        frostEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(frostEl);

        const canvas = document.createElement('canvas');
        canvas.id = 'christmas-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        const toggleBtn = createToggleButton(enabled);
        document.body.appendChild(toggleBtn);

        // Pinned bottom-left Santa Claus Lottie animation (lottie-web)
        const santaLottieEl = document.createElement('div');
        santaLottieEl.id = 'santa-lottie-widget';
        santaLottieEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(santaLottieEl);

        let santaLottieAnim = null;
        function mountSantaLottie() {
            if (!window.lottie || santaLottieAnim) return;
            santaLottieAnim = window.lottie.loadAnimation({
                container: santaLottieEl,
                renderer: 'svg',
                loop: true,
                autoplay: enabled,
                path: 'santa.json',
                rendererSettings: {
                    preserveAspectRatio: 'xMidYMid meet',
                    clearCanvas: true
                }
            });
        }

        if (window.lottie) {
            mountSantaLottie();
        } else {
            const existingLottie = document.querySelector('script[src*="lottie"]');
            if (existingLottie) {
                existingLottie.addEventListener('load', mountSantaLottie, { once: true });
            } else {
                const lottieScript = document.createElement('script');
                lottieScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js';
                lottieScript.async = true;
                lottieScript.addEventListener('load', mountSantaLottie, { once: true });
                document.head.appendChild(lottieScript);
            }
        }

        // Viewport & DPR state
        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            rebuildFairyLights(lightsEl, width);
            syncSnowflakeCount();
        }

        // =====================================================================
        // 1. MULTI-LAYERED CRYSTALLINE SNOWFALL (High-contrast for light theme)
        // =====================================================================
        const snowflakes = [];

        function createSnowflake(initialScatter) {
            const tierRoll = Math.random();
            let tier = 0; // 0 = distant small, 1 = medium soft, 2 = close crystal
            if (tierRoll > 0.80) tier = 2;
            else if (tierRoll > 0.36) tier = 1;

            const radius =
                tier === 2
                    ? 5.2 + Math.random() * 4.4
                    : tier === 1
                    ? 2.7 + Math.random() * 2.1
                    : 1.4 + Math.random() * 1.3;

            const speedY =
                tier === 2
                    ? 48 + Math.random() * 28
                    : tier === 1
                    ? 32 + Math.random() * 22
                    : 18 + Math.random() * 16;

            return {
                x: Math.random() * width,
                y: initialScatter ? Math.random() * height : -radius * 3 - Math.random() * 40,
                tier,
                radius,
                speedY,
                driftBase: (Math.random() - 0.5) * 16,
                swayAmp: (tier === 2 ? 22 : tier === 1 ? 15 : 9) + Math.random() * 12,
                swayFreq: 0.55 + Math.random() * 0.9,
                swayPhase: Math.random() * Math.PI * 2,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 1.1,
                alpha:
                    tier === 2
                        ? 0.85 + Math.random() * 0.15
                        : tier === 1
                        ? 0.72 + Math.random() * 0.22
                        : 0.52 + Math.random() * 0.25,
                tint: tier === 2 ? '#38BDF8' : tier === 1 ? '#60A5FA' : '#93C5FD'
            };
        }

        function syncSnowflakeCount() {
            const target = Math.max(42, Math.min(105, Math.floor((width * height) / 15500)));
            while (snowflakes.length < target) {
                snowflakes.push(createSnowflake(true));
            }
            if (snowflakes.length > target) {
                snowflakes.length = target;
            }
        }

        function updateAndDrawSnow(dt, nowSec) {
            const wind = Math.sin(nowSec * 0.22) * 14;

            for (let i = 0; i < snowflakes.length; i++) {
                const f = snowflakes[i];
                f.y += f.speedY * dt;
                f.x += (f.driftBase + wind + Math.cos(nowSec * f.swayFreq + f.swayPhase) * f.swayAmp) * dt;
                f.angle += f.spin * dt;

                if (f.y > height + 24) {
                    snowflakes[i] = createSnowflake(false);
                    continue;
                }
                if (f.x < -30) f.x = width + 24;
                else if (f.x > width + 30) f.x = -24;

                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.globalAlpha = f.alpha;

                if (f.tier === 2) {
                    // Detailed 6-point dendritic crystal snowflake (pops cleanly on white & dark)
                    ctx.rotate(f.angle);
                    ctx.shadowColor = 'rgba(30, 64, 175, 0.28)';
                    ctx.shadowBlur = 4;

                    // Outer icy-blue crystal structure
                    ctx.strokeStyle = f.tint;
                    ctx.lineWidth = Math.max(1.3, f.radius * 0.24);
                    ctx.lineCap = 'round';
                    drawCrystalBranches(ctx, f.radius);

                    // Crisp white snow-core highlight
                    ctx.shadowBlur = 0;
                    ctx.strokeStyle = '#FFFFFF';
                    ctx.lineWidth = Math.max(0.75, f.radius * 0.12);
                    drawCrystalBranches(ctx, f.radius * 0.94);

                    // Center ice gem
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.arc(0, 0, f.radius * 0.18, 0, Math.PI * 2);
                    ctx.fill();
                } else if (f.tier === 1) {
                    // Luminous frosted snowflake orb with icy rim
                    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, f.radius * 1.45);
                    grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
                    grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.92)');
                    grad.addColorStop(0.82, 'rgba(96, 165, 250, 0.55)');
                    grad.addColorStop(1, 'rgba(96, 165, 250, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(0, 0, f.radius * 1.45, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // Soft distant snow speck
                    ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
                    ctx.beginPath();
                    ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                    ctx.beginPath();
                    ctx.arc(-f.radius * 0.2, -f.radius * 0.2, f.radius * 0.55, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        function drawCrystalBranches(c, r) {
            c.beginPath();
            for (let b = 0; b < 6; b++) {
                const a = (b * Math.PI) / 3;
                const cos = Math.cos(a);
                const sin = Math.sin(a);
                c.moveTo(0, 0);
                c.lineTo(cos * r, sin * r);

                // Side twigs at 58% out
                const mx = cos * r * 0.58;
                const my = sin * r * 0.58;
                const twigLen = r * 0.34;
                const a1 = a + 0.62;
                const a2 = a - 0.62;
                c.moveTo(mx, my);
                c.lineTo(mx + Math.cos(a1) * twigLen, my + Math.sin(a1) * twigLen);
                c.moveTo(mx, my);
                c.lineTo(mx + Math.cos(a2) * twigLen, my + Math.sin(a2) * twigLen);
            }
            c.stroke();
        }

        // =====================================================================
        // 2. FINE GOLDEN DUST TRAIL ("raththaran kudu" — strictly 1px–10px)
        // =====================================================================
        const stardust = [];
        const GOLD_COLORS = [
            { core: '#FFFBEB', mid: '#FDE047', grain: '#F59E0B', stroke: '#B45309' },
            { core: '#FEF9C3', mid: '#FBBF24', grain: '#D97706', stroke: '#92400E' },
            { core: '#FFFFFF', mid: '#FACC15', grain: '#EAB308', stroke: '#A16207' },
            { core: '#FEF08A', mid: '#F59E0B', grain: '#CA8A04', stroke: '#92400E' }
        ];

        function spawnStardust(x, y, vx, vy, burstMode) {
            const palette = GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)];
            const roll = Math.random();
            // 86% fine 1px–4.5px golden powder grains, 14% crisp 4px–10px micro-glint sparks
            const isSpark = burstMode ? roll < 0.22 : roll < 0.14;
            // Diameter strictly within 1px–10px:
            // - Powder grains: diameter 1.0px–4.2px (radius 0.5–2.1px)
            // - Micro sparks: diameter 4.2px–9.4px (radius 2.1–4.7px)
            const radius = isSpark
                ? 2.1 + Math.random() * 2.6
                : 0.5 + Math.pow(Math.random(), 1.45) * 1.65;

            stardust.push({
                x: x + (Math.random() - 0.5) * (burstMode ? 12 : 22),
                y: y + (Math.random() - 0.5) * (burstMode ? 10 : 18),
                vx: vx + (Math.random() - 0.5) * (burstMode ? 88 : 58),
                vy: vy + (Math.random() - 0.5) * (burstMode ? 72 : 34),
                size: radius,
                isSpark,
                isFlecks: !isSpark && Math.random() < 0.55,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 5.2,
                life: 0,
                maxLife: burstMode ? 0.7 + Math.random() * 0.8 : 1.2 + Math.random() * 1.45,
                gravity: burstMode ? 55 + Math.random() * 45 : 30 + Math.random() * 38,
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: 8 + Math.random() * 10,
                palette
            });
        }

        function updateAndDrawStardust(dt, nowSec) {
            for (let i = stardust.length - 1; i >= 0; i--) {
                const p = stardust[i];
                p.life += dt;
                if (p.life >= p.maxLife) {
                    stardust.splice(i, 1);
                    continue;
                }

                // Gentle golden powder air swirl & falling cascade
                p.vy += p.gravity * dt;
                p.vx *= Math.pow(0.46, dt);
                p.x += (p.vx + Math.sin(nowSec * 4.2 + p.twinklePhase) * 15) * dt;
                p.y += p.vy * dt;
                p.angle += p.spin * dt;

                const t = p.life / p.maxLife;
                const fadeIn = Math.min(1, t * 9);
                const fadeOut = 1 - Math.pow(t, 1.55);
                const twinkle = 0.5 + 0.5 * Math.sin(nowSec * p.twinkleSpeed + p.twinklePhase);
                const alpha = fadeIn * fadeOut * (p.isSpark ? (0.45 + 0.55 * twinkle) : (0.68 + 0.32 * twinkle));

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

                if (p.isSpark) {
                    // Slender micro-glint spark (strictly <= 10px total width)
                    ctx.rotate(p.angle);
                    const s = Math.min(4.8, p.size * (0.82 + 0.22 * twinkle));
                    drawMicroGoldGlint(ctx, s, p.palette.stroke, p.palette.mid, p.palette.core);
                } else if (p.isFlecks) {
                    // Crisp tiny metallic gold dust fleck (diamond/grain 1px–4px)
                    ctx.rotate(p.angle);
                    const r = p.size;
                    ctx.fillStyle = twinkle > 0.72 ? p.palette.mid : p.palette.grain;
                    ctx.beginPath();
                    ctx.moveTo(0, -r);
                    ctx.lineTo(r * 0.78, 0);
                    ctx.lineTo(0, r);
                    ctx.lineTo(-r * 0.78, 0);
                    ctx.closePath();
                    ctx.fill();

                    if (r >= 1.1) {
                        ctx.fillStyle = p.palette.core;
                        ctx.beginPath();
                        ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
                        ctx.fill();
                    }
                } else {
                    // Ultra-fine pinpoint gold powder grain (1px–4px)
                    const r = p.size;
                    ctx.fillStyle = p.palette.grain;
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.fill();

                    // Bright gold highlight pinpoint
                    ctx.fillStyle = twinkle > 0.6 ? p.palette.core : p.palette.mid;
                    ctx.beginPath();
                    ctx.arc(-r * 0.15, -r * 0.15, Math.max(0.45, r * 0.55), 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }
        }

        function drawMicroGoldGlint(c, r, strokeColor, midColor, coreColor) {
            const inner = r * 0.2;
            c.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r : inner;
                const a = (i * Math.PI) / 4;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (i === 0) c.moveTo(px, py);
                else c.lineTo(px, py);
            }
            c.closePath();
            c.fillStyle = midColor;
            c.fill();
            c.strokeStyle = strokeColor;
            c.lineWidth = 0.55;
            c.stroke();

            c.fillStyle = coreColor;
            c.beginPath();
            c.arc(0, 0, Math.max(0.6, r * 0.22), 0, Math.PI * 2);
            c.fill();
        }

        function drawFourPointStar(c, r, outerColor, midColor, coreColor) {
            const inner = r * 0.28;
            c.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r : inner;
                const a = (i * Math.PI) / 4;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (i === 0) c.moveTo(px, py);
                else c.lineTo(px, py);
            }
            c.closePath();
            c.fillStyle = midColor;
            c.fill();
            c.strokeStyle = outerColor;
            c.lineWidth = 0.8;
            c.stroke();

            // Hot bright gold center
            c.fillStyle = coreColor;
            c.beginPath();
            c.arc(0, 0, r * 0.24, 0, Math.PI * 2);
            c.fill();
        }

        // =====================================================================
        // 3. FESTIVE DROPPED GIFTS ("thagi tikak bedala yanna ona")
        // =====================================================================
        const gifts = [];
        const GIFT_STYLES = [
            { box: '#DC2626', lid: '#EF4444', shade: '#991B1B', ribbon: '#FACC15', ribbonEdge: '#B45309', chuteA: '#DC2626', chuteB: '#FFFBEB' },
            { box: '#059669', lid: '#10B981', shade: '#065F46', ribbon: '#FDE047', ribbonEdge: '#CA8A04', chuteA: '#059669', chuteB: '#FFFBEB' },
            { box: '#4F46E5', lid: '#6366F1', shade: '#3730A3', ribbon: '#FDE047', ribbonEdge: '#B45309', chuteA: '#4F46E5', chuteB: '#FFFBEB' },
            { box: '#D97706', lid: '#F59E0B', shade: '#92400E', ribbon: '#DC2626', ribbonEdge: '#7F1D1D', chuteA: '#F59E0B', chuteB: '#FFFBEB' },
            { box: '#BE123C', lid: '#E11D48', shade: '#881337', ribbon: '#FDE68A', ribbonEdge: '#B45309', chuteA: '#E11D48', chuteB: '#FFFBEB' },
            { box: '#0284C7', lid: '#0EA5E9', shade: '#075985', ribbon: '#FACC15', ribbonEdge: '#B45309', chuteA: '#0284C7', chuteB: '#FFFBEB' }
        ];

        function spawnGift(x, y, santaDir) {
            const style = GIFT_STYLES[Math.floor(Math.random() * GIFT_STYLES.length)];
            const size = (width < 640 ? 19 : 24) + Math.random() * 6;

            // Golden sparkle puff when Santa tosses the gift
            for (let k = 0; k < 12; k++) {
                spawnStardust(x, y, -santaDir * 30, -25, true);
            }

            gifts.push({
                x,
                y,
                vx: santaDir * (26 + Math.random() * 28),
                vy: -65 - Math.random() * 35,
                size,
                style,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 2.3 + Math.random() * 1.1,
                angle: (Math.random() - 0.5) * 0.25,
                chuteOpen: 0,
                state: 'falling', // 'falling' | 'landed'
                landTime: 0,
                bounceVel: 0,
                bounceOffset: 0,
                squash: 1,
                sparkleTimer: 0
            });
        }

        function updateAndDrawGifts(dt, nowSec) {
            const groundY = height - 24;

            for (let i = gifts.length - 1; i >= 0; i--) {
                const g = gifts[i];

                if (g.state === 'falling') {
                    // Open festive mini parachute once gift peaks and starts descending
                    if (g.vy > -10) {
                        g.chuteOpen = Math.min(1, g.chuteOpen + dt * 3.4);
                    }

                    const gravity = g.chuteOpen > 0.35 ? 115 : 290;
                    g.vy = Math.min(118, g.vy + gravity * dt);
                    g.vx *= Math.pow(0.45, dt);

                    const sway = Math.sin(nowSec * g.swaySpeed + g.swayPhase) * 28 * g.chuteOpen;
                    g.x += (g.vx + sway) * dt;
                    g.y += g.vy * dt;
                    g.angle = Math.sin(nowSec * g.swaySpeed + g.swayPhase) * 0.22 * (0.4 + 0.6 * g.chuteOpen);

                    // Subtle golden shimmer trailing behind falling gift
                    g.sparkleTimer += dt;
                    if (g.sparkleTimer > 0.085) {
                        g.sparkleTimer = 0;
                        spawnStardust(g.x, g.y - g.size * 0.2, 0, -10, false);
                    }

                    // Keep within viewport horizontally
                    g.x = Math.max(24, Math.min(width - 24, g.x));

                    // Touchdown!
                    if (g.y >= groundY - g.size * 0.5) {
                        g.y = groundY - g.size * 0.5;
                        g.state = 'landed';
                        g.landTime = 0;
                        g.bounceVel = -95;
                        g.bounceOffset = 0;
                        g.squash = 0.78;
                        g.angle = 0;

                        // Festive landing sparkle burst
                        for (let k = 0; k < 14; k++) {
                            spawnStardust(g.x, g.y + g.size * 0.3, (Math.random() - 0.5) * 60, -45, true);
                        }
                    }
                } else {
                    // Landed gentle bounce & settle
                    g.landTime += dt;
                    g.chuteOpen = Math.max(0, g.chuteOpen - dt * 5.5);

                    if (g.bounceOffset < 0 || g.bounceVel < 0) {
                        g.bounceVel += 420 * dt;
                        g.bounceOffset += g.bounceVel * dt;
                        if (g.bounceOffset > 0) {
                            g.bounceOffset = 0;
                            g.bounceVel = Math.abs(g.bounceVel) > 28 ? -Math.abs(g.bounceVel) * 0.36 : 0;
                            g.squash = 0.88;
                        }
                    }
                    g.squash += (1 - g.squash) * Math.min(1, dt * 11);

                    // Remove after resting softly on the winter frost
                    if (g.landTime > 4.2) {
                        for (let k = 0; k < 8; k++) {
                            spawnStardust(g.x, g.y, 0, -24, true);
                        }
                        gifts.splice(i, 1);
                        continue;
                    }
                }

                // Draw the gift (and parachute if open)
                const fadeAlpha = g.state === 'landed' && g.landTime > 3.1
                    ? Math.max(0, 1 - (g.landTime - 3.1) / 1.1)
                    : 1;

                ctx.save();
                ctx.translate(g.x, g.y + g.bounceOffset);
                ctx.rotate(g.angle);
                ctx.globalAlpha = fadeAlpha;

                // Mini striped festive parachute
                if (g.chuteOpen > 0.02) {
                    drawMiniParachute(ctx, g.size, g.chuteOpen, g.style);
                }

                // Gift box with squash & stretch on landing
                const scaleX = 2 - g.squash;
                const scaleY = g.squash;
                ctx.scale(scaleX, scaleY);
                drawGiftBox(ctx, g.size, g.style);

                ctx.restore();
            }
        }

        function drawMiniParachute(c, boxSize, openAmt, style) {
            c.save();
            const canopyY = -boxSize * (1.28 + openAmt * 0.32);
            const canopyR = boxSize * 0.88 * openAmt;
            const boxTopY = -boxSize * 0.55;

            // Thin golden suspension strings
            c.strokeStyle = 'rgba(180, 83, 9, 0.72)';
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(-boxSize * 0.34, boxTopY);
            c.lineTo(-canopyR * 0.88, canopyY);
            c.moveTo(0, boxTopY - 2);
            c.lineTo(0, canopyY - canopyR * 0.05);
            c.moveTo(boxSize * 0.34, boxTopY);
            c.lineTo(canopyR * 0.88, canopyY);
            c.stroke();

            // Parachute dome with festive panels
            c.shadowColor = 'rgba(15, 23, 42, 0.16)';
            c.shadowBlur = 6;
            c.shadowOffsetY = 2;

            // Main colored dome
            c.fillStyle = style.chuteA;
            c.beginPath();
            c.arc(0, canopyY, canopyR, Math.PI, 0, false);
            c.quadraticCurveTo(canopyR * 0.5, canopyY - canopyR * 0.14, 0, canopyY);
            c.quadraticCurveTo(-canopyR * 0.5, canopyY - canopyR * 0.14, -canopyR, canopyY);
            c.closePath();
            c.fill();

            // Cream center stripe
            c.shadowBlur = 0;
            c.fillStyle = style.chuteB;
            c.beginPath();
            c.moveTo(0, canopyY - canopyR);
            c.quadraticCurveTo(canopyR * 0.42, canopyY - canopyR * 0.65, canopyR * 0.34, canopyY - canopyR * 0.05);
            c.quadraticCurveTo(0, canopyY - canopyR * 0.12, -canopyR * 0.34, canopyY - canopyR * 0.05);
            c.quadraticCurveTo(-canopyR * 0.42, canopyY - canopyR * 0.65, 0, canopyY - canopyR);
            c.closePath();
            c.fill();

            // Golden canopy trim outline
            c.strokeStyle = '#F59E0B';
            c.lineWidth = 1.25;
            c.beginPath();
            c.arc(0, canopyY, canopyR, Math.PI, 0, false);
            c.stroke();

            c.restore();
        }

        function drawGiftBox(c, size, style) {
            const half = size * 0.5;
            const lidH = size * 0.26;

            c.save();
            c.shadowColor = 'rgba(15, 23, 42, 0.24)';
            c.shadowBlur = 8;
            c.shadowOffsetY = 3;

            // Main box body
            roundRectPath(c, -half, -half + lidH * 0.45, size, size - lidH * 0.45, 3.5);
            c.fillStyle = style.box;
            c.fill();

            // Subtle right-side shading for 3D depth
            c.save();
            c.shadowBlur = 0;
            c.shadowOffsetY = 0;
            c.fillStyle = style.shade;
            c.globalAlpha *= 0.32;
            c.fillRect(half * 0.25, -half + lidH * 0.45, half * 0.75, size - lidH * 0.45);
            c.restore();

            // Box lid (slightly wider)
            roundRectPath(c, -half - 1.5, -half, size + 3, lidH, 3);
            c.fillStyle = style.lid;
            c.fill();

            // Satin vertical & horizontal ribbons
            const ribW = Math.max(4, size * 0.2);
            c.fillStyle = style.ribbon;
            c.fillRect(-ribW * 0.5, -half, ribW, size);
            c.fillRect(-half, -half + size * 0.48, size, ribW * 0.78);

            // Crisp ribbon edges
            c.strokeStyle = style.ribbonEdge;
            c.lineWidth = 0.7;
            c.strokeRect(-ribW * 0.5, -half, ribW, size);

            // Festive bow loops on top
            const bowY = -half - 1;
            c.fillStyle = style.ribbon;
            c.strokeStyle = style.ribbonEdge;
            c.lineWidth = 0.9;

            // Left loop
            c.beginPath();
            c.moveTo(0, bowY);
            c.bezierCurveTo(-size * 0.38, bowY - size * 0.34, -size * 0.42, bowY + size * 0.06, 0, bowY + 1);
            c.fill();
            c.stroke();

            // Right loop
            c.beginPath();
            c.moveTo(0, bowY);
            c.bezierCurveTo(size * 0.38, bowY - size * 0.34, size * 0.42, bowY + size * 0.06, 0, bowY + 1);
            c.fill();
            c.stroke();

            // Bow center knot
            c.beginPath();
            c.arc(0, bowY, ribW * 0.45, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.restore();
        }

        function roundRectPath(c, x, y, w, h, r) {
            c.beginPath();
            c.moveTo(x + r, y);
            c.lineTo(x + w - r, y);
            c.quadraticCurveTo(x + w, y, x + w, y + r);
            c.lineTo(x + w, y + h - r);
            c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            c.lineTo(x + r, y + h);
            c.quadraticCurveTo(x, y + h, x, y + h - r);
            c.lineTo(x, y + r);
            c.quadraticCurveTo(x, y, x + r, y);
            c.closePath();
        }

        // =====================================================================
        // 4. SANTA CLAUS & ARTICULATED 3-REINDEER SLEIGH RIG (Every 25 Seconds)
        // =====================================================================
        const santa = {
            active: false,
            dir: 1, // 1 = left->right, -1 = right->left
            progress: 0,
            duration: 11.5, // smooth leisurely flight across the site
            baseY: 160,
            waveAmp: 40,
            waveFreq: Math.PI * 2.1,
            wavePhase: 0,
            dropTargets: [],
            droppedFlags: [],
            passCount: 0,
            dustAccum: 0
        };

        let nextSantaAt = performance.now() + INITIAL_SANTA_DELAY_MS;

        function launchSantaFlight(nowMs) {
            if (santa.active) return;
            santa.active = true;
            santa.passCount += 1;
            santa.dir = santa.passCount % 2 === 1 ? 1 : -1;
            santa.progress = 0;
            santa.duration = width < 640 ? 8.8 : 11.2;
            santa.baseY = Math.max(105, Math.min(height * 0.27, 230)) + (Math.random() - 0.5) * 38;
            santa.waveAmp = Math.min(46, Math.max(24, height * 0.055));
            santa.waveFreq = Math.PI * (1.85 + Math.random() * 0.55);
            santa.wavePhase = Math.random() * Math.PI;
            santa.dustAccum = 0;

            // Schedule 5 to 6 evenly spaced gift drops across the viewport
            const giftCount = width < 640 ? 4 : 6;
            santa.dropTargets = [];
            santa.droppedFlags = [];
            for (let i = 0; i < giftCount; i++) {
                const baseFrac = 0.14 + (i / (giftCount - 1)) * 0.72;
                const jitter = (Math.random() - 0.5) * 0.05;
                santa.dropTargets.push(Math.max(0.10, Math.min(0.90, baseFrac + jitter)));
                santa.droppedFlags.push(false);
            }

            // Schedule next flight exactly 25 seconds later
            nextSantaAt = nowMs + SANTA_INTERVAL_MS;
        }

        function getSantaScale() {
            if (width < 480) return 0.54;
            if (width < 768) return 0.70;
            if (width < 1100) return 0.86;
            return 0.96;
        }

        function getSantaPosition(progress, dir, scale) {
            const margin = 360 * scale;
            const startX = dir === 1 ? -margin : width + margin;
            const endX = dir === 1 ? width + margin : -margin;
            const x = startX + (endX - startX) * progress;

            // Graceful swooping arc across the site
            const archDip = Math.sin(progress * Math.PI) * 26;
            const wave = Math.sin(progress * santa.waveFreq + santa.wavePhase) * santa.waveAmp;
            const y = santa.baseY + archDip + wave;
            return { x, y };
        }

        function updateAndDrawSanta(dt, nowSec, nowMs) {
            if (!santa.active && nowMs >= nextSantaAt) {
                launchSantaFlight(nowMs);
            }
            if (!santa.active) return;

            santa.progress += dt / santa.duration;
            if (santa.progress >= 1) {
                santa.active = false;
                return;
            }

            const scale = getSantaScale();
            const pos = getSantaPosition(santa.progress, santa.dir, scale);
            const ahead = getSantaPosition(Math.min(1, santa.progress + 0.008), santa.dir, scale);

            // Pitch angle along the swooping curve (in local right-facing coordinates)
            const localDx = (ahead.x - pos.x) * santa.dir;
            const localDy = ahead.y - pos.y;
            const pitch = Math.max(-0.26, Math.min(0.26, Math.atan2(localDy, Math.max(1, localDx)) * 0.85));

            // Helper: transform a local sleigh coordinate (facing right) to world canvas coordinate
            function localToWorld(lx, ly) {
                const cos = Math.cos(pitch);
                const sin = Math.sin(pitch);
                const rx = lx * cos - ly * sin;
                const ry = lx * sin + ly * cos;
                return {
                    x: pos.x + rx * scale * santa.dir,
                    y: pos.y + ry * scale
                };
            }

            // Emit fine cascading golden powder continuously behind the sleigh runners & tail
            santa.dustAccum += dt;
            const dustRate = width < 640 ? 0.009 : 0.0055;
            while (santa.dustAccum >= dustRate) {
                santa.dustAccum -= dustRate;
                const runnerRear = localToWorld(-148, 21);
                const sleighRear = localToWorld(-140, 3);
                const trailVx = -santa.dir * (48 + Math.random() * 52);

                spawnStardust(runnerRear.x, runnerRear.y, trailVx, 16 + Math.random() * 26, false);
                spawnStardust(sleighRear.x, sleighRear.y, trailVx * 0.85, 10 + Math.random() * 22, false);
                if (Math.random() < 0.6) {
                    spawnStardust(runnerRear.x, runnerRear.y - 6, trailVx * 0.7, 22 + Math.random() * 24, false);
                }
            }

            // Check gift drop checkpoints as sleigh crosses viewport
            const sackWorld = localToWorld(-102, -16);
            const screenFrac = santa.dir === 1 ? sackWorld.x / width : 1 - sackWorld.x / width;
            for (let i = 0; i < santa.dropTargets.length; i++) {
                if (!santa.droppedFlags[i] && screenFrac >= santa.dropTargets[i]) {
                    santa.droppedFlags[i] = true;
                    spawnGift(sackWorld.x, sackWorld.y, santa.dir);
                }
            }

            // Draw the complete Santa sleigh + 3 articulated galloping reindeer team
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.scale(santa.dir * scale, scale);
            ctx.rotate(pitch);

            // Whisper-soft magical golden aura under the sleigh team
            const aura = ctx.createRadialGradient(-25, 8, 12, 10, 8, 175);
            aura.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
            aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.04)');
            aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.ellipse(10, 10, 175, 48, 0, 0, Math.PI * 2);
            ctx.fill();

            // Reindeer formation coordinates (local right-facing space)
            // Back reindeer, Middle reindeer, Lead reindeer (Rudolph)
            const deerList = [
                { x: 26, y: 6, phaseOffset: 0.0, isRudolph: false, scale: 0.94 },
                { x: 100, y: 2, phaseOffset: 1.35, isRudolph: false, scale: 0.97 },
                { x: 176, y: -3, phaseOffset: 2.70, isRudolph: true, scale: 1.0 }
            ];

            const gallopSpeed = 12.2;
            const deerHarnessPoints = [];

            // Precompute bobbed harness attachment points for reins
            for (let i = 0; i < deerList.length; i++) {
                const d = deerList[i];
                const phase = nowSec * gallopSpeed - d.phaseOffset;
                const bobY = Math.sin(phase) * 4.2;
                deerHarnessPoints.push({
                    collarX: d.x + 17 * d.scale,
                    collarY: d.y + bobY - 12 * d.scale,
                    backX: d.x - 4 * d.scale,
                    backY: d.y + bobY - 7 * d.scale
                });
            }

            // 1. Draw far/back rein line behind reindeer
            drawReins(ctx, deerHarnessPoints, nowSec, true);

            // 2. Draw all 3 articulated reindeer (galloping with 2-segment moving legs!)
            for (let i = 0; i < deerList.length; i++) {
                const d = deerList[i];
                const phase = nowSec * gallopSpeed - d.phaseOffset;
                drawArticulatedReindeer(ctx, d.x, d.y, d.scale, phase, d.isRudolph, nowSec);
            }

            // 3. Draw Ornate Sleigh + Gift Sack + Waving Santa Claus
            drawSantaAndSleigh(ctx, -90, 8, nowSec);

            // 4. Draw foreground golden-leather reins with subtle jingle bells
            drawReins(ctx, deerHarnessPoints, nowSec, false);

            ctx.restore();
        }

        function drawReins(c, harnessPoints, nowSec, isBackLine) {
            const handX = -56;
            const handY = -12 + Math.sin(nowSec * 6) * 1.2;

            c.save();
            c.strokeStyle = isBackLine ? 'rgba(146, 64, 14, 0.55)' : '#B45309';
            c.lineWidth = isBackLine ? 1.3 : 1.9;
            c.lineCap = 'round';

            // Main rein from Santa's hand through each reindeer's collar
            c.beginPath();
            c.moveTo(handX, handY + (isBackLine ? -2 : 0));

            let prevX = handX;
            let prevY = handY + (isBackLine ? -2 : 0);

            for (let i = 0; i < harnessPoints.length; i++) {
                const pt = harnessPoints[i];
                const tx = pt.collarX;
                const ty = pt.collarY + (isBackLine ? -2.5 : 1);
                const midX = (prevX + tx) * 0.5;
                const sag = 8 + Math.sin(nowSec * 8 + i) * 2.2;
                c.quadraticCurveTo(midX, Math.max(prevY, ty) + sag, tx, ty);
                prevX = tx;
                prevY = ty;
            }
            c.stroke();

            // Golden highlight shimmer along front rein + decorative golden trace bar
            if (!isBackLine) {
                c.strokeStyle = 'rgba(253, 224, 71, 0.7)';
                c.lineWidth = 0.85;
                c.stroke();

                // Lower harness trace from sleigh front curl to back reindeer
                c.strokeStyle = '#92400E';
                c.lineWidth = 1.6;
                c.beginPath();
                c.moveTo(-40, 12);
                c.quadraticCurveTo(-8, 17, harnessPoints[0].backX - 10, harnessPoints[0].backY + 8);
                c.stroke();

                // Little golden bells along the reins
                c.fillStyle = '#FACC15';
                c.strokeStyle = '#92400E';
                c.lineWidth = 0.6;
                for (let i = 0; i < harnessPoints.length; i++) {
                    const bx = i === 0 ? -15 : (harnessPoints[i - 1].collarX + harnessPoints[i].collarX) * 0.5;
                    const by = i === 0 ? -2 : (harnessPoints[i - 1].collarY + harnessPoints[i].collarY) * 0.5 + 6;
                    c.beginPath();
                    c.arc(bx, by, 2.4, 0, Math.PI * 2);
                    c.fill();
                    c.stroke();
                }
            }
            c.restore();
        }

        /**
         * Draws a graceful articulated reindeer with 4 two-segment galloping legs,
         * swaying body pitch, branching antlers, crimson/gold harness & Rudolph's glowing nose.
         */
        function drawArticulatedReindeer(c, x, y, sc, phase, isRudolph, nowSec) {
            const bobY = Math.sin(phase) * 4.2;
            const bodyPitch = Math.cos(phase) * 0.11; // natural gallop rocking!

            c.save();
            c.translate(x, y + bobY);
            c.scale(sc, sc);
            c.rotate(bodyPitch);

            // Subtle drop shadow for high contrast on alabaster background
            c.shadowColor = 'rgba(15, 23, 42, 0.18)';
            c.shadowBlur = 7;
            c.shadowOffsetY = 3;

            // --- GALLOP KINEMATICS FOR ALL 4 LEGS ---
            // Hind legs drive backward/forward together with slight lead-lag
            // Front legs reach forward/tuck in anti-phase to hind legs (true rotary gallop!)
            const hindFarPhase = phase + 0.45;
            const hindNearPhase = phase;
            const frontFarPhase = phase + Math.PI + 0.42;
            const frontNearPhase = phase + Math.PI;

            // 1. FAR LEGS (behind body, darker warm chestnut for 3D depth)
            drawReindeerLeg(c, -16, 4, hindFarPhase, true, '#6B3A1E', '#4A2511');
            drawReindeerLeg(c, 13, 3, frontFarPhase, false, '#6B3A1E', '#4A2511');

            // 2. FLUFFY LITTLE TAIL (bobs opposite to body)
            const tailWag = Math.sin(phase * 1.0 + 1.2) * 0.28;
            c.save();
            c.translate(-23, -5);
            c.rotate(tailWag);
            c.fillStyle = '#8B4F28';
            c.beginPath();
            c.ellipse(-4, -2, 6, 3.3, -0.4, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FEF3C7';
            c.beginPath();
            c.ellipse(-7, -3.2, 3.2, 2.2, -0.4, 0, Math.PI * 2);
            c.fill();
            c.restore();

            // 3. REINDEER TORSO (sculpted deer body with warm chestnut gradient)
            const bodyGrad = c.createLinearGradient(0, -14, 0, 12);
            bodyGrad.addColorStop(0, '#B06A38');
            bodyGrad.addColorStop(0.65, '#8F5027');
            bodyGrad.addColorStop(1, '#753E1D');
            c.fillStyle = bodyGrad;
            c.beginPath();
            c.moveTo(-22, -4);
            c.bezierCurveTo(-18, -14, 8, -14, 18, -9); // back & shoulders
            c.bezierCurveTo(24, -5, 24, 5, 16, 8);     // muscular chest
            c.bezierCurveTo(6, 11, -10, 8, -18, 9);    // slender belly & flank
            c.bezierCurveTo(-25, 8, -26, 0, -22, -4);  // hindquarters
            c.closePath();
            c.fill();

            // Soft cream underbelly highlight
            c.shadowBlur = 0;
            c.shadowOffsetY = 0;
            c.fillStyle = 'rgba(254, 243, 199, 0.45)';
            c.beginPath();
            c.ellipse(-1, 6.5, 12, 2.6, 0.05, 0, Math.PI * 2);
            c.fill();

            // Festive crimson & gold saddle blanket
            c.fillStyle = '#DC2626';
            c.beginPath();
            c.moveTo(-11, -11);
            c.quadraticCurveTo(0, -12, 8, -10.5);
            c.lineTo(6, 0);
            c.quadraticCurveTo(-2, 3.5, -10, 0);
            c.closePath();
            c.fill();
            c.strokeStyle = '#FACC15';
            c.lineWidth = 1.4;
            c.stroke();

            // 4. ARCHED NECK & SCULPTED HEAD (with subtle gallop nod)
            const headNod = Math.sin(phase - 0.6) * 0.09;
            c.save();
            c.translate(15, -7);
            c.rotate(headNod);

            // Neck
            const neckGrad = c.createLinearGradient(-4, 4, 10, -18);
            neckGrad.addColorStop(0, '#96562B');
            neckGrad.addColorStop(1, '#B36C3B');
            c.fillStyle = neckGrad;
            c.beginPath();
            c.moveTo(-5, 6);
            c.quadraticCurveTo(2, -6, 6, -18);
            c.lineTo(14, -15);
            c.quadraticCurveTo(10, -2, 6, 9);
            c.closePath();
            c.fill();

            // Festive crimson collar + golden jingle bell
            c.strokeStyle = '#DC2626';
            c.lineWidth = 3.2;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(-2, -1);
            c.quadraticCurveTo(6, 1, 11, -3);
            c.stroke();

            c.fillStyle = '#FACC15';
            c.strokeStyle = '#92400E';
            c.lineWidth = 0.7;
            c.beginPath();
            c.arc(9.5, 0.5, 2.7, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            // Flowing little red scarf ribbon behind collar
            const ribbonWave = Math.sin(nowSec * 14 + phase) * 3;
            c.strokeStyle = '#EF4444';
            c.lineWidth = 2.2;
            c.beginPath();
            c.moveTo(0, -2);
            c.quadraticCurveTo(-7, -3 + ribbonWave * 0.5, -13, -1 + ribbonWave);
            c.stroke();

            // Branching Antlers (drawn behind ear & head top)
            drawAntlers(c, 9, -20);

            // Pointed Deer Ear
            c.fillStyle = '#8F5027';
            c.beginPath();
            c.ellipse(5.5, -20.5, 4.8, 2.1, -0.65, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FDE68A';
            c.beginPath();
            c.ellipse(5.5, -20.5, 2.6, 1.0, -0.65, 0, Math.PI * 2);
            c.fill();

            // Sculpted Deer Head & Muzzle
            c.fillStyle = '#A86232';
            c.beginPath();
            c.moveTo(6, -21);
            c.quadraticCurveTo(14, -22, 23, -15.5); // bridge of snout
            c.quadraticCurveTo(25.5, -13.5, 22.5, -11); // muzzle tip
            c.quadraticCurveTo(15, -10.5, 9, -12.5); // jaw
            c.quadraticCurveTo(5, -15, 6, -21);
            c.closePath();
            c.fill();

            // Expressive eye with sparkle
            c.fillStyle = '#18181B';
            c.beginPath();
            c.arc(13.2, -16.8, 1.65, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.arc(13.8, -17.3, 0.55, 0, Math.PI * 2);
            c.fill();

            // Nose (Glowing Ruby Red for Lead Rudolph, dark cute nose for others)
            if (isRudolph) {
                const pulse = 0.85 + 0.15 * Math.sin(nowSec * 9);
                const glow = c.createRadialGradient(23.5, -13.8, 0.5, 23.5, -13.8, 13 * pulse);
                glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
                glow.addColorStop(0.22, 'rgba(239, 68, 68, 0.92)');
                glow.addColorStop(0.55, 'rgba(239, 68, 68, 0.35)');
                glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
                c.fillStyle = glow;
                c.beginPath();
                c.arc(23.5, -13.8, 13 * pulse, 0, Math.PI * 2);
                c.fill();

                c.fillStyle = '#EF4444';
                c.beginPath();
                c.arc(23.5, -13.8, 2.9, 0, Math.PI * 2);
                c.fill();
                c.fillStyle = '#FECACA';
                c.beginPath();
                c.arc(22.8, -14.5, 1.0, 0, Math.PI * 2);
                c.fill();
            } else {
                c.fillStyle = '#271710';
                c.beginPath();
                c.arc(23.2, -13.8, 1.8, 0, Math.PI * 2);
                c.fill();
            }

            c.restore();

            // 5. NEAR LEGS (in front of body, bright warm brown for crisp layered look)
            drawReindeerLeg(c, -14, 5, hindNearPhase, true, '#A35E30', '#2B1810');
            drawReindeerLeg(c, 15, 4, frontNearPhase, false, '#A86232', '#2B1810');

            c.restore();
        }

        /**
         * Two-segment articulated leg (upper bone + hinged knee/hock + lower shin + hoof)
         * Gives authentic galloping motion to every reindeer leg!
         */
        function drawReindeerLeg(c, hipX, hipY, legPhase, isHind, legColor, hoofColor) {
            const upperLen = isHind ? 14.5 : 13.5;
            const lowerLen = isHind ? 14.0 : 13.5;

            // Upper leg swing angle (measured from straight down = PI/2)
            // Positive = swept forward, Negative = pushed backward
            const swing = Math.sin(legPhase);
            const upperSwing = isHind ? swing * 0.72 - 0.16 : swing * 0.76 + 0.12;

            // Knee / hock joint bend (lags behind upper swing for realistic whip & tuck!)
            const bendWave = Math.sin(legPhase - 1.05);
            let kneeBend;
            if (isHind) {
                // Hind hock bends backward/forward gracefully on push vs recovery
                kneeBend = -0.35 + bendWave * 0.62;
            } else {
                // Front knee tucks cleanly underneath when reaching forward
                kneeBend = -Math.max(0, Math.sin(legPhase - 0.45)) * 1.12 - 0.08;
            }

            const upperAngle = Math.PI / 2 - upperSwing;
            const kneeX = hipX + Math.cos(upperAngle) * upperLen;
            const kneeY = hipY + Math.sin(upperAngle) * upperLen;

            const lowerAngle = upperAngle - kneeBend;
            const hoofX = kneeX + Math.cos(lowerAngle) * lowerLen;
            const hoofY = kneeY + Math.sin(lowerAngle) * lowerLen;

            c.save();
            c.lineCap = 'round';
            c.lineJoin = 'round';

            // Muscular upper thigh / forearm
            c.strokeStyle = legColor;
            c.lineWidth = isHind ? 5.2 : 4.4;
            c.beginPath();
            c.moveTo(hipX, hipY);
            c.lineTo(kneeX, kneeY);
            c.stroke();

            // Slender lower cannon bone / shin
            c.lineWidth = 3.1;
            c.beginPath();
            c.moveTo(kneeX, kneeY);
            c.lineTo(hoofX, hoofY);
            c.stroke();

            // Dark crisp hoof angled with lower leg
            c.fillStyle = hoofColor;
            c.beginPath();
            c.arc(hoofX, hoofY, 2.3, 0, Math.PI * 2);
            c.fill();

            c.restore();
        }

        function drawAntlers(c, ax, ay) {
            c.save();
            c.translate(ax, ay);
            c.strokeStyle = '#5C3A21';
            c.lineWidth = 1.9;
            c.lineCap = 'round';

            // Main back-swept antler beam
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(-4, -10, -12, -16);
            // Tines
            c.moveTo(-4, -7);
            c.lineTo(2, -14);
            c.moveTo(-7, -11);
            c.lineTo(-4, -19);
            c.moveTo(-10, -14);
            c.lineTo(-15, -19);

            // Second parallel antler (slightly offset for depth)
            c.moveTo(2, 0);
            c.quadraticCurveTo(0, -11, -6, -17);
            c.moveTo(0, -8);
            c.lineTo(6, -13);
            c.stroke();
            c.restore();
        }

        /**
         * Draws the ornate crimson & gold sleigh, overflowing gift sack, glowing front lantern,
         * and jolly waving Santa Claus with fluttering hat pom-pom!
         */
        function drawSantaAndSleigh(c, sx, sy, nowSec) {
            const gentleBob = Math.sin(nowSec * 5.2) * 2.2;

            c.save();
            c.translate(sx, sy + gentleBob);

            // Soft elevation shadow
            c.shadowColor = 'rgba(15, 23, 42, 0.22)';
            c.shadowBlur = 10;
            c.shadowOffsetY = 4;

            // --- 1. OVERFLOWING GIFT SACK IN REAR OF SLEIGH ---
            c.save();
            c.translate(-26, -18);

            // Peeking colorful mini gifts & candy cane
            // Mini green gift
            c.fillStyle = '#10B981';
            c.fillRect(-15, -24, 13, 12);
            c.fillStyle = '#FACC15';
            c.fillRect(-10, -24, 3, 12);

            // Mini indigo gift tilted
            c.save();
            c.translate(2, -23);
            c.rotate(0.24);
            c.fillStyle = '#6366F1';
            c.fillRect(-6, -6, 12, 12);
            c.fillStyle = '#FDE047';
            c.fillRect(-1.5, -6, 3, 12);
            c.restore();

            // Cute candy cane peeking out
            c.strokeStyle = '#FFFFFF';
            c.lineWidth = 3.2;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(-18, -14);
            c.lineTo(-22, -28);
            c.arc(-18.5, -28, 3.5, Math.PI, 0, false);
            c.stroke();
            c.strokeStyle = '#DC2626';
            c.lineWidth = 1.4;
            c.setLineDash([3, 3]);
            c.stroke();
            c.setLineDash([]);

            // Plush velvet/burlap gift bag
            const sackGrad = c.createRadialGradient(-4, -6, 2, -2, -2, 24);
            sackGrad.addColorStop(0, '#D97706');
            sackGrad.addColorStop(0.65, '#B45309');
            sackGrad.addColorStop(1, '#78350F');
            c.fillStyle = sackGrad;
            c.beginPath();
            c.moveTo(-20, 8);
            c.bezierCurveTo(-28, -8, -22, -20, -6, -18);
            c.bezierCurveTo(10, -19, 14, -6, 12, 8);
            c.closePath();
            c.fill();

            // Golden rope tie around sack
            c.strokeStyle = '#FDE047';
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(-18, -13);
            c.quadraticCurveTo(-5, -10, 8, -14);
            c.stroke();
            c.restore();

            // --- 2. JOLLY SANTA CLAUS ---
            c.save();
            c.translate(8, -20);

            // Santa's red coat torso
            const coatGrad = c.createLinearGradient(-12, -10, 14, 14);
            coatGrad.addColorStop(0, '#EF4444');
            coatGrad.addColorStop(0.65, '#DC2626');
            coatGrad.addColorStop(1, '#991B1B');
            c.fillStyle = coatGrad;
            c.beginPath();
            c.ellipse(0, 6, 15, 16, -0.08, 0, Math.PI * 2);
            c.fill();

            // Black belt + gold buckle
            c.fillStyle = '#18181B';
            c.fillRect(-13, 8, 26, 4.5);
            c.strokeStyle = '#FACC15';
            c.lineWidth = 1.7;
            c.strokeRect(3, 7.6, 5.5, 5.2);

            // White fur trim down front of coat
            c.fillStyle = '#FFFFFF';
            c.fillRect(5, -5, 4, 13);

            // Back arm (holding reins)
            c.strokeStyle = '#B91C1C';
            c.lineWidth = 6.5;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(8, -1);
            c.quadraticCurveTo(18, 2, 25, 0);
            c.stroke();
            // White cuff + dark mitten
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.arc(22, 0.5, 3.6, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#1E293B';
            c.beginPath();
            c.arc(26, 0, 3.8, 0, Math.PI * 2);
            c.fill();

            // Waving arm! (cheerfully waving to visitors)
            const waveAng = Math.sin(nowSec * 9.5) * 0.38;
            c.save();
            c.translate(-6, -2);
            c.rotate(-0.95 + waveAng);
            c.strokeStyle = '#DC2626';
            c.lineWidth = 6.2;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -16);
            c.stroke();
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.arc(0, -14.5, 3.6, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#1E293B';
            c.beginPath();
            c.arc(0, -18.5, 3.8, 0, Math.PI * 2);
            c.fill();
            c.restore();

            // Santa's Head
            c.fillStyle = '#FED7AA';
            c.beginPath();
            c.arc(3, -14, 9.2, 0, Math.PI * 2);
            c.fill();

            // Rosy cheek
            c.fillStyle = 'rgba(248, 113, 113, 0.58)';
            c.beginPath();
            c.arc(7.5, -12.5, 2.3, 0, Math.PI * 2);
            c.fill();

            // Cheerful squinting eye
            c.strokeStyle = '#18181B';
            c.lineWidth = 1.5;
            c.beginPath();
            c.arc(6.5, -15.5, 1.9, Math.PI * 1.1, Math.PI * 1.9);
            c.stroke();

            // Cute rosy nose
            c.fillStyle = '#FB7185';
            c.beginPath();
            c.arc(11.3, -13.5, 2.1, 0, Math.PI * 2);
            c.fill();

            // Lush Fluffy White Beard & Mustache
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.moveTo(-2, -13);
            c.bezierCurveTo(-4, -3, 6, 4, 13, -3);
            c.bezierCurveTo(16, -7, 13, -12, 9, -11);
            c.closePath();
            c.fill();
            // Mustache puff
            c.beginPath();
            c.ellipse(9.5, -10.5, 4.6, 2.2, 0.15, 0, Math.PI * 2);
            c.fill();

            // Santa Hat with Fluttering Tail & Pom-Pom!
            const hatFlutter = Math.sin(nowSec * 12) * 3.8;
            c.fillStyle = '#DC2626';
            c.beginPath();
            c.moveTo(-5, -19);
            c.bezierCurveTo(-1, -31, 10, -29, 10, -19);
            c.closePath();
            c.fill();

            // Trailing hat tip waving in the wind
            c.beginPath();
            c.moveTo(-4, -22);
            c.quadraticCurveTo(-14, -28 + hatFlutter * 0.5, -21, -20 + hatFlutter);
            c.quadraticCurveTo(-12, -18 + hatFlutter * 0.4, -3, -19);
            c.closePath();
            c.fill();

            // White fur hat brim
            c.fillStyle = '#FFFFFF';
            roundRectPath(c, -6.5, -22, 18.5, 4.8, 2.4);
            c.fill();

            // Fluffy white pom-pom
            c.beginPath();
            c.arc(-21.5, -19.5 + hatFlutter, 3.6, 0, Math.PI * 2);
            c.fill();

            c.restore();

            // --- 3. ORNATE CRIMSON & GOLD SLEIGH BODY ---
            // Gold Runners underneath first
            c.strokeStyle = '#D97706';
            c.lineWidth = 3.8;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(-54, 18);
            c.lineTo(38, 18);
            // Sweeping Victorian front curl
            c.bezierCurveTo(56, 18, 63, 4, 53, -3);
            c.bezierCurveTo(46, -8, 39, -1, 45, 4);
            c.stroke();

            // Bright gold sheen along runner
            c.strokeStyle = '#FDE047';
            c.lineWidth = 1.4;
            c.stroke();

            // Rear decorative gold curl on runner
            c.strokeStyle = '#D97706';
            c.lineWidth = 3.2;
            c.beginPath();
            c.moveTo(-54, 18);
            c.quadraticCurveTo(-63, 17, -61, 10);
            c.stroke();

            // Vertical gold runner struts
            c.lineWidth = 2.6;
            c.beginPath();
            c.moveTo(-36, 18);
            c.lineTo(-32, 6);
            c.moveTo(-4, 18);
            c.lineTo(-4, 7);
            c.moveTo(26, 18);
            c.lineTo(24, 5);
            c.stroke();

            // Sleigh Hull (Rich Velvet Crimson)
            const hullGrad = c.createLinearGradient(0, -24, 0, 12);
            hullGrad.addColorStop(0, '#EF4444');
            hullGrad.addColorStop(0.55, '#DC2626');
            hullGrad.addColorStop(1, '#991B1B');
            c.fillStyle = hullGrad;
            c.beginPath();
            c.moveTo(-54, -22); // high rear backrest
            c.bezierCurveTo(-48, -28, -32, -24, -22, -14);
            c.bezierCurveTo(-8, -8, 14, -8, 28, -16); // curved cabin rim
            c.bezierCurveTo(38, -22, 48, -16, 44, -6); // swan-neck front prow
            c.bezierCurveTo(40, 4, 28, 9, 10, 9);      // sleek belly
            c.lineTo(-34, 9);
            c.bezierCurveTo(-50, 9, -58, -6, -54, -22);
            c.closePath();
            c.fill();

            // Gilded Antique Gold Trim along sleigh rim
            c.shadowBlur = 0;
            c.shadowOffsetY = 0;
            c.strokeStyle = '#FACC15';
            c.lineWidth = 2.6;
            c.stroke();

            // Decorative gold scrollwork flourish on sleigh side panel
            c.strokeStyle = '#FDE047';
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(-40, -4);
            c.bezierCurveTo(-26, -12, -14, 4, 2, -2);
            c.bezierCurveTo(14, -7, 24, 2, 32, -6);
            c.stroke();

            // Small golden star emblem on sleigh side
            c.save();
            c.translate(-8, -1);
            drawFourPointStar(c, 5.2, '#B45309', '#FACC15', '#FFFBEB');
            c.restore();

            // Warm Glowing Brass Sleigh Lantern on front prow
            const lx = 47;
            const ly = -12;
            const lanternPulse = 0.88 + 0.12 * Math.sin(nowSec * 10);
            const lanternGlow = c.createRadialGradient(lx, ly, 1, lx, ly, 18 * lanternPulse);
            lanternGlow.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
            lanternGlow.addColorStop(0.35, 'rgba(253, 224, 71, 0.72)');
            lanternGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.22)');
            lanternGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
            c.fillStyle = lanternGlow;
            c.beginPath();
            c.arc(lx, ly, 18 * lanternPulse, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#FEF08A';
            c.strokeStyle = '#92400E';
            c.lineWidth = 1.1;
            roundRectPath(c, lx - 3, ly - 4, 6, 7.5, 1.5);
            c.fill();
            c.stroke();

            c.restore();
        }

        // =====================================================================
        // 5. TOP FAIRY LIGHTS GARLAND & FLOATING TOGGLE CONTROL
        // =====================================================================
        function createFairyLights() {
            const container = document.createElement('div');
            container.id = 'christmas-lights';
            container.setAttribute('aria-hidden', 'true');
            document.body.appendChild(container);
            return container;
        }

        function rebuildFairyLights(container, viewWidth) {
            container.innerHTML = '';

            // Subtle dark pine wire draped smoothly across top edge
            const spacing = viewWidth < 640 ? 58 : 74;
            const bulbCount = Math.max(6, Math.ceil(viewWidth / spacing) + 1);
            const step = viewWidth / (bulbCount - 1);

            let pathD = `M 0 3`;
            for (let i = 0; i < bulbCount - 1; i++) {
                const x1 = i * step;
                const x2 = (i + 1) * step;
                const cx = (x1 + x2) * 0.5;
                pathD += ` Q ${cx.toFixed(1)} 13, ${x2.toFixed(1)} 3`;
            }

            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('class', 'christmas-wire-svg');
            svg.setAttribute('viewBox', `0 0 ${viewWidth} 30`);
            svg.setAttribute('preserveAspectRatio', 'none');

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', pathD);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', 'rgba(51, 65, 85, 0.42)');
            path.setAttribute('stroke-width', '1.3');
            svg.appendChild(path);
            container.appendChild(svg);

            const colors = ['bulb-gold', 'bulb-red', 'bulb-green', 'bulb-ice'];
            for (let i = 0; i < bulbCount - 1; i++) {
                const x = (i + 0.5) * step;
                const wrap = document.createElement('div');
                wrap.className = 'christmas-bulb-wrap';
                wrap.style.left = `${x - 4.5}px`;
                wrap.style.top = '6px';
                wrap.style.animationDelay = `${(i * 0.35) % 3}s`;

                const socket = document.createElement('span');
                socket.className = 'christmas-bulb-socket';

                const bulb = document.createElement('span');
                bulb.className = `christmas-bulb ${colors[i % colors.length]}`;
                bulb.style.setProperty('--twinkle-dur', `${2.1 + (i % 4) * 0.45}s`);
                bulb.style.setProperty('--twinkle-delay', `${(i * 0.42) % 2.4}s`);

                wrap.appendChild(socket);
                wrap.appendChild(bulb);
                container.appendChild(wrap);
            }
        }

        function createToggleButton(isActive) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'christmasToggleBtn';
            btn.className = 'christmas-toggle-btn cursor-hover-trigger' + (isActive ? ' is-active' : '');
            btn.setAttribute('aria-label', 'Toggle Christmas Vibe');
            btn.setAttribute('title', isActive ? 'Christmas Vibe: ON (Click to toggle)' : 'Christmas Vibe: OFF (Click to enable)');
            btn.setAttribute('data-cursor', 'XMAS');
            btn.innerHTML = '<i class="fa-regular fa-snowflake"></i>';

            btn.addEventListener('click', () => {
                enabled = !enabled;
                localStorage.setItem(STORAGE_KEY, String(enabled));
                document.body.classList.toggle('christmas-off', !enabled);
                btn.classList.toggle('is-active', enabled);
                btn.setAttribute(
                    'title',
                    enabled ? 'Christmas Vibe: ON (Click to toggle)' : 'Christmas Vibe: OFF (Click to enable)'
                );

                if (enabled) {
                    lastFrameTime = performance.now();
                    if (!santa.active) {
                        nextSantaAt = performance.now() + 1800;
                    }
                    if (santaLottieAnim) santaLottieAnim.play();
                    requestAnimationFrame(loop);
                } else {
                    if (santaLottieAnim) santaLottieAnim.pause();
                    ctx.clearRect(0, 0, width, height);
                }
            });

            return btn;
        }

        // =====================================================================
        // 6. MAIN 60FPS ANIMATION LOOP
        // =====================================================================
        let lastFrameTime = performance.now();
        let rafId = null;

        function loop(nowMs) {
            if (!enabled) {
                rafId = null;
                return;
            }

            const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
            lastFrameTime = nowMs;
            const nowSec = nowMs / 1000;

            ctx.clearRect(0, 0, width, height);

            // Render layers in order: snow -> golden stardust -> falling gifts -> Santa & Reindeer
            updateAndDrawSnow(dt, nowSec);
            updateAndDrawStardust(dt, nowSec);
            updateAndDrawGifts(dt, nowSec);
            updateAndDrawSanta(dt, nowSec, nowMs);

            rafId = requestAnimationFrame(loop);
        }

        // Prevent queued flights/jumps when returning from another browser tab
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                lastFrameTime = performance.now();
                if (!santa.active && performance.now() > nextSantaAt) {
                    nextSantaAt = performance.now() + 3000;
                }
            }
        });

        window.addEventListener('resize', resizeCanvas, { passive: true });

        // Initialize sizes & start
        resizeCanvas();
        if (enabled) {
            rafId = requestAnimationFrame(loop);
        }

        // Helpful API for testing or summoning Santa manually
        window.ChristmasVibe = {
            triggerSanta: () => {
                if (!enabled) toggleBtn.click();
                if (!santa.active) launchSantaFlight(performance.now());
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
