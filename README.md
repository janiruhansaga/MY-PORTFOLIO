# NovaTab — Modern Glassmorphism Browser Dashboard

NovaTab transforms your default browser new-tab into a customizable, privacy-first productivity environment. Built with modern Manifest V3 and glassmorphic aesthetics, it delivers desktop-grade fluidity, dynamic video and image wallpapers, modular widgets, and categorized app shortcuts.

---

## Key Features

### 1. Dynamic Wallpaper & Video Engine
- **Live Video Wallpapers**: Upload MP4 and WEBM videos with automatic looping, hardware-accelerated playback, and auto-pause when switching tabs to preserve battery and CPU.
- **High-Resolution Images & Presets**: Built-in curated presets (Cosmic Aurora, Deep Space Nebula, Emerald Forest, Sunset Twilight, Frosted Crystal, Midnight Cyber).
- **CSS Filter Controls**: Live sliders for Brightness (30–150%), Blur (0–30px), Saturation (0–200%), Contrast (50–150%), Dark Overlay Tint & Opacity (0–90%), and Video Playback Speed (0.5x–2.0x).
- **Zero Quota Worries**: Media files (images and videos) are stored directly in browser **IndexedDB**, preventing localStorage quota limitations.

### 2. Floating Glass Omnibar & Navigation
- **Workspace Switcher**: Organize your day with switchable tabs (`HOME`, `PROJECTS`, `+ Add Custom Workspace`).
- **Multi-Engine Search**: Switch between Google, Bing, DuckDuckGo, and Brave Search with one click.
- **Global Hotkey**: Press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>Cmd</kbd> + <kbd>K</kbd>) from anywhere to jump into search. Automatically detects direct URLs.
- **Telemetry Chips**: Live weather chip, date chip, live time chip, ambient sound toggle, fullscreen mode toggle, and settings gear.

### 3. Glassmorphic App Shortcuts
- **Pre-Configured Categories**: WORK, AI, SOCIAL, ENTERTAINMENT, LEARN, FINANCE.
- **Full CRUD Management**: Add, edit, or delete any shortcut and category.
- **Auto-Retrieved High-Res Favicons**: Auto-fetches crisp 128px icons with offline fallback badges.
- **Drag & Drop Reordering**: Drag shortcuts inside or across categories, and reorder categories with smooth animations.

### 4. Modular Productivity Suite
- **Digital Clock & Greeting**: 12h/24h formats, pulsing seconds toggle, time-of-day personalized greeting, and daily curated inspirational quotes.
- **Live Weather**: 100% free open-source weather powered by Open-Meteo (zero API keys needed!), automatic geolocation, custom city search, Celsius/Fahrenheit toggle, and 5-day forecast.
- **Interactive Calendar**: Full month view with prev/next navigation, "Today" button, and local event scheduling.
- **Pomodoro Focus Timer**: Focus (25m), Short Break (5m), and Long Break (15m) sprints with circular SVG progress, pleasant synthesized audio bell, and native desktop notifications.
- **Quick Notes**: Multi-note notepad with debounced auto-saving.
- **To-Do Checklist**: Task counter, filter tabs (All, Active, Completed), checkbox strikethroughs, and clear completed actions.
- **Procedural Ambient Sounds**: Relaxing ambient audio (Rain, Ocean Waves, Campfire, Forest Wind) synthesized purely via Web Audio API—100% offline with zero external audio assets!

### 5. Settings, Themes & Privacy
- **Preset Themes**: Dark Glass, Light Glass, Forest Emerald, Midnight Cyber, Sunset Amber, Ocean Breeze.
- **Custom Accent Color Picker & Frosted Blur Adjuster**.
- **Widget Visibility Toggles**: Enable or disable any widget card in real time.
- **1-Click Backup & Restore**: Export all preferences, notes, tasks, and shortcuts to `nova-tab-backup.json` and restore seamlessly.
- **100% Offline & Private**: Zero telemetry, no analytics, no external databases, no logins required.

---

## Installation Guide

### Google Chrome / Microsoft Edge / Brave / Opera / Vivaldi

1. Open your browser extension management page:
   - **Chrome**: Navigate to `chrome://extensions`
   - **Edge**: Navigate to `edge://extensions`
   - **Brave**: Navigate to `brave://extensions`
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click the **Load unpacked** button.
4. Select the project directory:
   ```
   h:\browser upgrade extetion\
   ```
5. Open a new tab (<kbd>Ctrl</kbd> + <kbd>T</kbd>) and enjoy NovaTab!

### Firefox Adaptation

To run in Mozilla Firefox:
1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `manifest.json` in the root folder.
*(Note: Firefox supports Manifest V3 for `chrome_url_overrides.newtab` with standard WebExtensions APIs).*

---

## Project Structure

```
novatab/
├── manifest.json              # Extension manifest V3
├── package.json               # Package info and build scripts
├── README.md                  # Documentation and user guide
├── icons/                     # Extension icons (16, 32, 48, 128 px)
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-48.png
│   └── icon-128.png
└── src/
    ├── index.html             # New Tab dashboard DOM
    ├── css/
    │   ├── reset.css          # CSS reset & base
    │   ├── variables.css      # Design tokens, themes & glass variables
    │   ├── glass.css          # Glassmorphism panels, chips & buttons
    │   ├── main.css           # Top bar, grid layout & animations
    │   ├── widgets.css        # Widget layouts (weather, pomodoro, etc.)
    │   ├── settings.css       # Settings drawer & modals
    │   └── responsive.css     # Responsive layouts for all screen sizes
    └── js/
        ├── app.js             # Main application orchestrator
        ├── storage.js         # LocalStorage & IndexedDB binary media layer
        ├── wallpaper.js       # Live video, image & filter engine
        ├── shortcuts.js       # Category & shortcut CRUD and favicon resolver
        ├── dragdrop.js        # Drag-and-drop controller
        ├── search.js          # Omnibar multi-engine search & hotkeys
        ├── clock.js           # Live clock, greeting & quote manager
        ├── weather.js         # Free Open-Meteo weather & cache
        ├── calendar.js        # Interactive calendar & event scheduler
        ├── pomodoro.js        # Pomodoro timer with Web Audio chime
        ├── notes.js           # Auto-saving multi-note manager
        ├── todo.js            # Task checklist manager
        ├── ambient.js         # Procedural Web Audio ambient generator
        ├── widgets.js         # Widget visibility coordinator
        ├── settings.js        # Settings drawer & theme engine
        ├── onboarding.js      # First-run welcome tour
        └── utils.js           # Sanitization, audio chime & toast helpers
```

---

## Publishing to the Chrome Web Store

1. Run the packaging command:
   ```bash
   npm run package
   ```
   Or create a ZIP of `manifest.json`, `icons/`, `src/`, and `README.md`.
2. Visit the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole).
3. Click **New Item** and upload `novatab-extension.zip`.
4. Fill in the store listing details, screenshots, and submit for review.
