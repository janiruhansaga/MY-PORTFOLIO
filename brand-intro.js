/**
 * JANIRU — Premium Cinematic Brand Intro Animation Engine
 * Creates an iconic streaming-platform quality brand reveal.
 */

(function () {
    'use strict';

    // Sound-ready custom event dispatcher
    function triggerAudioBeat(beatName) {
        const event = new CustomEvent(`janiru:${beatName}`, {
            detail: { timestamp: performance.now(), beat: beatName }
        });
        window.dispatchEvent(event);
    }

    function initBrandIntro() {
        const introOverlay = document.getElementById('brand-intro-overlay');
        if (!introOverlay) return;

        const urlParams = new URLSearchParams(window.location.search);
        const forceIntro = urlParams.get('intro') === '1' || urlParams.get('intro') === 'true';

        if (forceIntro) {
            sessionStorage.removeItem('janiru_brand_intro_played');
        }

        const hasPlayed = sessionStorage.getItem('janiru_brand_intro_played');

        // Skip intro if already played in session and not forced
        if (hasPlayed && !forceIntro) {
            introOverlay.classList.add('intro-hidden');
            introOverlay.style.display = 'none';
            introOverlay.style.pointerEvents = 'none';
            document.body.classList.remove('intro-locked');
            document.documentElement.classList.remove('intro-locked');
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.style.opacity = '1';
                mainContent.style.transform = '';
            }
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh(true);
            }
            return;
        }

        // Lock body scrolling during intro playback
        document.body.classList.add('intro-locked');
        document.documentElement.classList.add('intro-locked');
        introOverlay.style.display = 'flex';
        introOverlay.style.opacity = '1';
        introOverlay.style.pointerEvents = 'all';

        // Dispatch initial start beat
        triggerAudioBeat('intro-start');

        // Run Cinematic Animation Timeline
        runCinematicIntroTimeline(introOverlay);
    }

    function runCinematicIntroTimeline(overlay) {
        const letters = overlay.querySelectorAll('.intro-letter');
        const crimsonAura = overlay.querySelector('.intro-crimson-aura');
        const lightSweep = overlay.querySelector('.intro-light-sweep-bar');
        const brandContainer = overlay.querySelector('.intro-brand-container');
        const mainContent = document.getElementById('main-content');

        if (mainContent) {
            mainContent.style.opacity = '0';
        }

        // 01 — Hold Black Screen (0.0s - 0.35s)
        setTimeout(() => {
            triggerAudioBeat('intro-reveal');

            // 02 — Crimson Aura Emergence
            if (crimsonAura) {
                crimsonAura.animate([
                    { opacity: 0, transform: 'translate(-50%, -50%) scale(0.6)' },
                    { opacity: 0.65, transform: 'translate(-50%, -50%) scale(1.05)' }
                ], {
                    duration: 1000,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            }

            // 03 — Staggered JANIRU Letters Reveal (J -> A -> N -> I -> R -> U)
            letters.forEach((letter, idx) => {
                letter.animate([
                    { opacity: 0, filter: 'blur(10px)', transform: 'scale(1.08)' },
                    { opacity: 1, filter: 'blur(0px)', transform: 'scale(1.0)' }
                ], {
                    duration: 800,
                    delay: idx * 75,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            });
        }, 350);

        // 04 — Cinematic Light Sweep Across Letters (at 1.25s)
        setTimeout(() => {
            triggerAudioBeat('intro-sweep');
            if (lightSweep) {
                lightSweep.animate([
                    { opacity: 0, transform: 'translateX(-180%) skewX(-25deg)' },
                    { opacity: 0.95, transform: 'translateX(0%) skewX(-25deg)', offset: 0.5 },
                    { opacity: 0, transform: 'translateX(220%) skewX(-25deg)' }
                ], {
                    duration: 750,
                    easing: 'ease-in-out',
                    fill: 'forwards'
                });
            }
        }, 1250);

        // 05 — Brand Lockup Hold (at 1.45s)
        setTimeout(() => {
            triggerAudioBeat('intro-lockup');
        }, 1450);

        // 06 — Final Cinematic Transition to Portfolio (at 2.25s)
        setTimeout(() => {
            triggerAudioBeat('intro-transition');

            if (brandContainer) {
                brandContainer.animate([
                    { opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' },
                    { opacity: 0, filter: 'blur(12px)', transform: 'scale(1.05)' }
                ], {
                    duration: 850,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            }

            overlay.animate([
                { opacity: 1 },
                { opacity: 0 }
            ], {
                duration: 850,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'forwards'
            });

            if (mainContent) {
                mainContent.animate([
                    { opacity: 0 },
                    { opacity: 1 }
                ], {
                    duration: 800,
                    delay: 100,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            }

            const navWrap = document.getElementById('global-nav-wrap');
            if (navWrap) {
                navWrap.style.display = 'flex';
                navWrap.animate([
                    { opacity: 0, transform: 'translateY(-14px)' },
                    { opacity: 1, transform: 'translateY(0)' }
                ], {
                    duration: 700,
                    delay: 80,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            }
        }, 2050);

        // 07 — Complete & Cleanup Intro (at 2.85s)
        setTimeout(() => {
            finishIntro(overlay);
        }, 2850);
    }

    function finishIntro(overlay) {
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
        
        setTimeout(() => {
            overlay.classList.add('intro-hidden');
            overlay.style.display = 'none';
            document.body.classList.remove('intro-locked');
            document.documentElement.classList.remove('intro-locked');
            
            const mainContent = document.getElementById('main-content');
            const navWrap = document.getElementById('global-nav-wrap');
            if (mainContent) {
                if (typeof mainContent.getAnimations === 'function') {
                    mainContent.getAnimations().forEach(anim => anim.cancel());
                }
                mainContent.style.opacity = '1';
                mainContent.style.transform = '';
            }
            if (navWrap) {
                if (typeof navWrap.getAnimations === 'function') {
                    navWrap.getAnimations().forEach(anim => anim.cancel());
                }
                navWrap.style.display = 'flex';
                navWrap.style.opacity = '1';
                navWrap.style.transform = '';
            }
            
            sessionStorage.setItem('janiru_brand_intro_played', 'true');
            triggerAudioBeat('intro-complete');

            // Force refresh ScrollTrigger and layout
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh(true);
            }
            window.dispatchEvent(new Event('resize'));
        }, 300);
    }

    // Global utility to re-play intro on command (e.g., logo click or demo)
    window.playJaniruIntro = function () {
        sessionStorage.removeItem('janiru_brand_intro_played');
        const overlay = document.getElementById('brand-intro-overlay');
        if (overlay) {
            overlay.classList.remove('intro-hidden');
            overlay.style.display = 'flex';
            overlay.style.opacity = '1';
            document.body.classList.add('intro-locked');
            document.documentElement.classList.add('intro-locked');
            runCinematicIntroTimeline(overlay);
        }
    };

    // Auto initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBrandIntro);
    } else {
        initBrandIntro();
    }
})();
