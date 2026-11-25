/**
 * MY CREATIONS — Centralized Creative Portfolio & Responsive Embedded Video Gallery
 *
 * HOW TO ADD MORE CREATIONS:
 * Append an object to `window.MY_CREATIONS_DATA` below.
 * Supports:
 *   - Google Drive sharing links (automatically converted to responsive 16:9 /preview iframe)
 *   - YouTube URLs (automatically converted to responsive 16:9 embedded player)
 *   - Locally hosted video files (.mp4 / .webm)
 *   - Static AI Art / Creative Project cards
 *
 * Schema:
 * {
 *   id: "unique-slug",
 *   title: "Project Title",
 *   description: "Short description of the creation.",
 *   category: "AI Videos" | "AI Art" | "Creative Projects",
 *   date: "2026",                      // Optional
 *   thumbnail: "optional/thumb.jpg",   // Optional (auto-derived for Google Drive / YouTube)
 *   videoUrl: "https://drive.google.com/file/d/.../view?usp=sharing",
 *   externalUrl: "https://..."         // Optional (for non-video external projects only)
 * }
 */

window.MY_CREATIONS_DATA = [
    {
        id: "revolution-26-trailer",
        title: "Revolution '26 Trailer",
        description: "AI-generated cinematic trailer production created for Revolution '26.",
        category: "AI Videos",
        date: "2026",
        videoUrl: "https://drive.google.com/file/d/1eeCZl6AmFFWjFLmd5FVnSdASlPZD83gS/view?usp=sharing"
    },
    {
        id: "prefect-day-trailer-2026",
        title: "Prefect Day Trailer 2026",
        description: "AI-generated promotional trailer production crafted for Prefect Day 2026.",
        category: "AI Videos",
        date: "2026",
        videoUrl: "https://drive.google.com/file/d/1lqps7kmG-N2gsaBe2ZrjJoVF36sLgIfB/view?usp=sharing"
    }
];

(function () {
    "use strict";

    const CATEGORIES = ["All", "AI Videos", "AI Art", "Creative Projects"];
    let activeCategory = "All";
    let activeTheaterIndex = null;
    let lastFocusedTrigger = null;

    function escapeHTML(str) {
        if (typeof str !== "string") return "";
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    /**
     * Extract Google Drive File ID from sharing, preview, open, or uc URLs.
     * Supports:
     *   - https://drive.google.com/file/d/<ID>/view?usp=sharing
     *   - https://drive.google.com/file/d/<ID>/view?usp=drive_link
     *   - https://drive.google.com/file/d/<ID>/preview
     *   - https://drive.google.com/file/d/<ID>
     *   - https://drive.google.com/a/<domain>/file/d/<ID>/view
     *   - https://drive.google.com/open?id=<ID>
     *   - https://drive.google.com/uc?id=<ID>
     */
    function getGoogleDriveFileId(url) {
        if (!url || typeof url !== "string") return null;
        const trimmed = url.trim();
        const patterns = [
            /drive\.google\.com\/(?:a\/[^/]+\/)?file\/d\/([A-Za-z0-9_-]{10,})/,
            /drive\.google\.com\/(?:open|uc|thumbnail)\?(?:[^#]*&)?id=([A-Za-z0-9_-]{10,})/
        ];
        for (const regex of patterns) {
            const match = trimmed.match(regex);
            if (match && match[1]) return match[1];
        }
        return null;
    }

    function getGoogleDriveEmbedUrl(url) {
        const fileId = getGoogleDriveFileId(url);
        return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : null;
    }

    function getGoogleDriveThumbnailUrl(url) {
        const fileId = getGoogleDriveFileId(url);
        return fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200` : null;
    }

    /**
     * Extract YouTube Video ID & responsive embed URL (no forced autoplay).
     */
    function getYouTubeVideoId(url) {
        if (!url || typeof url !== "string") return null;
        const match = url.match(
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
        );
        return match && match[1] ? match[1] : null;
    }

    function getYouTubeEmbedUrl(url) {
        const videoId = getYouTubeVideoId(url);
        return videoId
            ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`
            : null;
    }

    function resolveThumbnailUrl(item) {
        if (item.thumbnail) return item.thumbnail;
        if (item.videoUrl) {
            const driveThumb = getGoogleDriveThumbnailUrl(item.videoUrl);
            if (driveThumb) return driveThumb;
            const ytId = getYouTubeVideoId(item.videoUrl);
            if (ytId) return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        }
        return "";
    }

    /**
     * Build the responsive embedded player markup for a creation item.
     * - No fixed pixel dimensions (CSS handles 100% width & 16:9 ratio).
     * - No forced autoplay; visitors start playback manually.
     * - No blocking overlays over the iframe.
     * - No download buttons or direct download links.
     */
    function buildEmbeddedPlayerHTML(item, loadingMode) {
        const safeTitle = escapeHTML(item.title || "Embedded Video");
        const driveEmbed = getGoogleDriveEmbedUrl(item.videoUrl);
        const ytEmbed = getYouTubeEmbedUrl(item.videoUrl);

        if (driveEmbed) {
            return `
                <div class="creation-video-backdrop" aria-hidden="true">
                    <span class="creation-video-loader-dot"></span>
                    <span>Loading video player&hellip;</span>
                </div>
                <iframe
                    class="creation-video-iframe"
                    src="${escapeHTML(driveEmbed)}"
                    title="${safeTitle}"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope"
                    allowfullscreen
                    loading="${loadingMode || "lazy"}"
                    referrerpolicy="strict-origin-when-cross-origin"
                ></iframe>
            `;
        }

        if (ytEmbed) {
            return `
                <iframe
                    class="creation-video-iframe"
                    src="${escapeHTML(ytEmbed)}"
                    title="${safeTitle}"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowfullscreen
                    loading="${loadingMode || "lazy"}"
                    referrerpolicy="strict-origin-when-cross-origin"
                ></iframe>
            `;
        }

        const thumb = resolveThumbnailUrl(item);
        return `
            <video
                class="creation-video-native"
                controls
                controlsList="nodownload"
                disablePictureInPicture
                oncontextmenu="return false;"
                playsinline
                preload="metadata"
                ${thumb ? `poster="${escapeHTML(thumb)}"` : ""}
            >
                <source src="${escapeHTML(item.videoUrl || "")}">
                Your browser does not support HTML5 video playback.
            </video>
        `;
    }

    function renderFilters(container) {
        if (!container) return;
        container.innerHTML = CATEGORIES.map((cat) => {
            const isActive = cat === activeCategory;
            return `<button type="button" class="creations-filter-btn${isActive ? " active" : ""}" data-category="${escapeHTML(cat)}" aria-pressed="${isActive}">${escapeHTML(cat)}</button>`;
        }).join("");

        container.querySelectorAll(".creations-filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeCategory = btn.getAttribute("data-category") || "All";
                renderFilters(container);
                renderGrid();
            });
        });
    }

    function renderEmptyState(category) {
        const heading =
            category === "All"
                ? "No creations published yet"
                : `No ${category} published yet`;

        const subtitle =
            category === "All"
                ? "This creative showcase is ready for upcoming AI videos, cinematic productions, AI art, and personal experiments."
                : `No items have been added under ${category} yet. Check back soon or explore another category.`;

        return `
            <div class="creations-empty-state" role="status">
                <div class="creations-empty-icon" aria-hidden="true">
                    <i class="fa-solid fa-clapperboard"></i>
                </div>
                <h3 class="creations-empty-title">${escapeHTML(heading)}</h3>
                <p class="creations-empty-desc">${escapeHTML(subtitle)}</p>
                <div class="creations-empty-tags" aria-hidden="true">
                    <span>AI Videos</span>
                    <span>AI Cinematic Productions</span>
                    <span>AI Art</span>
                    <span>Creative Experiments</span>
                </div>
            </div>
        `;
    }

    function renderCard(item, index) {
        const hasVideo = Boolean(item.videoUrl);
        const isGoogleDrive = Boolean(getGoogleDriveFileId(item.videoUrl));
        const hasExternal = Boolean(item.externalUrl) && !isGoogleDrive;
        const dateHTML = item.date
            ? `<span class="creation-date">${escapeHTML(item.date)}</span>`
            : "";

        let mediaHTML = "";
        let footerHTML = "";

        if (hasVideo) {
            mediaHTML = `
                <div class="creation-video-container" data-video-slot="${index}">
                    ${buildEmbeddedPlayerHTML(item, "lazy")}
                </div>
            `;
            footerHTML = `
                <div class="creation-card-footer creation-video-footer">
                    <span class="creation-player-hint">
                        <i class="fa-solid fa-circle-play" aria-hidden="true"></i>
                        Tap player to watch
                    </span>
                    <button type="button" class="creation-action-btn" data-open-theater="${index}" aria-label="Open ${escapeHTML(item.title || "video")} in theater view">
                        <i class="fa-solid fa-expand" aria-hidden="true"></i>
                        <span>Theater View</span>
                    </button>
                </div>
            `;
        } else {
            const thumbSrc = resolveThumbnailUrl(item);
            mediaHTML = `
                <div class="creation-thumb-wrap">
                    <div class="creation-thumb-fallback" aria-hidden="true">
                        <span class="creation-thumb-fallback-label">${escapeHTML(item.category || "Creative Project")}</span>
                    </div>
                    ${thumbSrc ? `<img src="${escapeHTML(thumbSrc)}" alt="${escapeHTML(item.title || "Creation thumbnail")}" class="creation-thumb" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">` : ""}
                </div>
            `;
            if (hasExternal) {
                footerHTML = `
                    <div class="creation-card-footer">
                        <a href="${escapeHTML(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="creation-action-btn">
                            View Project <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                        </a>
                    </div>
                `;
            }
        }

        return `
            <article class="creation-card${hasVideo ? " is-video-card" : ""}" data-creation-id="${escapeHTML(item.id || String(index))}">
                ${mediaHTML}
                <div class="creation-card-body">
                    <div class="creation-card-meta">
                        <span class="creation-category-badge">${escapeHTML(item.category || "Creative Projects")}</span>
                        ${dateHTML}
                    </div>
                    <h3 class="creation-card-title">${escapeHTML(item.title || "Untitled Creation")}</h3>
                    <p class="creation-card-desc">${escapeHTML(item.description || "")}</p>
                    ${footerHTML}
                </div>
            </article>
        `;
    }

    function renderGrid() {
        const gridEl = document.getElementById("creationsGrid");
        if (!gridEl) return;

        const items = Array.isArray(window.MY_CREATIONS_DATA) ? window.MY_CREATIONS_DATA : [];
        const filtered =
            activeCategory === "All"
                ? items
                : items.filter((item) => item && item.category === activeCategory);

        if (filtered.length === 0) {
            gridEl.classList.add("is-empty");
            gridEl.innerHTML = renderEmptyState(activeCategory);
            return;
        }

        gridEl.classList.remove("is-empty");
        gridEl.innerHTML = filtered
            .map((item) => {
                const originalIndex = items.indexOf(item);
                return renderCard(item, originalIndex);
            })
            .join("");

        gridEl.querySelectorAll("[data-open-theater]").forEach((trigger) => {
            trigger.addEventListener("click", (e) => {
                e.stopPropagation();
                const idx = parseInt(trigger.getAttribute("data-open-theater"), 10);
                if (!Number.isNaN(idx) && items[idx]) {
                    lastFocusedTrigger = trigger;
                    openVideoModal(items[idx], idx);
                }
            });
        });
    }

    // Responsive Theater View Modal (Portrait & Landscape Safe — No Overlays / No Download Controls)
    function ensureModalMarkup() {
        if (document.getElementById("creationVideoModal")) return;

        const modalHTML = `
            <div id="creationVideoModal" class="video-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="videoModalTitle" hidden>
                <div class="video-modal-dialog">
                    <div class="video-modal-header">
                        <div class="video-modal-heading-group">
                            <span id="videoModalCategory" class="creation-category-badge"></span>
                            <h3 id="videoModalTitle" class="video-modal-title"></h3>
                        </div>
                        <button type="button" id="videoModalClose" class="video-modal-close" aria-label="Close theater view">
                            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                    </div>
                    <div id="videoModalPlayer" class="video-modal-player"></div>
                    <div id="videoModalFooter" class="video-modal-footer">
                        <p id="videoModalDesc" class="video-modal-desc"></p>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML("beforeend", modalHTML);

        const backdrop = document.getElementById("creationVideoModal");
        const closeBtn = document.getElementById("videoModalClose");

        closeBtn.addEventListener("click", closeVideoModal);
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeVideoModal();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !backdrop.hidden) {
                closeVideoModal();
            }
        });
    }

    function pauseInlineSlot(index) {
        const slot = document.querySelector(`[data-video-slot="${index}"]`);
        if (!slot) return;
        slot.innerHTML = `
            <div class="creation-video-paused-state">
                <i class="fa-solid fa-expand" aria-hidden="true"></i>
                <span>Viewing in Theater Mode</span>
            </div>
        `;
    }

    function restoreInlineSlot(index) {
        const items = Array.isArray(window.MY_CREATIONS_DATA) ? window.MY_CREATIONS_DATA : [];
        const item = items[index];
        const slot = document.querySelector(`[data-video-slot="${index}"]`);
        if (!item || !slot) return;
        slot.innerHTML = buildEmbeddedPlayerHTML(item, "lazy");
    }

    function openVideoModal(item, index) {
        ensureModalMarkup();
        const backdrop = document.getElementById("creationVideoModal");
        const titleEl = document.getElementById("videoModalTitle");
        const categoryEl = document.getElementById("videoModalCategory");
        const descEl = document.getElementById("videoModalDesc");
        const playerEl = document.getElementById("videoModalPlayer");
        const closeBtn = document.getElementById("videoModalClose");

        if (activeTheaterIndex !== null && activeTheaterIndex !== index) {
            restoreInlineSlot(activeTheaterIndex);
        }
        activeTheaterIndex = index;
        pauseInlineSlot(index);

        titleEl.textContent = item.title || "Video Preview";
        categoryEl.textContent = item.category || "AI Videos";
        descEl.textContent = item.description || "";
        playerEl.innerHTML = buildEmbeddedPlayerHTML(item, "eager");

        backdrop.hidden = false;
        backdrop.scrollTop = 0;
        requestAnimationFrame(() => {
            backdrop.classList.add("is-open");
            if (closeBtn) closeBtn.focus();
        });
        document.body.style.overflow = "hidden";
    }

    function closeVideoModal() {
        const backdrop = document.getElementById("creationVideoModal");
        const playerEl = document.getElementById("videoModalPlayer");
        if (!backdrop || backdrop.hidden) return;

        backdrop.classList.remove("is-open");
        const restoreIdx = activeTheaterIndex;
        activeTheaterIndex = null;

        setTimeout(() => {
            backdrop.hidden = true;
            if (playerEl) playerEl.innerHTML = "";
            document.body.style.overflow = "";
            if (restoreIdx !== null) {
                restoreInlineSlot(restoreIdx);
            }
            if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
                lastFocusedTrigger.focus();
                lastFocusedTrigger = null;
            }
        }, 180);
    }

    window.renderMyCreations = function () {
        const filtersEl = document.getElementById("creationsFilters");
        renderFilters(filtersEl);
        renderGrid();
    };

    document.addEventListener("DOMContentLoaded", () => {
        if (document.getElementById("creationsGrid")) {
            ensureModalMarkup();
            window.renderMyCreations();
        }
    });
})();
