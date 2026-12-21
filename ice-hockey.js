/**
 * ICE RINK & PIXEL-ART MINI HOCKEY OVERLAY
 * Mounted onto the Philosophy statement card (.statement-wrapper).
 *
 * Phases:
 *   IDLE     -> Clean card (waits until visible in viewport, then auto-starts once)
 *   FREEZING -> Organic crystalline frost creeps inward from all 4 borders with corner cracks
 *   ENTER    -> Goalies with pixel nets + 2v2 skaters glide in from left & right leaving skate trails
 *   PLAY     -> Lively 2v2 + 2 goalies mini hockey match with puck physics, passes, shots & trails
 *   EXIT     -> Skaters and goalies (with nets) glide smoothly back off both edges
 *   THAWING  -> Frost melts smoothly outward back to the crisp Philosophy card
 */
(function initIceHockeyRink() {
    "use strict";

    if (window.__iceHockeyRinkInitialized) return;
    window.__iceHockeyRinkInitialized = true;

    const PHASE = {
        IDLE: "IDLE",
        FREEZING: "FREEZING",
        ENTER: "ENTER",
        PLAY: "PLAY",
        EXIT: "EXIT",
        THAWING: "THAWING"
    };

    const DURATIONS = {
        AUTO_DELAY: 1.8,
        FREEZING: 4.4,
        ENTER: 2.8,
        PLAY: 20.0,
        EXIT: 2.8,
        THAWING: 2.4
    };

    // Crisp 10x12 pixel-art skater sprites (2 stride frames + stick-raised celebrate frame)
    // Palette codes:
    //   H = helmet, S = skin, J = jersey primary, T = jersey trim/stripe,
    //   P = pants, B = skates/blades, K = stick, G = gloves
    const SKATER_FRAMES = [
        [
            "....HHH...",
            "...HHHHH..",
            "...SSSS...",
            "..JJJJJJ..",
            ".GJJTTJJG.",
            "..JJJJJJ..",
            "...PPPP...",
            "..PP..PP..",
            "..B....B..",
            ".BB....BB."
        ],
        [
            "....HHH...",
            "...HHHHH..",
            "...SSSS...",
            "..JJJJJJ..",
            ".GJJTTJJG.",
            "..JJJJJJ..",
            "...PPPP...",
            "...PP.PP..",
            "..B...B...",
            ".BB...BB.."
        ],
        [
            ".G..HHH..G",
            "..JHHHHHJ.",
            "...SSSS...",
            "..JJTTJJ..",
            "..JJJJJJ..",
            "...PPPP...",
            "..PP..PP..",
            "..B....B..",
            ".BB....BB.",
            ".........."
        ]
    ];

    const GOALIE_FRAME = [
        "...HHHH...",
        "..HHHHHH..",
        "...SSSS...",
        ".GJJJJJJG.",
        "GGJJTTJJGG",
        ".GJJJJJJG.",
        "..PPPPPP..",
        ".PPP..PPP.",
        ".PPP..PPP.",
        ".BBB..BBB."
    ];

    const TEAM_PALETTES = {
        red: {
            H: "#334155",
            S: "#F5C6A5",
            J: "#F8FAFC",
            T: "#E11D48",
            P: "#1E293B",
            B: "#E2E8F0",
            G: "#BE123C",
            K: "#78350F"
        },
        blue: {
            H: "#0F172A",
            S: "#F1C2A0",
            J: "#0F766E",
            T: "#38BDF8",
            P: "#0F172A",
            B: "#E2E8F0",
            G: "#1E293B",
            K: "#92400E"
        }
    };

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
    }

    function easeInOutQuad(t) {
        const c = clamp(t, 0, 1);
        return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    }

    // Deterministic organic wave noise for jagged frost border
    function frostNoise(angle, seed) {
        return (
            Math.sin(angle * 7 + seed) * 0.38 +
            Math.sin(angle * 13 - seed * 1.7) * 0.28 +
            Math.cos(angle * 23 + seed * 2.3) * 0.2 +
            Math.sin(angle * 37 - seed * 0.9) * 0.14
        );
    }

    function mountOnCard(card) {
        if (!card || card.dataset.iceRinkMounted === "true") return;
        card.dataset.iceRinkMounted = "true";
        card.classList.add("ice-rink-host");

        // Frosted backdrop veil (sits behind canvas to tint/blur underlying statement text)
        const frostVeil = document.createElement("div");
        frostVeil.className = "ice-rink-frost-veil";
        frostVeil.setAttribute("aria-hidden", "true");
        card.appendChild(frostVeil);

        // Main animation canvas
        const canvas = document.createElement("canvas");
        canvas.className = "ice-rink-canvas";
        canvas.setAttribute("aria-hidden", "true");
        card.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        // Offscreen canvas for persistent skate scratch trails
        const trailCanvas = document.createElement("canvas");
        const trailCtx = trailCanvas.getContext("2d");

        // Corner replay / melt trigger button
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ice-rink-trigger-btn";
        btn.setAttribute("aria-label", "Play ice hockey animation");
        btn.innerHTML = '<i class="fa-regular fa-snowflake" aria-hidden="true"></i><span>Ice Rink</span>';
        card.appendChild(btn);

        let width = 0;
        let height = 0;
        let dpr = 1;
        let pxScale = 2;

        let phase = PHASE.IDLE;
        let phaseTime = 0;
        let lastFrameMs = 0;
        let rafId = null;
        let autoPlayed = false;
        let autoTimerId = null;
        let frostSeed = Math.random() * 100;

        // Pre-generated corner ice cracks & shimmer specks
        let cracks = [];
        let specks = [];
        let particles = [];

        // Entities
        let players = [];
        let goals = [];
        let puck = null;
        let scoreFlash = 0;
        let celebrateTimer = 0;
        let lastScoringTeam = null;

        function generateCracksAndSpecks() {
            cracks = [];
            const corners = [
                { x: 0, y: 0, baseAngle: 0.55 },
                { x: width, y: 0, baseAngle: Math.PI - 0.55 },
                { x: 0, y: height, baseAngle: -0.55 },
                { x: width, y: height, baseAngle: Math.PI + 0.55 },
                { x: width * 0.32, y: 0, baseAngle: Math.PI * 0.45 },
                { x: width * 0.68, y: height, baseAngle: -Math.PI * 0.42 }
            ];

            corners.forEach((c, idx) => {
                const branchCount = idx < 4 ? 3 : 2;
                for (let b = 0; b < branchCount; b++) {
                    const pts = [{ x: c.x, y: c.y }];
                    let cx = c.x;
                    let cy = c.y;
                    let ang = c.baseAngle + (b - 1) * 0.34 + (Math.random() - 0.5) * 0.16;
                    const segs = 4 + Math.floor(Math.random() * 3);
                    const segLen = Math.min(width, height) * (0.12 + Math.random() * 0.1);
                    for (let s = 0; s < segs; s++) {
                        ang += (Math.random() - 0.5) * 0.45;
                        cx += Math.cos(ang) * segLen;
                        cy += Math.sin(ang) * segLen;
                        pts.push({ x: cx, y: cy });
                    }
                    cracks.push({
                        pts,
                        threshold: 0.15 + Math.random() * 0.55,
                        alpha: 0.22 + Math.random() * 0.22
                    });
                }
            });

            specks = [];
            const count = Math.min(48, Math.max(20, Math.floor((width * height) / 4800)));
            for (let i = 0; i < count; i++) {
                specks.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 0.8 + Math.random() * 1.4,
                    phase: Math.random() * Math.PI * 2,
                    speed: 1.4 + Math.random() * 2.2
                });
            }
        }

        function resize() {
            const rect = card.getBoundingClientRect();
            const nextW = Math.max(240, Math.round(rect.width));
            const nextH = Math.max(120, Math.round(rect.height));
            if (nextW === width && nextH === height) return;

            const prevW = width;
            const prevH = height;

            width = nextW;
            height = nextH;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            pxScale = width < 440 ? 1.85 : width < 720 ? 2.2 : 2.6;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            trailCanvas.width = Math.round(width * dpr);
            trailCanvas.height = Math.round(height * dpr);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (prevW > 0 && prevH > 0) {
                const sx = width / prevW;
                const sy = height / prevH;
                const marginX = clamp(width * 0.09, 28, 72);
                const midY = height * 0.56;

                goals.forEach((g) => {
                    g.targetX = g.side === "left" ? marginX : width - marginX;
                    g.exitX = g.side === "left" ? -40 : width + 40;
                    g.x = g.side === "left" ? Math.min(g.x * sx, g.targetX) : Math.max(g.x * sx, g.targetX);
                    g.y = midY;
                });

                players.forEach((p) => {
                    p.x *= sx;
                    p.y *= sy;
                    p.prevX = p.x;
                    p.prevY = p.y;
                    p.targetX *= sx;
                    p.targetY *= sy;
                    p.exitX = p.team === "red" ? -40 : width + 40;
                    p.exitY *= sy;
                });

                if (puck) {
                    puck.x *= sx;
                    puck.y *= sy;
                }
            }

            generateCracksAndSpecks();
        }

        function clearTrails() {
            trailCtx.save();
            trailCtx.setTransform(1, 0, 0, 1, 0, 0);
            trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
            trailCtx.restore();
            trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function updateButtonLabel() {
            if (phase === PHASE.IDLE) {
                btn.classList.remove("is-frozen");
                btn.setAttribute("aria-label", "Play ice hockey animation");
                btn.innerHTML = autoPlayed
                    ? '<i class="fa-solid fa-rotate-right" aria-hidden="true"></i><span>Replay Ice</span>'
                    : '<i class="fa-regular fa-snowflake" aria-hidden="true"></i><span>Ice Rink</span>';
            } else if (phase === PHASE.THAWING) {
                btn.classList.add("is-frozen");
                btn.innerHTML = '<i class="fa-regular fa-snowflake" aria-hidden="true"></i><span>Thawing&hellip;</span>';
            } else {
                btn.classList.add("is-frozen");
                btn.setAttribute("aria-label", "Melt ice and stop animation");
                btn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i><span>Melt</span>';
            }
        }

        function setupMatchEntities() {
            clearTrails();
            particles = [];
            scoreFlash = 0;
            celebrateTimer = 0;
            lastScoringTeam = null;

            const marginX = clamp(width * 0.09, 28, 72);
            const midY = height * 0.56;
            const spreadY = clamp(height * 0.2, 22, 46);

            goals = [
                {
                    side: "left",
                    x: -36,
                    targetX: marginX,
                    exitX: -40,
                    y: midY,
                    facing: 1
                },
                {
                    side: "right",
                    x: width + 36,
                    targetX: width - marginX,
                    exitX: width + 40,
                    y: midY,
                    facing: -1
                }
            ];

            const makePlayer = (opts) => ({
                id: opts.id,
                team: opts.team,
                role: opts.role,
                x: opts.startX,
                y: opts.startY,
                prevX: opts.startX,
                prevY: opts.startY,
                targetX: opts.homeX,
                targetY: opts.homeY,
                exitX: opts.startX,
                exitY: opts.startY,
                vx: 0,
                vy: 0,
                facing: opts.team === "red" ? 1 : -1,
                animClock: Math.random() * 4,
                passCooldown: 0
            });

            players = [
                // Red team (left side)
                makePlayer({
                    id: "red-goalie",
                    team: "red",
                    role: "goalie",
                    startX: -24,
                    startY: midY,
                    homeX: marginX + 18,
                    homeY: midY
                }),
                makePlayer({
                    id: "red-1",
                    team: "red",
                    role: "forward",
                    startX: -32,
                    startY: midY - spreadY * 0.7,
                    homeX: width * 0.36,
                    homeY: midY - spreadY * 0.45
                }),
                makePlayer({
                    id: "red-2",
                    team: "red",
                    role: "support",
                    startX: -56,
                    startY: midY + spreadY * 0.8,
                    homeX: width * 0.28,
                    homeY: midY + spreadY * 0.55
                }),
                // Blue team (right side)
                makePlayer({
                    id: "blue-goalie",
                    team: "blue",
                    role: "goalie",
                    startX: width + 24,
                    startY: midY,
                    homeX: width - marginX - 18,
                    homeY: midY
                }),
                makePlayer({
                    id: "blue-1",
                    team: "blue",
                    role: "forward",
                    startX: width + 32,
                    startY: midY - spreadY * 0.65,
                    homeX: width * 0.64,
                    homeY: midY - spreadY * 0.4
                }),
                makePlayer({
                    id: "blue-2",
                    team: "blue",
                    role: "support",
                    startX: width + 56,
                    startY: midY + spreadY * 0.75,
                    homeX: width * 0.72,
                    homeY: midY + spreadY * 0.55
                })
            ];

            puck = {
                x: width * 0.5,
                y: midY,
                vx: (Math.random() > 0.5 ? 1 : -1) * 55,
                vy: (Math.random() - 0.5) * 38,
                ownerId: null,
                holdTimer: 0,
                visible: false
            };
        }

        function addIceSpray(x, y, vx, vy, count) {
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: x + (Math.random() - 0.5) * 4,
                    y: y + (Math.random() - 0.5) * 2,
                    vx: -vx * 0.25 + (Math.random() - 0.5) * 28,
                    vy: -Math.abs(vy) * 0.15 - 8 - Math.random() * 18,
                    life: 0.35 + Math.random() * 0.25,
                    maxLife: 0.6,
                    size: 1.4 + Math.random() * 1.4
                });
            }
        }

        function addGoalSparkles(x, y, team) {
            const color = team === "red" ? "#FB7185" : "#38BDF8";
            for (let i = 0; i < 18; i++) {
                const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.2;
                const spd = 35 + Math.random() * 65;
                particles.push({
                    x,
                    y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 12,
                    life: 0.7 + Math.random() * 0.4,
                    maxLife: 1.1,
                    size: 2.2 + Math.random() * 1.6,
                    color
                });
            }
        }

        function drawSkateTrail(p) {
            const dx = p.x - p.prevX;
            const dy = p.y - p.prevY;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.6 || dist > 60) return;

            const footYOffset = 5 * pxScale;
            trailCtx.save();
            trailCtx.strokeStyle = "rgba(226, 244, 255, 0.28)";
            trailCtx.lineWidth = 1;
            trailCtx.lineCap = "round";

            // Two parallel skate blade scratches
            trailCtx.beginPath();
            trailCtx.moveTo(p.prevX - 2, p.prevY + footYOffset);
            trailCtx.lineTo(p.x - 2, p.y + footYOffset);
            trailCtx.moveTo(p.prevX + 2, p.prevY + footYOffset + 1.2);
            trailCtx.lineTo(p.x + 2, p.y + footYOffset + 1.2);
            trailCtx.stroke();
            trailCtx.restore();
        }

        function updateMatch(dt) {
            const padX = clamp(width * 0.08, 24, 64);
            const minX = padX + 16;
            const maxX = width - padX - 16;
            const minY = clamp(height * 0.24, 34, 62);
            const maxY = height - clamp(height * 0.14, 22, 34);
            const midY = (minY + maxY) * 0.5;

            if (scoreFlash > 0) scoreFlash = Math.max(0, scoreFlash - dt * 1.4);
            if (celebrateTimer > 0) {
                celebrateTimer = Math.max(0, celebrateTimer - dt);
                if (celebrateTimer === 0) {
                    puck.x = width * 0.5;
                    puck.y = midY;
                    puck.vx = (lastScoringTeam === "red" ? 1 : -1) * 42;
                    puck.vy = (Math.random() - 0.5) * 35;
                    puck.ownerId = null;
                }
            }

            // Pick closest skater per team to chase the puck
            const chaserByTeam = {};
            ["red", "blue"].forEach((team) => {
                let best = null;
                let bestD = Infinity;
                players.forEach((p) => {
                    if (p.team !== team || p.role === "goalie") return;
                    const d = Math.hypot(p.x - puck.x, p.y - puck.y);
                    if (d < bestD) {
                        bestD = d;
                        best = p.id;
                    }
                });
                chaserByTeam[team] = best;
            });

            players.forEach((p) => {
                p.prevX = p.x;
                p.prevY = p.y;
                if (p.passCooldown > 0) p.passCooldown = Math.max(0, p.passCooldown - dt);

                if (p.role === "goalie") {
                    const gx = p.team === "red" ? goals[0].targetX + 18 : goals[1].targetX - 18;
                    const desiredY = clamp(
                        lerp(midY, puck.y, 0.55),
                        midY - 22,
                        midY + 22
                    );
                    p.vx = (gx - p.x) * 4;
                    p.vy = (desiredY - p.y) * 4.5;
                    p.x += p.vx * dt;
                    p.y += p.vy * dt;
                    p.facing = p.team === "red" ? 1 : -1;
                    p.animClock += dt * 3;
                    drawSkateTrail(p);
                    return;
                }

                let tx = p.targetX;
                let ty = p.targetY;
                const maxSpeed = width < 480 ? 84 : 118;

                if (celebrateTimer > 0) {
                    // Glide slowly while celebrating
                    tx = p.x + (p.team === lastScoringTeam ? 0 : (p.team === "red" ? -25 : 25));
                    ty = p.y;
                } else if (puck.ownerId === p.id) {
                    // Drive toward opponent's goal!
                    const attackX = p.team === "red" ? maxX - 36 : minX + 36;
                    tx = attackX;
                    ty = midY + Math.sin(phaseTime * 2.4 + (p.id.length % 3)) * clamp(height * 0.18, 16, 36);
                } else if (chaserByTeam[p.team] === p.id) {
                    tx = puck.x;
                    ty = puck.y;
                } else {
                    // Support skater orbits into passing lane
                    const offsetX = p.team === "red" ? -clamp(width * 0.14, 42, 110) : clamp(width * 0.14, 42, 110);
                    const laneY = puck.y > midY ? minY + 18 : maxY - 18;
                    tx = clamp(puck.x + offsetX, minX + 24, maxX - 24);
                    ty = clamp(laneY, minY + 10, maxY - 10);
                }

                const dx = tx - p.x;
                const dy = ty - p.y;
                const dist = Math.hypot(dx, dy) || 1;
                const desiredVx = (dx / dist) * Math.min(maxSpeed, dist * 2.4);
                const desiredVy = (dy / dist) * Math.min(maxSpeed * 0.72, dist * 2.2);

                const prevVx = p.vx;
                p.vx = lerp(p.vx, desiredVx, clamp(dt * 4.2, 0, 1));
                p.vy = lerp(p.vy, desiredVy, clamp(dt * 4.2, 0, 1));

                // Ice spray when carving a sharp turn
                if (Math.sign(prevVx) !== Math.sign(p.vx) && Math.abs(prevVx) > 45 && Math.random() < 0.35) {
                    addIceSpray(p.x, p.y + 5 * pxScale, prevVx, p.vy, 3);
                }

                p.x = clamp(p.x + p.vx * dt, minX, maxX);
                p.y = clamp(p.y + p.vy * dt, minY, maxY);

                // Gentle separation between skaters so they don't stack directly on top of each other
                players.forEach((other) => {
                    if (other === p || other.role === "goalie") return;
                    const ox = p.x - other.x;
                    const oy = p.y - other.y;
                    const od = Math.hypot(ox, oy);
                    const minSep = 12 * pxScale;
                    if (od > 0.1 && od < minSep) {
                        const push = (minSep - od) * 0.45;
                        p.x = clamp(p.x + (ox / od) * push, minX, maxX);
                        p.y = clamp(p.y + (oy / od) * push, minY, maxY);
                    }
                });

                if (Math.abs(p.vx) > 6) {
                    p.facing = p.vx > 0 ? 1 : -1;
                }
                p.animClock += dt * (2.5 + Math.hypot(p.vx, p.vy) * 0.055);
                drawSkateTrail(p);
            });

            // Puck physics & possession
            if (celebrateTimer > 0) return;

            if (puck.ownerId) {
                const owner = players.find((pl) => pl.id === puck.ownerId);
                if (!owner) {
                    puck.ownerId = null;
                } else {
                    puck.holdTimer += dt;
                    puck.x = owner.x + owner.facing * (7.5 * pxScale);
                    puck.y = owner.y + 4.2 * pxScale;
                    puck.vx = owner.vx;
                    puck.vy = owner.vy;

                    // Check opponent steal
                    for (let i = 0; i < players.length; i++) {
                        const opp = players[i];
                        if (opp.team === owner.team || opp.role === "goalie" || opp.passCooldown > 0) continue;
                        if (Math.hypot(opp.x - puck.x, opp.y - puck.y) < 9.5 * pxScale && puck.holdTimer > 0.45) {
                            owner.passCooldown = 0.7;
                            puck.ownerId = opp.id;
                            puck.holdTimer = 0;
                            addIceSpray(puck.x, puck.y, opp.vx, opp.vy, 3);
                            break;
                        }
                    }

                    // Shoot or pass after holding briefly
                    const enemyGoalX = owner.team === "red" ? goals[1].targetX : goals[0].targetX;
                    const distToGoal = Math.abs(enemyGoalX - owner.x);
                    if (puck.ownerId === owner.id && (puck.holdTimer > 1.35 || distToGoal < width * 0.24)) {
                        const teammate = players.find(
                            (pl) => pl.team === owner.team && pl.role !== "goalie" && pl.id !== owner.id
                        );
                        const shouldShoot = distToGoal < width * 0.34 || Math.random() < 0.55;
                        let targetX = enemyGoalX;
                        let targetY = midY + (Math.random() - 0.5) * 28;
                        let shotSpeed = width < 480 ? 195 : 265;

                        if (!shouldShoot && teammate) {
                            targetX = teammate.x + teammate.vx * 0.3;
                            targetY = teammate.y + teammate.vy * 0.3;
                            shotSpeed = width < 480 ? 155 : 210;
                        }

                        const sdx = targetX - puck.x;
                        const sdy = targetY - puck.y;
                        const sdist = Math.hypot(sdx, sdy) || 1;
                        puck.vx = (sdx / sdist) * shotSpeed;
                        puck.vy = (sdy / sdist) * shotSpeed;
                        owner.passCooldown = 0.65;
                        puck.ownerId = null;
                        puck.holdTimer = 0;
                        addIceSpray(puck.x, puck.y, -puck.vx * 0.3, -puck.vy * 0.3, 4);
                    }
                }
            } else {
                puck.x += puck.vx * dt;
                puck.y += puck.vy * dt;
                const friction = Math.pow(0.45, dt);
                puck.vx *= friction;
                puck.vy *= friction;

                // Goalie save check
                players.forEach((g) => {
                    if (g.role !== "goalie") return;
                    if (Math.hypot(g.x - puck.x, g.y + 3 * pxScale - puck.y) < 11 * pxScale) {
                        const reboundDir = g.team === "red" ? 1 : -1;
                        puck.vx = reboundDir * (105 + Math.random() * 50);
                        puck.vy = (Math.random() - 0.5) * 90;
                        addIceSpray(puck.x, puck.y, puck.vx, puck.vy, 5);
                    }
                });

                // Goal score check
                const goalHalfH = 16;
                if (Math.abs(puck.y - midY) < goalHalfH) {
                    if (puck.x <= goals[0].targetX + 8) {
                        // Blue scores on left goal!
                        scoreFlash = 1;
                        celebrateTimer = 1.4;
                        lastScoringTeam = "blue";
                        addGoalSparkles(goals[0].targetX + 6, midY, "blue");
                        return;
                    }
                    if (puck.x >= goals[1].targetX - 8) {
                        // Red scores on right goal!
                        scoreFlash = 1;
                        celebrateTimer = 1.4;
                        lastScoringTeam = "red";
                        addGoalSparkles(goals[1].targetX - 6, midY, "red");
                        return;
                    }
                }

                // Rink wall rebounds
                if (puck.x < minX) {
                    puck.x = minX;
                    puck.vx = Math.abs(puck.vx) * 0.85;
                } else if (puck.x > maxX) {
                    puck.x = maxX;
                    puck.vx = -Math.abs(puck.vx) * 0.85;
                }
                if (puck.y < minY) {
                    puck.y = minY;
                    puck.vy = Math.abs(puck.vy) * 0.85;
                } else if (puck.y > maxY) {
                    puck.y = maxY;
                    puck.vy = -Math.abs(puck.vy) * 0.85;
                }

                // Skater pickup check
                for (let i = 0; i < players.length; i++) {
                    const sk = players[i];
                    if (sk.role === "goalie" || sk.passCooldown > 0) continue;
                    if (Math.hypot(sk.x - puck.x, sk.y + 4 * pxScale - puck.y) < 10.5 * pxScale) {
                        puck.ownerId = sk.id;
                        puck.holdTimer = 0;
                        break;
                    }
                }
            }
        }

        function updateParticles(dt) {
            for (let i = particles.length - 1; i >= 0; i--) {
                const pt = particles[i];
                pt.life -= dt;
                if (pt.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                pt.x += pt.vx * dt;
                pt.y += pt.vy * dt;
                pt.vy += 32 * dt;
            }
        }

        function drawPixelSprite(grid, palette, cx, cy, facing) {
            const rows = grid.length;
            const cols = grid[0].length;
            const p = pxScale;
            const startX = -Math.floor((cols * p) / 2);
            const startY = -Math.floor((rows * p) / 2);

            ctx.save();
            ctx.translate(Math.round(cx), Math.round(cy));

            // Ice contact shadow
            ctx.fillStyle = "rgba(7, 16, 32, 0.42)";
            ctx.beginPath();
            ctx.ellipse(0, Math.round(rows * p * 0.48), cols * p * 0.42, p * 1.1, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.scale(facing, 1);

            // Hockey stick (drawn right beside player)
            ctx.fillStyle = palette.K;
            ctx.fillRect(Math.round(2 * p), Math.round(-1 * p), Math.max(1, Math.round(p * 0.7)), Math.round(6 * p));
            ctx.fillRect(Math.round(2 * p), Math.round(4.3 * p), Math.round(3.6 * p), Math.max(1, Math.round(p * 0.8)));

            // Pixel grid body
            for (let r = 0; r < rows; r++) {
                const row = grid[r];
                for (let c = 0; c < cols; c++) {
                    const ch = row[c];
                    if (ch === ".") continue;
                    const color = palette[ch];
                    if (!color) continue;
                    ctx.fillStyle = color;
                    ctx.fillRect(
                        Math.round(startX + c * p),
                        Math.round(startY + r * p),
                        Math.ceil(p),
                        Math.ceil(p)
                    );
                }
            }
            ctx.restore();
        }

        function drawGoal(goal) {
            const p = pxScale;
            const netW = Math.round(6 * p);
            const netH = Math.round(13 * p);
            const gx = Math.round(goal.x);
            const gy = Math.round(goal.y - netH * 0.4);

            ctx.save();
            // Ground shadow
            ctx.fillStyle = "rgba(7, 16, 32, 0.36)";
            ctx.beginPath();
            ctx.ellipse(gx, gy + netH + 2, netW * 0.9, p * 1.3, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.translate(gx, gy);
            ctx.scale(goal.facing, 1);

            // White mesh interior
            ctx.fillStyle = "rgba(241, 245, 249, 0.28)";
            ctx.fillRect(-netW, 0, netW, netH);

            // Mesh cross lines
            ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = -netW + 3; x < 0; x += 3) {
                ctx.moveTo(x, 1);
                ctx.lineTo(x, netH - 1);
            }
            for (let y = 3; y < netH; y += 3) {
                ctx.moveTo(-netW + 1, y);
                ctx.lineTo(-1, y);
            }
            ctx.stroke();

            // Red goal frame/posts
            ctx.fillStyle = "#EF4444";
            ctx.fillRect(-netW, 0, netW + 2, Math.max(2, Math.round(p * 0.9)));
            ctx.fillRect(-netW, netH - Math.max(2, Math.round(p * 0.9)), netW + 2, Math.max(2, Math.round(p * 0.9)));
            ctx.fillRect(0, 0, Math.max(2, Math.round(p * 0.95)), netH);
            ctx.fillStyle = "#F8FAFC";
            ctx.fillRect(-netW, 0, Math.max(1.5, Math.round(p * 0.6)), netH);

            ctx.restore();
        }

        /**
         * Draw the organic frozen ice sheet covering the card.
         * freezeProgress: 0 (clear) -> 1 (100% frozen).
         */
        function drawFrostSheet(freezeProgress, nowSec) {
            if (freezeProgress <= 0.005) return;

            ctx.save();
            // Build organic hole path in center when 0 < freezeProgress < 1
            const isFull = freezeProgress >= 0.995;

            if (!isFull) {
                const openFrac = 1 - easeInOutQuad(freezeProgress);
                const rx = (width * 0.56) * openFrac;
                const ry = (height * 0.58) * openFrac;
                const cx = width * 0.5;
                const cy = height * 0.5;
                const steps = 96;

                ctx.beginPath();
                ctx.rect(0, 0, width, height);

                // Inner jagged frost boundary (counter-clockwise so evenodd carves center hole)
                for (let i = steps; i >= 0; i--) {
                    const ang = (i / steps) * Math.PI * 2;
                    const n = frostNoise(ang, frostSeed);
                    const jitter = 1 + n * (0.24 * Math.min(1, openFrac * 2.2));
                    const px = cx + Math.cos(ang) * rx * jitter;
                    const py = cy + Math.sin(ang) * ry * jitter;
                    if (i === steps) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.clip("evenodd");
            }

            // Deep translucent glacial ice fill (lets statement typography glow faintly underneath)
            const iceGrad = ctx.createLinearGradient(0, 0, 0, height);
            iceGrad.addColorStop(0, "rgba(18, 43, 70, 0.88)");
            iceGrad.addColorStop(0.5, "rgba(15, 36, 58, 0.85)");
            iceGrad.addColorStop(1, "rgba(20, 48, 78, 0.90)");
            ctx.fillStyle = iceGrad;
            ctx.fillRect(0, 0, width, height);

            // Subtle rink center blue/cyan spotlight sheen
            const sheen = ctx.createRadialGradient(
                width * 0.5,
                height * 0.45,
                10,
                width * 0.5,
                height * 0.5,
                Math.max(width, height) * 0.65
            );
            sheen.addColorStop(0, "rgba(125, 211, 252, 0.16)");
            sheen.addColorStop(0.65, "rgba(56, 189, 248, 0.05)");
            sheen.addColorStop(1, "rgba(186, 230, 253, 0.22)");
            ctx.fillStyle = sheen;
            ctx.fillRect(0, 0, width, height);

            // Subtle rink center line & face-off circle
            ctx.strokeStyle = "rgba(186, 230, 253, 0.14)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(width * 0.5, 10);
            ctx.lineTo(width * 0.5, height - 10);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(width * 0.5, height * 0.56, Math.min(width, height) * 0.18, 0, Math.PI * 2);
            ctx.stroke();

            // Corner crystalline ice cracks
            cracks.forEach((cr) => {
                if (freezeProgress < cr.threshold) return;
                const localP = clamp((freezeProgress - cr.threshold) / 0.35, 0, 1);
                ctx.strokeStyle = `rgba(224, 242, 254, ${(cr.alpha * localP).toFixed(3)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(cr.pts[0].x, cr.pts[0].y);
                const maxSeg = Math.max(1, Math.floor(cr.pts.length * localP));
                for (let i = 1; i < maxSeg; i++) {
                    ctx.lineTo(cr.pts[i].x, cr.pts[i].y);
                }
                ctx.stroke();
            });

            // Persistent skate scratches layer
            ctx.drawImage(trailCanvas, 0, 0, width, height);

            // Shimmering snow/ice specks
            specks.forEach((sp) => {
                const twinkle = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(nowSec * sp.speed + sp.phase));
                ctx.fillStyle = `rgba(224, 242, 254, ${(twinkle * freezeProgress).toFixed(3)})`;
                ctx.fillRect(sp.x, sp.y, sp.r, sp.r);
            });

            // Frosted rim glow around the card border
            ctx.strokeStyle = `rgba(186, 230, 253, ${(0.55 * freezeProgress).toFixed(3)})`;
            ctx.lineWidth = 4;
            ctx.strokeRect(2, 2, width - 4, height - 4);

            ctx.restore();

            // Glowing crystalline edge along the moving frost boundary while freezing/thawing
            if (!isFull) {
                const openFrac = 1 - easeInOutQuad(freezeProgress);
                const rx = (width * 0.56) * openFrac;
                const ry = (height * 0.58) * openFrac;
                const cx = width * 0.5;
                const cy = height * 0.5;
                const steps = 96;

                ctx.save();
                ctx.beginPath();
                for (let i = 0; i <= steps; i++) {
                    const ang = (i / steps) * Math.PI * 2;
                    const n = frostNoise(ang, frostSeed);
                    const jitter = 1 + n * (0.24 * Math.min(1, openFrac * 2.2));
                    const px = cx + Math.cos(ang) * rx * jitter;
                    const py = cy + Math.sin(ang) * ry * jitter;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.strokeStyle = "rgba(224, 247, 255, 0.85)";
                ctx.lineWidth = 2.5;
                ctx.shadowColor = "rgba(125, 211, 252, 0.9)";
                ctx.shadowBlur = 12;
                ctx.stroke();
                ctx.restore();
            }
        }

        function render(nowMs) {
            const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
            lastFrameMs = nowMs;
            phaseTime += dt;

            ctx.clearRect(0, 0, width, height);

            let freezeProgress = 0;

            if (phase === PHASE.FREEZING) {
                freezeProgress = clamp(phaseTime / DURATIONS.FREEZING, 0, 1);
                if (phaseTime >= DURATIONS.FREEZING) {
                    phase = PHASE.ENTER;
                    phaseTime = 0;
                    setupMatchEntities();
                }
            } else if (phase === PHASE.ENTER) {
                freezeProgress = 1;
                const t = easeOutCubic(phaseTime / DURATIONS.ENTER);
                goals.forEach((g) => {
                    g.x = lerp(g.exitX, g.targetX, t);
                });
                players.forEach((p) => {
                    p.prevX = p.x;
                    p.prevY = p.y;
                    p.x = lerp(p.exitX, p.targetX, t);
                    p.y = lerp(p.exitY, p.targetY, t);
                    p.animClock += dt * 7;
                    drawSkateTrail(p);
                });
                if (phaseTime >= DURATIONS.ENTER) {
                    phase = PHASE.PLAY;
                    phaseTime = 0;
                    puck.visible = true;
                }
            } else if (phase === PHASE.PLAY) {
                freezeProgress = 1;
                updateMatch(dt);
                if (phaseTime >= DURATIONS.PLAY) {
                    phase = PHASE.EXIT;
                    phaseTime = 0;
                    puck.visible = false;
                    players.forEach((p) => {
                        p.enterFromX = p.x;
                        p.enterFromY = p.y;
                    });
                    goals.forEach((g) => {
                        g.enterFromX = g.x;
                    });
                }
            } else if (phase === PHASE.EXIT) {
                freezeProgress = 1;
                const t = easeInOutQuad(phaseTime / DURATIONS.EXIT);
                goals.forEach((g) => {
                    g.x = lerp(g.enterFromX, g.exitX, t);
                });
                players.forEach((p) => {
                    p.prevX = p.x;
                    p.prevY = p.y;
                    p.x = lerp(p.enterFromX, p.exitX, t);
                    p.y = lerp(p.enterFromY, p.exitY, t);
                    p.facing = p.team === "red" ? -1 : 1;
                    p.animClock += dt * 7;
                    drawSkateTrail(p);
                });
                if (phaseTime >= DURATIONS.EXIT) {
                    phase = PHASE.THAWING;
                    phaseTime = 0;
                    updateButtonLabel();
                }
            } else if (phase === PHASE.THAWING) {
                freezeProgress = clamp(1 - phaseTime / DURATIONS.THAWING, 0, 1);
                if (phaseTime >= DURATIONS.THAWING) {
                    stopToIdle();
                    return;
                }
            }

            // Update frosted glass blur veil behind canvas
            frostVeil.style.opacity = String(clamp(freezeProgress * 0.92, 0, 0.92));

            // 1. Ice sheet, cracks, and skate trails
            drawFrostSheet(freezeProgress, nowMs / 1000);

            // 2. Goals, skaters, puck & ice spray particles
            if (phase === PHASE.ENTER || phase === PHASE.PLAY || phase === PHASE.EXIT) {
                // Draw goals first
                goals.forEach(drawGoal);

                // Subtle goal score flash
                if (scoreFlash > 0) {
                    ctx.save();
                    const flashColor =
                        lastScoringTeam === "red"
                            ? `rgba(244, 63, 94, ${(scoreFlash * 0.16).toFixed(3)})`
                            : `rgba(56, 189, 248, ${(scoreFlash * 0.16).toFixed(3)})`;
                    ctx.fillStyle = flashColor;
                    ctx.fillRect(0, 0, width, height);
                    ctx.restore();
                }

                // Draw puck
                if (puck && puck.visible) {
                    ctx.save();
                    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
                    ctx.beginPath();
                    ctx.ellipse(puck.x, puck.y + 1.5, pxScale * 1.4, pxScale * 0.75, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = "#090D16";
                    ctx.fillRect(
                        Math.round(puck.x - pxScale),
                        Math.round(puck.y - pxScale * 0.6),
                        Math.ceil(pxScale * 2),
                        Math.ceil(pxScale * 1.3)
                    );
                    ctx.restore();
                }

                // Depth-sort players by Y so front skaters cleanly overlap back skaters
                const sorted = players.slice().sort((a, b) => a.y - b.y);
                sorted.forEach((pl) => {
                    const palette = TEAM_PALETTES[pl.team];
                    let grid;
                    if (pl.role === "goalie") {
                        grid = GOALIE_FRAME;
                    } else if (celebrateTimer > 0 && pl.team === lastScoringTeam) {
                        grid = SKATER_FRAMES[2];
                    } else {
                        grid = SKATER_FRAMES[Math.floor(pl.animClock) % 2];
                    }
                    drawPixelSprite(grid, palette, pl.x, pl.y, pl.facing);
                });

                // Ice spray & goal sparkles
                updateParticles(dt);
                particles.forEach((pt) => {
                    const a = clamp(pt.life / pt.maxLife, 0, 1);
                    ctx.fillStyle = pt.color || `rgba(224, 242, 254, ${(a * 0.85).toFixed(3)})`;
                    ctx.globalAlpha = pt.color ? a : 1;
                    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.ceil(pt.size), Math.ceil(pt.size));
                    ctx.globalAlpha = 1;
                });
            }

            rafId = requestAnimationFrame(render);
        }

        function startAnimation() {
            resize();
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (autoTimerId) {
                clearTimeout(autoTimerId);
                autoTimerId = null;
            }
            autoPlayed = true;
            frostSeed = Math.random() * 100;
            clearTrails();
            phase = PHASE.FREEZING;
            phaseTime = 0;
            lastFrameMs = performance.now();
            card.classList.add("ice-rink-active");
            updateButtonLabel();
            rafId = requestAnimationFrame(render);
        }

        function triggerThaw() {
            if (phase === PHASE.IDLE || phase === PHASE.THAWING) return;
            phase = PHASE.THAWING;
            phaseTime = 0;
            updateButtonLabel();
        }

        function stopToIdle() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            phase = PHASE.IDLE;
            phaseTime = 0;
            ctx.clearRect(0, 0, width, height);
            clearTrails();
            frostVeil.style.opacity = "0";
            card.classList.remove("ice-rink-active");
            updateButtonLabel();
        }

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (phase === PHASE.IDLE) {
                startAnimation();
            } else {
                triggerThaw();
            }
        });

        resize();
        window.addEventListener("resize", resize);
        if (typeof ResizeObserver !== "undefined") {
            const ro = new ResizeObserver(() => resize());
            ro.observe(card);
        }

        // Auto-play shortly after the Philosophy card scrolls into view (respecting reduced-motion)
        const prefersReduced =
            window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!prefersReduced && typeof IntersectionObserver !== "undefined") {
            const io = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting && !autoPlayed && phase === PHASE.IDLE) {
                            autoPlayed = true;
                            autoTimerId = setTimeout(() => {
                                if (phase === PHASE.IDLE) startAnimation();
                            }, DURATIONS.AUTO_DELAY * 1000);
                            io.disconnect();
                        }
                    });
                },
                { threshold: 0.45 }
            );
            io.observe(card);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        const statementCard = document.querySelector("#philosophy .statement-wrapper");
        if (statementCard) {
            mountOnCard(statementCard);
        }
    });
})();
