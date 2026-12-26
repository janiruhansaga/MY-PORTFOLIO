/**
 * JH PORTFOLIO — CINEMATIC MOTION DESIGN ENGINE
 * Powered by GSAP 3 + ScrollTrigger (with graceful fallback when reduced-motion
 * is active, on low-end devices, or if CDN scripts are unavailable).
 *
 * Features:
 *  - Choreographed Cinematic Portrait Hero entrance:
 *      1. Background lighting bloom
 *      2. Masked oversized "JANIRU HANSAGA" backdrop typography reveal
 *      3. Smooth upward portrait rise + subtle scale settle (zero warping)
 *      4. Floating 3D Liquid Glass project cards reveal
 *      5. Liquid Glass navbar slide-in
 *      6. Foreground intro copy & CTA buttons reveal last
 *  - Multi-layer spring-smoothed mouse parallax (separate DOM nodes from scroll transforms)
 *  - Cursor-reactive studio light + Liquid Glass card specular spotlights
 *  - Scroll-driven hero transition into My Creations (non-pinning, never traps scroll)
 *  - Scroll-triggered section reveals, About portrait reveal & count-up statistics
 *  - Scroll-driven zoom on Featured Project artwork & Education Timeline spine drawing
 *  - Subtle 3D tilt (.glass-tilt), Magnetic buttons (.magnetic-btn), Expandable Specializations
 *  - Cinematic Project Details Modal connected to both Hero 3D previews & Bento cards
 */
(function initMotionEngine() {
    "use strict";

    if (window.__jhMotionEngineReady) return;
    window.__jhMotionEngineReady = true;

    const PROJECT_CATALOG = {
        "janiru-toolkit": {
            badge: "Featured Web App / Toolkit",
            title: "Janiru Online Toolkit",
            image: "1.png",
            cover: true,
            description:
                "A powerful browser-based web suite engineered for automated media processing, utility workflows, and content generator scripts—built for speed without requiring server uploads.",
            tags: ["JavaScript", "HTML5 Canvas", "CSS Grid", "Web API"],
            highlights: [
                "Client-side media utilities and automated content generation workflows",
                "Zero-install browser architecture engineered for instant startup",
                "Responsive interface optimized across desktop and mobile browsers"
            ],
            primaryLabel: "Launch Application",
            primaryHref: "https://jhnexustoollk.vercel.app/",
            primaryExternal: true
        },
        "jhp-capture": {
            badge: "Desktop Suite • Electron",
            title: "JHP Capture Suite",
            image: "jhcaptuer-icon.png",
            cover: false,
            description:
                "High-efficiency desktop application for screen recording, crisp snapshot capture, and streamlined local media export workflows.",
            tags: ["Desktop App", "Electron", "Media API", "Windows"],
            highlights: [
                "Smooth low-overhead screen recording and instant region capture",
                "Clean desktop UX engineered for creators and developers",
                "Standalone Windows installer available in the Downloads hub"
            ],
            primaryLabel: "Download Suite",
            primaryHref: "download.html",
            primaryExternal: false
        },
        "safebox-vault": {
            badge: "Offline Security • Encryption",
            title: "SafeBox Security Vault",
            image: "safebox.png",
            cover: false,
            description:
                "Encrypted offline data management vault designed for private credential storage, sensitive files, and local-first security without cloud exposure.",
            tags: ["Security", "Encryption", "Offline Vault", "Desktop"],
            highlights: [
                "100% offline credential & file protection with local encryption",
                "Clean vault interface with fast search and secure locking",
                "Available as a standalone Windows desktop installer"
            ],
            primaryLabel: "Download Vault",
            primaryHref: "download.html",
            primaryExternal: false
        },
        "jh-music": {
            badge: "Cross-Platform • Android & Windows",
            title: "JH Music",
            image: "jh-music-icon.png",
            cover: false,
            description:
                "Ad-free music player built for Android and Windows—featuring free uninterrupted background playback even while multitasking or with the screen off.",
            tags: ["Android APK", "Windows App", "Free Background Play", "Ad-Free"],
            highlights: [
                "Uninterrupted background playback on Android completely free",
                "Clean, ad-free listening experience on both Android and Windows",
                "Auto-updated latest APK release directly from GitHub Releases"
            ],
            primaryLabel: "Get JH Music",
            primaryHref: "download.html",
            primaryExternal: false
        },
        "novatab-dashboard": {
            badge: "Browser Extension • Productivity",
            title: "NovaTab Dashboard",
            image: "novatab-icon.png",
            cover: false,
            description:
                "Transforms your browser's new tab into a sleek glassmorphic productivity dashboard with live wallpapers, modular widgets, and quick app shortcuts.",
            tags: ["Web Extension", "Glassmorphism", "Productivity", "Live Wallpapers"],
            highlights: [
                "Modular widgets, clock styles, and customizable live wallpaper themes",
                "Lightweight browser extension crafted for instant new-tab speed",
                "Includes both direct extension download and live showcase site"
            ],
            primaryLabel: "Explore NovaTab",
            primaryHref: "https://janiruhansaga.github.io/Novatab.lk/",
            primaryExternal: true,
            secondaryLabel: "Download Extension",
            secondaryHref: "download.html"
        }
    };

    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isCoarsePointer = () =>
        window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

    const isLowEndDevice = () =>
        Boolean(
            prefersReducedMotion() ||
            (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)
        );

    /* ----------------------------------------------------------------------
       0. HERO BACKGROUND VIDEO (AUTOPLAY, MUTED, LOOP, VIEWPORT-AWARE PAUSE)
       ---------------------------------------------------------------------- */
    function initHeroBackgroundVideo() {
        const video = document.getElementById("heroBgVideo");
        const hero = document.getElementById("hero");
        if (!video) return;

        if (prefersReducedMotion()) {
            video.pause();
            video.style.display = "none";
            return;
        }

        const markReadyAndPlay = () => {
            video.classList.add("is-ready");
            const p = video.play();
            if (p && typeof p.catch === "function") {
                p.catch(() => {
                    // Fallback gradient stays visible if autoplay is blocked
                });
            }
        };

        if (video.readyState >= 2) {
            markReadyAndPlay();
        } else {
            video.addEventListener("canplay", markReadyAndPlay, { once: true });
        }

        video.addEventListener(
            "error",
            () => {
                video.classList.remove("is-ready");
                video.style.display = "none";
            },
            { once: true }
        );

        // Pause background video when hero scrolls completely out of view to keep 60 FPS everywhere
        if (hero && typeof IntersectionObserver !== "undefined") {
            const videoObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            const p = video.play();
                            if (p && typeof p.catch === "function") p.catch(() => {});
                        } else if (!video.paused) {
                            video.pause();
                        }
                    });
                },
                { threshold: 0.02 }
            );
            videoObserver.observe(hero);
        }
    }

    /* ----------------------------------------------------------------------
       1. CURSOR-REACTIVE LIQUID GLASS SPOTLIGHT & 3D TILT
       ---------------------------------------------------------------------- */
    function initSpotlightAndTilt() {
        if (isCoarsePointer() || isLowEndDevice()) return;

        document.querySelectorAll(".spotlight-card").forEach((card) => {
            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty("--mx", `${x.toFixed(1)}px`);
                card.style.setProperty("--my", `${y.toFixed(1)}px`);
            });
        });

        document.querySelectorAll(".glass-tilt").forEach((card) => {
            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                const rx = (-py * 6).toFixed(2);
                const ry = (px * 6).toFixed(2);
                card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });
        });
    }

    /* ----------------------------------------------------------------------
       2. MAGNETIC BUTTONS
       ---------------------------------------------------------------------- */
    function initMagneticButtons() {
        if (isCoarsePointer() || isLowEndDevice()) return;

        const targets = document.querySelectorAll(
            ".magnetic-btn, .hero-cta-group .btn, .contact-actions .btn, .featured-actions .btn"
        );
        targets.forEach((btn) => {
            if (btn.dataset.magneticBound === "true") return;
            btn.dataset.magneticBound = "true";

            btn.addEventListener("pointermove", (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });

            btn.addEventListener("pointerleave", () => {
                btn.style.transform = "";
            });
        });
    }

    /* ----------------------------------------------------------------------
       3. MULTI-LAYER SPRING-SMOOTHED HERO MOUSE PARALLAX
       Moves background, giant typography, portrait (pure 2D translate — zero warp),
       floating 3D cards, and studio cursor light at distinct depth speeds.
       Disabled automatically on touch / coarse-pointer / reduced-motion devices.
       ---------------------------------------------------------------------- */
    function initHeroLayeredParallax() {
        if (isCoarsePointer() || isLowEndDevice()) return;

        const hero = document.getElementById("hero");
        if (!hero) return;

        const ambientLayer = hero.querySelector(".hero-ambient-fallback");
        const videoWrap = hero.querySelector(".hero-bg-video-wrap");
        const rimHalo = hero.querySelector(".hero-rim-halo");
        const backdropType = hero.querySelector(".hero-backdrop-type");
        const portraitImg = hero.querySelector(".hero-cutout-portrait");
        const floatLayer = hero.querySelector(".hero-float-projects");
        const cursorLight = document.getElementById("heroCursorLight");

        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;
        let lightX = 65;
        let lightY = 45;
        let curLightX = 65;
        let curLightY = 45;
        let inside = false;
        let rafId = null;

        function tick() {
            // Smooth spring-like damping
            curX += (targetX - curX) * 0.075;
            curY += (targetY - curY) * 0.075;
            curLightX += (lightX - curLightX) * 0.1;
            curLightY += (lightY - curLightY) * 0.1;

            if (ambientLayer) {
                ambientLayer.style.transform = `translate3d(${(-curX * 26).toFixed(2)}px, ${(-curY * 20).toFixed(2)}px, 0)`;
            }
            if (videoWrap) {
                videoWrap.style.transform = `translate3d(${(-curX * 14).toFixed(2)}px, ${(-curY * 10).toFixed(2)}px, 0)`;
            }
            if (rimHalo) {
                rimHalo.style.transform = `translate3d(${(-curX * 18).toFixed(2)}px, ${(-curY * 14).toFixed(2)}px, 0)`;
            }
            if (backdropType) {
                backdropType.style.transform = `translate3d(${(-curX * 30).toFixed(2)}px, ${(-curY * 16).toFixed(2)}px, 0)`;
            }
            if (portraitImg) {
                // Pure 2D translation only — keeps face & blazer 100% natural and unwarped
                portraitImg.style.transform = `translate3d(${(curX * 13).toFixed(2)}px, ${(curY * 7).toFixed(2)}px, 0)`;
            }
            if (floatLayer) {
                floatLayer.style.transform = `translate3d(${(curX * 22).toFixed(2)}px, ${(curY * 15).toFixed(2)}px, 0)`;
            }
            if (cursorLight) {
                cursorLight.style.setProperty("--hx", `${curLightX.toFixed(1)}%`);
                cursorLight.style.setProperty("--hy", `${curLightY.toFixed(1)}%`);
            }

            const settled =
                !inside &&
                Math.abs(targetX - curX) < 0.0015 &&
                Math.abs(targetY - curY) < 0.0015;

            if (!settled) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        }

        hero.addEventListener("pointermove", (e) => {
            if (window.innerWidth <= 980) return;
            const rect = hero.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width;
            const ny = (e.clientY - rect.top) / rect.height;
            targetX = nx - 0.5;
            targetY = ny - 0.5;
            lightX = nx * 100;
            lightY = ny * 100;
            inside = true;
            if (!rafId) rafId = requestAnimationFrame(tick);
        });

        hero.addEventListener("pointerleave", () => {
            targetX = 0;
            targetY = 0;
            lightX = 65;
            lightY = 45;
            inside = false;
            if (!rafId) rafId = requestAnimationFrame(tick);
        });
    }

    /* ----------------------------------------------------------------------
       4. EXPANDABLE CORE SPECIALIZATIONS
       ---------------------------------------------------------------------- */
    function initSpecializations() {
        const items = document.querySelectorAll("#expertise .editorial-item");
        items.forEach((item) => {
            const toggle = () => {
                const willExpand = !item.classList.contains("is-expanded");
                items.forEach((other) => {
                    if (other !== item) {
                        other.classList.remove("is-expanded");
                        other.setAttribute("aria-expanded", "false");
                    }
                });
                item.classList.toggle("is-expanded", willExpand);
                item.setAttribute("aria-expanded", String(willExpand));
            };

            item.addEventListener("click", toggle);
            item.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. COUNT-UP STATISTICS
       ---------------------------------------------------------------------- */
    function animateStatNumber(el) {
        if (!el || el.dataset.counted === "true") return;
        el.dataset.counted = "true";

        const raw = (el.getAttribute("data-count") || el.textContent || "").trim();
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match) return;

        const target = parseInt(match[1], 10);
        const suffix = match[2] || "";
        const padZero = match[1].length >= 2 && match[1].startsWith("0");

        if (prefersReducedMotion()) {
            el.textContent = raw;
            return;
        }

        const duration = 1200;
        const start = performance.now();
        function step(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const current = Math.round(target * eased);
            const formatted = padZero && current < 10 ? `0${current}` : String(current);
            el.textContent = `${formatted}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = raw;
        }
        requestAnimationFrame(step);
    }

    function initCountUpStats() {
        const stats = document.querySelectorAll(".stat-number");
        if (!stats.length || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateStatNumber(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.45 }
        );

        stats.forEach((el) => {
            if (!el.getAttribute("data-count")) {
                el.setAttribute("data-count", el.textContent.trim());
            }
            observer.observe(el);
        });
    }

    /* ----------------------------------------------------------------------
       6. CINEMATIC PROJECT DETAILS MODAL
       Connected to Floating 3D Hero Previews, Featured Project & Bento Cards
       ---------------------------------------------------------------------- */
    function initProjectModal() {
        const triggers = document.querySelectorAll("[data-project-modal]");
        if (!triggers.length) return;

        if (!document.getElementById("projectDetailModal")) {
            document.body.insertAdjacentHTML(
                "beforeend",
                `
                <div id="projectDetailModal" class="project-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="projectModalTitle" hidden>
                    <div class="project-modal-dialog">
                        <div class="video-modal-header">
                            <div class="video-modal-heading-group">
                                <span id="projectModalBadge" class="creation-category-badge"></span>
                                <h3 id="projectModalTitle" class="video-modal-title"></h3>
                            </div>
                            <button type="button" id="projectModalClose" class="video-modal-close" aria-label="Close project details">
                                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                            </button>
                        </div>
                        <div id="projectModalHero" class="project-modal-hero"></div>
                        <div class="project-modal-body">
                            <p id="projectModalDesc" class="project-modal-subtitle"></p>
                            <ul id="projectModalHighlights" class="project-modal-highlights"></ul>
                            <div id="projectModalTags" class="tech-tags"></div>
                            <div id="projectModalActions" class="project-modal-actions"></div>
                        </div>
                    </div>
                </div>
                `
            );
        }

        const backdrop = document.getElementById("projectDetailModal");
        const closeBtn = document.getElementById("projectModalClose");
        const badgeEl = document.getElementById("projectModalBadge");
        const titleEl = document.getElementById("projectModalTitle");
        const heroEl = document.getElementById("projectModalHero");
        const descEl = document.getElementById("projectModalDesc");
        const highlightsEl = document.getElementById("projectModalHighlights");
        const tagsEl = document.getElementById("projectModalTags");
        const actionsEl = document.getElementById("projectModalActions");
        let lastTrigger = null;

        function closeModal() {
            if (!backdrop || backdrop.hidden) return;
            backdrop.classList.remove("is-open");
            setTimeout(() => {
                backdrop.hidden = true;
                document.body.style.overflow = "";
                document.body.classList.remove("video-modal-open");
                if (lastTrigger && typeof lastTrigger.focus === "function") {
                    lastTrigger.focus();
                    lastTrigger = null;
                }
            }, 220);
        }

        function openModal(projectKey) {
            const data = PROJECT_CATALOG[projectKey];
            if (!data) return;

            badgeEl.textContent = data.badge;
            titleEl.textContent = data.title;
            heroEl.className = `project-modal-hero${data.cover ? " is-cover" : ""}`;
            heroEl.innerHTML = `<img src="${data.image}" alt="${data.title}">`;
            descEl.textContent = data.description;
            highlightsEl.innerHTML = data.highlights
                .map((item) => `<li><i class="fa-solid fa-sparkles" aria-hidden="true"></i><span>${item}</span></li>`)
                .join("");
            tagsEl.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");

            const extAttrs = data.primaryExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
            const primaryIcon = data.primaryExternal ? "fa-arrow-up-right-from-square" : "fa-arrow-right";
            let buttonsHTML = `<a href="${data.primaryHref}" class="btn"${extAttrs}>${data.primaryLabel} <i class="fa-solid ${primaryIcon}"></i></a>`;
            if (data.secondaryHref && data.secondaryLabel) {
                buttonsHTML += `<a href="${data.secondaryHref}" class="btn btn-secondary">${data.secondaryLabel} <i class="fa-solid fa-download"></i></a>`;
            }
            actionsEl.innerHTML = buttonsHTML;

            backdrop.hidden = false;
            backdrop.scrollTop = 0;
            document.body.classList.add("video-modal-open");
            document.body.style.overflow = "hidden";
            requestAnimationFrame(() => {
                backdrop.classList.add("is-open");
                if (closeBtn) closeBtn.focus();
            });
        }

        closeBtn.addEventListener("click", closeModal);
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeModal();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !backdrop.hidden) closeModal();
        });

        triggers.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                lastTrigger = btn;
                openModal(btn.getAttribute("data-project-modal"));
            });
        });
    }

    /* ----------------------------------------------------------------------
       7. GSAP + SCROLLTRIGGER CINEMATIC CHOREOGRAPHY
       ---------------------------------------------------------------------- */
    function initGSAPChoreography() {
        if (prefersReducedMotion() || typeof window.gsap === "undefined") return;

        const gsap = window.gsap;
        const hasST = typeof window.ScrollTrigger !== "undefined";
        if (hasST) {
            gsap.registerPlugin(window.ScrollTrigger);
        }

        const isDesktop = window.innerWidth > 980;

        // --- A. CHOREOGRAPHED CINEMATIC HERO ENTRANCE TIMELINE ---
        // Order:
        //   1. Background studio lighting
        //   2. Oversized "JANIRU HANSAGA" masked typography
        //   3. Transparent portrait smooth upward rise + subtle scale
        //   4. Floating 3D project cards behind/around portrait
        //   5. Floating Liquid Glass Navbar into position
        //   6. Foreground copy & CTA buttons last
        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

        const bgLights = document.querySelectorAll(".hero-ambient-fallback, .hero-rim-halo");
        const megaWords = document.querySelectorAll(".hero-mega-word");
        const portraitInner = document.querySelector(".hero-subject-inner");
        const floatCards = document.querySelectorAll(".hero-3d-card");
        const navWrap = document.getElementById("global-nav-wrap");
        const heroLabel = document.querySelector(".hero-label");
        const heroLines = document.querySelectorAll(".hero-title .line-mask-inner");
        const heroDesc = document.querySelector(".hero-desc");
        const heroCtas = document.querySelector(".hero-cta-group");
        const heroHighlights = document.querySelectorAll(".hero-highlight-item");
        const statusPill = document.querySelector(".hero-cinema-status-pill");
        const heroScroll = document.querySelector(".hero-scroll-indicator");

        if (bgLights.length) {
            heroTl.from(bgLights, { opacity: 0, scale: 0.92, duration: 0.85, ease: "power2.out" }, 0);
        }
        if (megaWords.length) {
            heroTl.from(
                megaWords,
                { yPercent: 108, opacity: 0, duration: 0.95, stagger: 0.14, ease: "power4.out" },
                0.18
            );
        }
        if (portraitInner) {
            heroTl.from(
                portraitInner,
                { y: 58, scale: 0.93, opacity: 0, duration: 1.05, ease: "power3.out" },
                0.4
            );
        }
        if (floatCards.length && window.innerWidth > 640) {
            heroTl.from(
                floatCards,
                { y: 34, scale: 0.84, opacity: 0, duration: 0.82, stagger: 0.12, ease: "back.out(1.25)" },
                0.68
            );
        }
        if (navWrap) {
            heroTl.from(navWrap, { y: -26, opacity: 0, duration: 0.68, ease: "power3.out", clearProps: "transform" }, 0.82);
        }
        if (heroLabel) {
            heroTl.from(heroLabel, { y: 16, opacity: 0, duration: 0.5 }, 0.92);
        }
        if (heroLines.length) {
            heroTl.from(heroLines, { yPercent: 112, opacity: 0, duration: 0.78, stagger: 0.1 }, 0.98);
        }
        if (heroDesc) {
            heroTl.from(heroDesc, { y: 18, opacity: 0, duration: 0.58 }, 1.12);
        }
        if (heroCtas) {
            heroTl.from(heroCtas, { y: 18, opacity: 0, duration: 0.6, clearProps: "transform" }, 1.24);
        }
        if (heroHighlights.length) {
            heroTl.from(heroHighlights, { y: 12, opacity: 0, duration: 0.45, stagger: 0.07 }, 1.32);
        }
        if (statusPill) {
            heroTl.from(statusPill, { y: 16, opacity: 0, duration: 0.52 }, 1.3);
        }
        if (heroScroll) {
            heroTl.from(heroScroll, { y: -10, opacity: 0, duration: 0.5 }, 1.4);
        }

        if (!hasST || isLowEndDevice()) return;

        // --- B. SCROLL-DRIVEN CINEMATIC HERO TRANSITION INTO MY CREATIONS ---
        // Scrubbed naturally without pinning or blocking normal scrolling
        if (isDesktop) {
            const heroScrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: "#hero",
                    start: "top top",
                    end: "bottom top",
                    scrub: 0.65
                }
            });

            heroScrollTl
                .to(".hero-subject-stage", { y: 54, scale: 1.07, ease: "none" }, 0)
                .to("#heroMegaTop", { x: -64, y: -28, opacity: 0.22, ease: "none" }, 0)
                .to("#heroMegaBottom", { x: 64, y: -22, opacity: 0.22, ease: "none" }, 0)
                .to(".hero-3d-card-1", { y: 110, x: -32, opacity: 0, ease: "none" }, 0)
                .to(".hero-3d-card-2", { y: 135, x: 38, opacity: 0, ease: "none" }, 0)
                .to(".hero-3d-card-3", { y: 92, x: 28, opacity: 0, ease: "none" }, 0)
                .to(".hero-fg-copy", { y: -36, opacity: 0.25, ease: "none" }, 0)
                .to(".hero-cinema-status-pill", { y: 24, opacity: 0, ease: "none" }, 0)
                .to(".hero-scroll-indicator", { y: 18, opacity: 0, ease: "none" }, 0);
        }

        // --- C. DOWNSTREAM SECTION SCROLL CHOREOGRAPHY ---
        document.querySelectorAll("section:not(#hero)").forEach((sec) => {
            const headerEls = sec.querySelectorAll(
                ":scope > .section-container > .section-tag, :scope > .section-container > .section-heading, :scope > .section-container > .creations-header"
            );
            if (headerEls.length) {
                gsap.from(headerEls, {
                    y: 28,
                    opacity: 0,
                    duration: 0.72,
                    stagger: 0.1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sec,
                        start: "top 82%",
                        once: true
                    }
                });
            }
        });

        const aboutImg = document.querySelector(".about-img");
        if (aboutImg) {
            gsap.fromTo(
                aboutImg,
                { scale: 1.1, clipPath: "inset(10% 0% 0% 0% round 22px)" },
                {
                    scale: 1,
                    clipPath: "inset(0% 0% 0% 0% round 22px)",
                    duration: 1.05,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".about-visual-box",
                        start: "top 80%",
                        once: true
                    }
                }
            );
        }

        const staggerSelectors = [
            { parent: ".leadership-grid", items: ".leadership-card" },
            { parent: ".editorial-list", items: ".editorial-item" },
            { parent: ".works-grid", items: ".work-card" },
            { parent: ".edu-container", items: ".edu-box" }
        ];

        staggerSelectors.forEach(({ parent, items }) => {
            const parentEl = document.querySelector(parent);
            const itemEls = parentEl ? parentEl.querySelectorAll(items) : [];
            if (!parentEl || !itemEls.length) return;

            gsap.from(itemEls, {
                y: 34,
                opacity: 0,
                duration: 0.72,
                stagger: 0.11,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: parentEl,
                    start: "top 82%",
                    once: true
                }
            });
        });

        const featuredImg = document.querySelector(".featured-img");
        if (featuredImg) {
            gsap.fromTo(
                featuredImg,
                { scale: 1.14 },
                {
                    scale: 1.0,
                    ease: "none",
                    scrollTrigger: {
                        trigger: ".featured-card",
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 0.6
                    }
                }
            );
        }

        const timelineProgress = document.querySelector(".edu-timeline-progress");
        const timelineWrap = document.querySelector(".edu-timeline");
        if (timelineProgress && timelineWrap) {
            gsap.fromTo(
                timelineProgress,
                { scaleY: 0 },
                {
                    scaleY: 1,
                    ease: "none",
                    scrollTrigger: {
                        trigger: timelineWrap,
                        start: "top 75%",
                        end: "bottom 72%",
                        scrub: 0.45
                    }
                }
            );
        }

        const contactShell = document.querySelector(".contact-cta-shell");
        if (contactShell) {
            gsap.from(contactShell, {
                y: 36,
                scale: 0.97,
                opacity: 0,
                duration: 0.85,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: contactShell,
                    start: "top 84%",
                    once: true
                }
            });
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initHeroBackgroundVideo();
        initSpotlightAndTilt();
        initMagneticButtons();
        initHeroLayeredParallax();
        initSpecializations();
        initCountUpStats();
        initProjectModal();
        // Run GSAP choreography right after components.js injects #global-nav-wrap
        requestAnimationFrame(() => initGSAPChoreography());
    });
})();
