/**
 * MY CREATIONS — Centralized Creative Portfolio & Embedded Video Gallery
 *
 * HOW TO ADD MORE CREATIONS:
 * Append an object to `window.MY_CREATIONS_DATA` below.
 * Supports:
 *   - Google Drive sharing links (automatically converted to embedded /preview player)
 *   - YouTube URLs (automatically converted to embedded player)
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
     * Extract Google Drive File ID from standard sharing / preview URLs.
     * Supports:
     *   - https://drive.google.com/file/d/<ID>/view?usp=sharing
     *   - https://drive.google.com/file/d/<ID>/preview
     *   - https://drive.google.com/open?id=<ID>
     *   - https://drive.google.com/uc?id=<ID>
     */
    function getGoogleDriveFileId(url) {
        if (!url || typeof url !== "string") return null;
        const patterns = [
            /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/,
            /drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([A-Za-z0-9_-]+)/
        ];
        for (const regex of patterns) {
            const match = url.match(regex);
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
     * Extract YouTube Video ID & embed URL.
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
            ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`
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
        const thumbSrc = resolveThumbnailUrl(item);
        const dateHTML = item.date
            ? `<span class="creation-date">${escapeHTML(item.date)}</span>`
            : "";

        let actionHTML = "";
        if (hasVideo) {
            actionHTML = `<button type="button" class="creation-action-btn" data-open-video="${index}">
                <i class="fa-solid fa-play"></i> Watch Video
            </button>`;
        } else if (hasExternal) {
            actionHTML = `<a href="${escapeHTML(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="creation-action-btn">
                View Project <i class="fa-solid fa-arrow-up-right-from-square"></i>
            </a>`;
        }

        return `
            <article class="creation-card${hasVideo ? " is-video-card" : ""}" ${hasVideo ? `data-open-video="${index}" tabindex="0" role="button" aria-label="Play ${escapeHTML(item.title || "video")}"` : ""}>
                <div class="creation-thumb-wrap">
                    <div class="creation-thumb-fallback" aria-hidden="true">
                        <span class="creation-thumb-fallback-label">${escapeHTML(item.category || "AI Video")}</span>
                    </div>
                    ${thumbSrc ? `<img src="${escapeHTML(thumbSrc)}" alt="${escapeHTML(item.title || "Creation thumbnail")}" class="creation-thumb" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">` : ""}
                    ${hasVideo ? `<span class="creation-play-badge" aria-hidden="true"><i class="fa-solid fa-play"></i></span>` : ""}
                </div>
                <div class="creation-card-body">
                    <div class="creation-card-meta">
                        <span class="creation-category-badge">${escapeHTML(item.category || "Creative Projects")}</span>
                        ${dateHTML}
                    </div>
                    <h3 class="creation-card-title">${escapeHTML(item.title || "Untitled Creation")}</h3>
                    <p class="creation-card-desc">${escapeHTML(item.description || "")}</p>
                    ${actionHTML ? `<div class="creation-card-footer">${actionHTML}</div>` : ""}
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

        gridEl.querySelectorAll("[data-open-video]").forEach((trigger) => {
            const handleOpen = (e) => {
                if (e.target.closest("a")) return;
                e.stopPropagation();
                const idx = parseInt(trigger.getAttribute("data-open-video"), 10);
                if (!Number.isNaN(idx) && items[idx]) {
                    openVideoModal(items[idx]);
                }
            };

            trigger.addEventListener("click", handleOpen);
            if (trigger.tagName === "ARTICLE") {
                trigger.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleOpen(e);
                    }
                });
            }
        });
    }

    // In-Page Video Viewing Modal (Embedded Player — No External Redirect / No Download Controls)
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
                        <button type="button" id="videoModalClose" class="video-modal-close" aria-label="Close video player">
                            <i class="fa-solid fa-xmark"></i>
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

    function openVideoModal(item) {
        ensureModalMarkup();
        const backdrop = document.getElementById("creationVideoModal");
        const titleEl = document.getElementById("videoModalTitle");
        const categoryEl = document.getElementById("videoModalCategory");
        const descEl = document.getElementById("videoModalDesc");
        const playerEl = document.getElementById("videoModalPlayer");

        titleEl.textContent = item.title || "Video Preview";
        categoryEl.textContent = item.category || "AI Videos";
        descEl.textContent = item.description || "";

        const driveEmbed = getGoogleDriveEmbedUrl(item.videoUrl);
        const ytEmbed = getYouTubeEmbedUrl(item.videoUrl);

        if (driveEmbed) {
            playerEl.innerHTML = `
                <iframe src="${escapeHTML(driveEmbed)}" title="${escapeHTML(item.title || "Embedded Video")}" allow="autoplay; fullscreen" allowfullscreen loading="eager" referrerpolicy="no-referrer-when-downgrade"></iframe>
                <div class="drive-popout-mask" aria-hidden="true" title="Embedded preview">
                    <span>JH</span>
                </div>
            `;
        } else if (ytEmbed) {
            playerEl.innerHTML = `<iframe src="${escapeHTML(ytEmbed)}" title="${escapeHTML(item.title || "Embedded Video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
        } else {
            const thumb = resolveThumbnailUrl(item);
            playerEl.innerHTML = `<video controls controlsList="nodownload" disablePictureInPicture oncontextmenu="return false;" autoplay playsinline preload="metadata" poster="${escapeHTML(thumb)}">
                <source src="${escapeHTML(item.videoUrl || "")}">
                Your browser does not support HTML5 video playback.
            </video>`;
        }

        backdrop.hidden = false;
        requestAnimationFrame(() => {
            backdrop.classList.add("is-open");
        });
        document.body.style.overflow = "hidden";
    }

    function closeVideoModal() {
        const backdrop = document.getElementById("creationVideoModal");
        const playerEl = document.getElementById("videoModalPlayer");
        if (!backdrop) return;

        backdrop.classList.remove("is-open");
        setTimeout(() => {
            backdrop.hidden = true;
            if (playerEl) playerEl.innerHTML = "";
            document.body.style.overflow = "";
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
