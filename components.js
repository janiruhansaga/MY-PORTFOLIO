const navbarHTML = `
    <header id="global-nav-wrap">
        <nav id="global-nav" aria-label="Primary Navigation">
            <a href="index.html" class="logo cursor-hover-trigger" data-cursor="HOME">
                <span class="logo-mark" aria-hidden="true">JH</span>
                <span class="logo-text">Janiru Hansaga</span>
            </a>

            <ul class="nav-links" id="navLinks">
                <li><a href="index.html" class="nav-link cursor-hover-trigger" data-nav="index.html" data-cursor="HOME">Home</a></li>
                <li><a href="index.html#creations" class="nav-link cursor-hover-trigger" data-cursor="CREATIONS">My Creations</a></li>
                <li><a href="index.html#about" class="nav-link cursor-hover-trigger" data-nav="about.html" data-cursor="ABOUT">About Me</a></li>
                <li><a href="index.html#work" class="nav-link cursor-hover-trigger" data-cursor="WORK">Work</a></li>
                <li><a href="https://jhnexustoollk.vercel.app/" target="_blank" rel="noopener noreferrer" class="nav-link cursor-hover-trigger" data-cursor="TOOLKIT">Toolkit</a></li>
                <li><a href="download.html" class="nav-link cursor-hover-trigger" data-nav="download.html" data-cursor="DOWNLOADS">Downloads</a></li>
                <li class="nav-mobile-cta-item">
                    <a href="contact.html" class="nav-cta nav-cta-mobile">Get in Touch <i class="fa-solid fa-arrow-right"></i></a>
                </li>
            </ul>

            <div class="nav-actions">
                <a href="contact.html" class="nav-cta cursor-hover-trigger" data-nav="contact.html" data-cursor="CONTACT">Contact</a>
                <button type="button" class="hamburger" id="navHamburger" aria-label="Toggle navigation menu" aria-expanded="false" onclick="toggleMenu()">
                    <i class="fa-solid fa-bars"></i>
                </button>
            </div>
        </nav>
    </header>
`;

const footerHTML = `
    <footer id="global-footer">
        <div class="footer-content">
            <div class="footer-top">
                <div class="footer-brand">
                    <a href="index.html" class="footer-logo">
                        <span class="logo-mark" aria-hidden="true">JH</span>
                        <span>Janiru Hansaga</span>
                    </a>
                    <p>Engineering refined digital experiences, interactive web applications, and scalable software architectures.</p>
                </div>

                <div class="footer-links-group">
                    <div class="footer-col">
                        <h4>Navigation</h4>
                        <ul>
                            <li><a href="index.html">Home</a></li>
                            <li><a href="index.html#creations">My Creations</a></li>
                            <li><a href="index.html#about">About Me</a></li>
                            <li><a href="index.html#work">Selected Work</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Resources</h4>
                        <ul>
                            <li><a href="https://jhnexustoollk.vercel.app/" target="_blank" rel="noopener noreferrer">Online Toolkit</a></li>
                            <li><a href="download.html">Downloads</a></li>
                            <li><a href="post.html">Articles</a></li>
                            <li><a href="contact.html">Contact</a></li>
                        </ul>
                    </div>
                </div>

                <div class="footer-connect">
                    <h4>Connect</h4>
                    <div class="footer-socials">
                        <a href="https://www.facebook.com/janiruofficial" class="social-hacker-link cursor-hover-trigger" target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook" data-cursor="FB"><i class="fa-brands fa-facebook-f"></i></a>
                        <a href="https://www.instagram.com/janiruofficial/" class="social-hacker-link cursor-hover-trigger" target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram" data-cursor="IG"><i class="fa-brands fa-instagram"></i></a>
                        <a href="https://whatsapp.com/channel/0029VbBx2Y75kg7DlgHl8109" class="social-hacker-link cursor-hover-trigger" target="_blank" rel="noopener noreferrer" title="WhatsApp Channel" aria-label="WhatsApp Channel" data-cursor="WA"><i class="fa-brands fa-whatsapp"></i></a>
                    </div>
                </div>
            </div>

            <div class="footer-bottom">
                <p>&copy; 2026 Janiru Hansaga. All rights reserved.</p>
                <p class="footer-location"><i class="fa-solid fa-location-dot"></i> Colombo, Sri Lanka</p>
            </div>
        </div>
    </footer>
`;

// Inject shared components & global assets
document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector('link[href*="family=Inter"]')) {
        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap';
        document.head.appendChild(fontLink);
    }

    if (!document.querySelector('link[href*="font-awesome"]')) {
        const faLink = document.createElement('link');
        faLink.rel = 'stylesheet';
        faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
        document.head.appendChild(faLink);
    }

    if (!document.querySelector('link[href="style.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'style.css';
        document.head.appendChild(link);
    }

    // Load site-wide Christmas Vibe (snowfall, fairy lights & Santa sleigh)
    if (!document.querySelector('link[href="christmas.css"]')) {
        const xmasCss = document.createElement('link');
        xmasCss.rel = 'stylesheet';
        xmasCss.href = 'christmas.css';
        document.head.appendChild(xmasCss);
    }
    if (!document.querySelector('script[src="christmas.js"]') && !window.__christmasVibeInitialized) {
        const xmasScript = document.createElement('script');
        xmasScript.src = 'christmas.js';
        document.body.appendChild(xmasScript);
    }

    const legacyNav = document.querySelector('body > .navbar, main > .navbar');
    if (legacyNav) {
        legacyNav.style.display = 'none';
    }

    if (!document.getElementById('global-nav-wrap')) {
        document.body.insertAdjacentHTML('afterbegin', navbarHTML);
    }

    if (!document.getElementById('global-footer')) {
        document.body.insertAdjacentHTML('beforeend', footerHTML);
    }

    const nav = document.getElementById('global-nav');
    const navLinksContainer = document.getElementById('navLinks');

    // Active link highlighting based on current route
    const rawPage = window.location.pathname.split("/").pop();
    const currentPage = rawPage && rawPage.length > 0 ? rawPage : "index.html";
    const allNavLinks = document.querySelectorAll('#global-nav .nav-link, #global-nav .nav-cta');

    allNavLinks.forEach(link => {
        const navMatch = link.getAttribute('data-nav');
        if (navMatch && navMatch === currentPage) {
            link.classList.add('active');
        }
    });

    // Close mobile menu when clicking a link
    if (navLinksContainer) {
        navLinksContainer.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinksContainer.classList.contains('active')) {
                    closeMenu();
                }
            });
        });
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!nav || !navLinksContainer) return;
        if (navLinksContainer.classList.contains('active') && !nav.contains(e.target)) {
            closeMenu();
        }
    });

    // Close mobile menu on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinksContainer && navLinksContainer.classList.contains('active')) {
            closeMenu();
        }
    });
});

function closeMenu() {
    const nav = document.getElementById("navLinks");
    const btn = document.getElementById("navHamburger");
    const icon = btn ? btn.querySelector("i") : null;
    if (nav) nav.classList.remove("active");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (icon) {
        icon.classList.remove("fa-xmark");
        icon.classList.add("fa-bars");
    }
}

function toggleMenu() {
    const nav = document.getElementById("navLinks");
    const btn = document.getElementById("navHamburger");
    const icon = btn ? btn.querySelector("i") : null;
    if (!nav) return;

    const isOpen = nav.classList.toggle("active");
    if (btn) btn.setAttribute("aria-expanded", String(isOpen));
    if (icon) {
        if (isOpen) {
            icon.classList.remove("fa-bars");
            icon.classList.add("fa-xmark");
        } else {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }
    }
}
