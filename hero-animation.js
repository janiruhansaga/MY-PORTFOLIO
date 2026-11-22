/**
 * Minimal Interaction Utilities
 * All scroll-based animations, GSAP ScrollTrigger, parallax, and entrance delays removed.
 * Only lightweight pointer interaction utilities remain.
 */

document.addEventListener("DOMContentLoaded", () => {
    const cursor = document.getElementById("custom-cursor");
    const cursorDot = cursor ? cursor.querySelector(".cursor-dot") : null;
    const cursorRing = cursor ? cursor.querySelector(".cursor-ring") : null;
    const cursorText = document.getElementById("cursor-text");

    if (!cursor || window.matchMedia("(pointer: coarse)").matches) return;

    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (cursorDot) {
            cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        }
        cursor.classList.add("active");
    });

    function animateCursorRing() {
        ringX += (mouseX - ringX) * 0.22;
        ringY += (mouseY - ringY) * 0.22;

        if (cursorRing) {
            cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        }
        requestAnimationFrame(animateCursorRing);
    }
    animateCursorRing();

    document.addEventListener("mouseover", (e) => {
        const trigger = e.target.closest(".cursor-hover-trigger, a, button, .btn, .editorial-item, .work-card, .featured-card");
        if (trigger) {
            cursor.classList.add("hovering");
            const customLabel = trigger.getAttribute("data-cursor");
            if (customLabel && cursorText) {
                cursorText.textContent = customLabel;
                cursor.classList.add("has-text");
            }
        }
    });

    document.addEventListener("mouseout", (e) => {
        const trigger = e.target.closest(".cursor-hover-trigger, a, button, .btn, .editorial-item, .work-card, .featured-card");
        if (trigger) {
            cursor.classList.remove("hovering", "has-text");
            if (cursorText) cursorText.textContent = "";
        }
    });
});
