/* music.js - All-in-One Music Player Script */

document.addEventListener("DOMContentLoaded", function () {
    // 1. සින්දුවේ නම මෙතනට දෙන්න (ෆෝල්ඩර් එකේ තියෙන නමම වෙන්න ඕන)
    const musicFile = "music.mp3"; 

    // --- HTML බට්න් එක සහ CSS ඔටෝම ඇඩ් කරන කොටස ---
    const style = document.createElement('style');
    style.innerHTML = `
        .music-btn-fixed {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 46px;
            height: 46px;
            background: rgba(16, 20, 32, 0.78);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.16);
            cursor: pointer;
            box-shadow: 0 10px 26px -6px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 950;
            transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .music-btn-fixed:hover {
            transform: translateY(-2px);
            border-color: rgba(167, 139, 250, 0.65);
            box-shadow: 0 12px 28px -6px rgba(139, 92, 246, 0.45);
        }
        .music-btn-fixed i {
            font-size: 16px;
            color: #F4F7FC;
            transition: color 0.25s ease;
        }
        .music-btn-fixed:hover i {
            color: #C4B5FD;
        }
        .music-btn-fixed.music-pulse {
            background: linear-gradient(135deg, #8B5CF6, #3B82F6);
            border-color: rgba(255, 255, 255, 0.35);
            animation: pulse-animation 2.2s infinite;
        }
        .music-btn-fixed.music-pulse i {
            color: #FFFFFF;
        }
        @keyframes pulse-animation {
            0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.5); }
            70% { box-shadow: 0 0 0 12px rgba(139, 92, 246, 0); }
            100% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
        }
        @media (max-width: 768px) {
            .music-btn-fixed {
                right: 18px;
                width: 42px;
                height: 42px;
            }
        }
    `;
    document.head.appendChild(style);

    // බට්න් එක හදමු
    const btn = document.createElement('button');
    btn.className = "music-btn-fixed";
    btn.id = "globalMusicBtn";
    btn.setAttribute("aria-label", "Toggle background music");
    btn.setAttribute("title", "Toggle ambient audio");
    btn.innerHTML = '<i class="fa-solid fa-music"></i>'; // අයිකන් එක
    document.body.appendChild(btn);

    // Audio Player එක හදමු
    const audio = new Audio(musicFile);
    audio.loop = true; // දිගටම Play වෙන්න
    audio.volume = 0.5; // සද්දේ 50%

    // --- Logic කොටස (මතක තියාගන්න සිස්ටම් එක) ---
    
    // කලින් ON කරලද තිබ්බේ?
    let isPlaying = localStorage.getItem('musicPlaying') === 'true';
    // කලින් කොතනද නතර වුනේ? (Time)
    let savedTime = parseFloat(localStorage.getItem('musicTime')) || 0;

    // අයිකන් එක අප්ඩේට් කරන function එක
    function updateIcon() {
        if (isPlaying) {
            btn.innerHTML = '<i class="fa-solid fa-music"></i>';
            btn.classList.add('music-pulse');
        } else {
            btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
            btn.classList.remove('music-pulse');
        }
    }

    // සින්දුව Play/Pause කරන function එක
    function togglePlay() {
        if (isPlaying) {
            audio.pause();
            isPlaying = false;
        } else {
            audio.play().catch(e => console.log("User interaction needed"));
            isPlaying = true;
        }
        updateIcon();
        // ස්ටේටස් එක බ්‍රව්සර් එකේ සේව් කරගන්නවා
        localStorage.setItem('musicPlaying', isPlaying);
    }

    // පිටුව ලෝඩ් වෙද්දී Play කරන්න ට්‍රයි කරනවා
    if (isPlaying) {
        audio.currentTime = savedTime; // කලින් නැවැත්තුන තැනින් පටන් ගන්න
        updateIcon();
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                // Browser එකෙන් Block කළොත්, Click එකක් බලාපොරොත්තු වෙනවා
                console.log("Autoplay blocked. Waiting for click.");
                isPlaying = false;
                updateIcon();
                // එක පාරක් Click කරපු ගමන් Play වෙන්න හදනවා
                document.body.addEventListener('click', function startOnce() {
                    audio.play();
                    isPlaying = true;
                    updateIcon();
                    localStorage.setItem('musicPlaying', 'true');
                    document.body.removeEventListener('click', startOnce);
                }, { once: true });
            });
        }
    } else {
        updateIcon(); // Off නම් Off විදියට පෙන්නන්න
    }

    // බට්න් එක Click කළාම
    btn.addEventListener('click', togglePlay);

    // වෙන පිටුවකට යන්න කලින් දැනට සින්දුව යන Time එක සේව් කරගන්නවා
    window.addEventListener('beforeunload', function () {
        localStorage.setItem('musicTime', audio.currentTime);
    });
});