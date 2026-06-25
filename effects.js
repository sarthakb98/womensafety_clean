/**
 * Women Safety Assistant - Dynamic Classy Cursor, Particle Trail, Ripples & Scroll Effects
 * Provides:
 * 1. A hardware-accelerated, lerp-lagging custom cursor dot and follower ring.
 * 2. A classy glowing particle trail that spawns while moving and fades out when stopped.
 * 3. A responsive, dynamic tap/click ripple expand effect for touchscreens and mouse clicks.
 * 4. A gradient-colored scroll progress indicator at the top of the viewport.
 * 5. Unified Intersection Observer logic for scroll-reveal animations.
 * 6. Native mobile haptic feedback (micro-vibrations) on touchscreen button taps.
 * 7. Accelerometer-based shake detection on mobile to trigger emergency S.O.S alert.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. SCROLL PROGRESS INDICATOR ---
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress-bar';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = scrollPercent + '%';
  }, { passive: true });

  // --- 2. CUSTOM CURSOR & GLOWING PARTICLE TRAIL ---
  const cursorDot = document.createElement('div');
  cursorDot.className = 'custom-cursor';
  const cursorFollower = document.createElement('div');
  cursorFollower.className = 'custom-cursor-follower';

  // Hide initially
  cursorDot.style.opacity = '0';
  cursorFollower.style.opacity = '0';

  document.body.appendChild(cursorDot);
  document.body.appendChild(cursorFollower);

  let mouseX = 0, mouseY = 0;
  let dotX = 0, dotY = 0;
  let ringX = 0, ringY = 0;
  let hasMoved = false;

  // Particle tracking
  let lastSpawnX = 0;
  let lastSpawnY = 0;
  const spawnDistance = 12; // Spawn a particle every 12px of cursor movement

  // Handle Touch/Mouse input dynamically to prevent locks on hybrid screens
  function showCustomCursor() {
    cursorDot.style.display = 'block';
    cursorFollower.style.display = 'block';
    document.body.classList.add('hide-native-cursor');
  }

  function hideCustomCursor() {
    cursorDot.style.display = 'none';
    cursorFollower.style.display = 'none';
    document.body.classList.remove('hide-native-cursor');
  }

  document.addEventListener('touchstart', () => {
    hideCustomCursor();
  }, { passive: true });

  document.addEventListener('mousemove', (e) => {
    // Show custom cursor dynamically on mouse movement
    showCustomCursor();
    
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!hasMoved) {
      hasMoved = true;
      cursorDot.style.opacity = '1';
      cursorFollower.style.opacity = '1';
      lastSpawnX = mouseX;
      lastSpawnY = mouseY;
    }

    // Calculate distance moved since the last particle spawn
    const distanceMoved = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);
    if (distanceMoved > spawnDistance) {
      createGlowParticle(mouseX, mouseY);
      lastSpawnX = mouseX;
      lastSpawnY = mouseY;
    }
  });

  // Handle leaving/entering window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorFollower.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    if (hasMoved) {
      cursorDot.style.opacity = '1';
      cursorFollower.style.opacity = '1';
    }
  });

  // Main animation loop for Lerp lag (GPU accelerated)
  function animateCursor() {
    dotX += (mouseX - dotX) * 0.3;
    dotY += (mouseY - dotY) * 0.3;

    ringX += (mouseX - ringX) * 0.08;
    ringY += (mouseY - ringY) * 0.08;

    cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
    cursorFollower.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    
    requestAnimationFrame(animateCursor);
  }
  requestAnimationFrame(animateCursor);

  // Spawns a classy, fading glowing circle particle
  function createGlowParticle(x, y) {
    if (cursorDot.style.display === 'none') return;

    const particle = document.createElement('div');
    particle.className = 'cursor-particle';

    const size = Math.random() * 3 + 3;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';

    const pickColor = Math.random() > 0.5;
    const colorVal = pickColor ? '#8B5CF6' : '#FF4D4D';
    
    particle.style.background = colorVal;
    particle.style.boxShadow = `0 0 10px ${colorVal}, 0 0 20px ${colorVal}`;

    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 0.6 + 0.2;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    document.body.appendChild(particle);

    let opacity = 1.0;
    let scale = 1.0;
    let px = x;
    let py = y;

    function animateParticle() {
      px += vx;
      py += vy;
      opacity -= 0.025;
      scale -= 0.02;

      if (opacity <= 0 || scale <= 0) {
        particle.remove();
      } else {
        particle.style.left = px + 'px';
        particle.style.top = py + 'px';
        particle.style.opacity = opacity;
        particle.style.transform = `translate3d(0,0,0) translate(-50%, -50%) scale(${scale})`;
        requestAnimationFrame(animateParticle);
      }
    }
    requestAnimationFrame(animateParticle);
  }

  // --- 3. CLASSY TOUCH & CLICK RIPPLE GENERATOR ---
  let lastTouchTime = 0;

  function triggerRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    
    // Toggle color between Purple theme and Red theme
    const pickColor = Math.random() > 0.5;
    if (!pickColor) {
      ripple.style.borderColor = 'var(--accent-red)';
      ripple.style.backgroundColor = 'rgba(255, 77, 77, 0.05)';
      ripple.style.boxShadow = '0 0 10px rgba(255, 77, 77, 0.1)';
    }

    document.body.appendChild(ripple);

    // Remove element from DOM after CSS transition completes
    setTimeout(() => {
      ripple.remove();
    }, 600);
  }

  // Bind touchstart
  document.addEventListener('touchstart', (e) => {
    lastTouchTime = Date.now();
    if (e.touches && e.touches.length > 0) {
      triggerRipple(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  // Bind mousedown (skip if triggered immediately after touchstart to prevent duplicates)
  document.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    triggerRipple(e.clientX, e.clientY);
  });

  // Event Delegation: dynamically toggle hover classes when hovering over interactive elements
  document.addEventListener('mouseover', (e) => {
    const interactiveSelector = 'a, button, select, input, textarea, [role="button"], .cursor-pointer, .interactive-card, .sos-pulse-btn, .clickable-badge';
    const target = e.target.closest(interactiveSelector);
    
    if (target) {
      cursorDot.classList.add('hovered');
      cursorFollower.classList.add('hovered');
    } else {
      cursorDot.classList.remove('hovered');
      cursorFollower.classList.remove('hovered');
    }
  });

  // --- 4. INTERSECTION OBSERVER FOR SCROLL REVEALS ---
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        entry.target.querySelectorAll('.scroll-reveal-left, .scroll-reveal-right').forEach(child => {
          child.classList.add('active');
        });
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.scroll-reveal').forEach((element) => {
    scrollObserver.observe(element);
  });

  // --- 5. TEXT-TO-SPEECH VOICE ASSISTANT ---
  function speakAssistant(text) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05; // Natural pace
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }

  // --- 6. CORE FUNCTION DECORATORS (DECOUPLED SPEECH HOOKS) ---
  setTimeout(() => {
    // 1. SOS Trigger
    if (window.triggerSOS) {
      const originalTrigger = window.triggerSOS;
      window.triggerSOS = function() {
        speakAssistant("Emergency S.O.S alert initiated. Starting 5 second countdown.");
        originalTrigger.apply(this, arguments);
      };
    }

    // 2. SOS Cancel
    if (window.cancelSOS) {
      const originalCancel = window.cancelSOS;
      window.cancelSOS = function() {
        speakAssistant("S.O.S alert cancelled. Returning to safe status.");
        originalCancel.apply(this, arguments);
      };
    }

    // 3. Siren Toggle
    if (window.toggleSiren) {
      const originalToggleSiren = window.toggleSiren;
      window.toggleSiren = function() {
        originalToggleSiren.apply(this, arguments);
        setTimeout(() => {
          const sirenBtnText = document.getElementById('quick-siren-btn')?.querySelector('span')?.innerText;
          if (sirenBtnText === 'Siren On') {
            speakAssistant("Distress siren activated.");
          } else {
            speakAssistant("Distress siren deactivated.");
          }
        }, 100);
      };
    }

    // 4. Fake Call Trigger
    if (window.triggerFakeCallNow) {
      const originalFakeCall = window.triggerFakeCallNow;
      window.triggerFakeCallNow = function() {
        const callerName = document.getElementById('fake-call-name-input')?.value || "Emergency Contact";
        speakAssistant(`Incoming fake call scheduled from ${callerName}.`);
        originalFakeCall.apply(this, arguments);
      };
    }
  }, 400);

  // --- 7. ACCESSIBILITY KEYBOARD HOTKEYS ---
  let spaceTimer = null;
  let isSpaceHolding = false;

  document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    // Disable hotkeys when user is actively typing in text fields
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
      return;
    }

    // Toggle Siren: 'S' key
    if (e.key.toLowerCase() === 's') {
      if (window.toggleSiren) {
        window.toggleSiren();
      } else {
        const btn = document.getElementById('quick-siren-btn') || document.getElementById('section-siren-btn');
        if (btn) btn.click();
      }
    }

    // Trigger Fake Call: 'F' key
    if (e.key.toLowerCase() === 'f') {
      if (window.triggerFakeCallNow) {
        window.triggerFakeCallNow();
      } else {
        const btn = document.getElementById('trigger-fake-call-btn');
        if (btn) btn.click();
      }
    }

    // Open Help Tour: 'H' key
    if (e.key.toLowerCase() === 'h') {
      startAppTour();
    }

    // Hold Spacebar for SOS Trigger
    if (e.key === ' ' || e.code === 'Space') {
      if (isSpaceHolding) return;
      isSpaceHolding = true;
      showToast('Hold Spacebar for 3 seconds to trigger S.O.S alert...', 'warning');
      speakAssistant('Emergency S.O.S holding. Keep pressing to trigger.');

      spaceTimer = setTimeout(() => {
        if (window.triggerSOS) {
          window.triggerSOS();
        } else {
          const btn = document.querySelector('.sos-pulse-btn');
          if (btn) btn.click();
        }
        isSpaceHolding = false;
      }, 3000);
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.code === 'Space') {
      if (spaceTimer) {
        clearTimeout(spaceTimer);
        spaceTimer = null;
      }
      if (isSpaceHolding) {
        isSpaceHolding = false;
        showToast('S.O.S alert cancelled.', 'info');
        speakAssistant('S.O.S aborted.');
      }
    }
  });

  // --- 8. ASSISTIVE HELP TOUR SYSTEM ---
  window.startAppTour = () => {
    let tourModal = document.getElementById('app-tour-modal');
    if (!tourModal) {
      tourModal = document.createElement('div');
      tourModal.id = 'app-tour-modal';
      tourModal.className = 'fixed inset-0 z-[10005] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4';
      document.body.appendChild(tourModal);
      speakAssistant("Welcome to the safety assistant tour. Walk through the steps to understand emergency features.");
    }

    const slides = [
      {
        title: "🚨 SOS Emergency Alert",
        desc: "The core distress button. Clicking it activates a 5-second countdown. If not aborted, it immediately sounds the alarm, broadcasts your location coordinates, and contacts your guardians.",
        targetId: "emergency-tools"
      },
      {
        title: "🔊 Web Audio Siren & Flashing Strobe",
        desc: "Synthesizes wailing alarms directly through your speaker nodes (no mp3 downloads needed). Turns your screen into a high-visibility red flashing strobe to deter attackers.",
        targetId: "emergency-tools"
      },
      {
        title: "📳 Fake Call Escape Tool",
        desc: "Schedule a realistic mock call. Ringtone sound waves and device vibrations (Vibration API) trigger dynamically to help you escape uncomfortable situations.",
        targetId: "emergency-tools"
      },
      {
        title: "📍 Live Tracking & PDF safety Reports",
        desc: "Tracks GPS coordinates via browser Geolocation. Generates safety route histories and exports complete incident details into PDF documents.",
        targetId: "dashboard"
      },
      {
        title: "⌨️ Speed Hotkeys & Voice Support",
        desc: "Press and hold **Spacebar** to trigger SOS immediately.\nPress **S** to toggle the Siren.\nPress **F** to trigger a Fake Call.\nPress **H** at any time to open this help tour.",
        targetId: "features"
      }
    ];

    let currentSlide = 0;

    function renderSlide() {
      const slide = slides[currentSlide];
      tourModal.innerHTML = `
        <div class="glass-panel p-8 rounded-3xl max-w-md w-full border border-white/10 shadow-2xl relative flex flex-col gap-6 bg-zinc-950">
          <button onclick="window.closeAppTour()" class="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white transition">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
          
          <div class="space-y-2">
            <span class="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Guide step ${currentSlide + 1} of ${slides.length}</span>
            <h3 class="text-xl font-bold text-white">${slide.title}</h3>
          </div>
          
          <p class="text-zinc-300 text-sm leading-relaxed">${slide.desc.replace(/\n/g, '<br>')}</p>
          
          <div class="flex items-center justify-between mt-4">
            <button onclick="window.prevTourSlide()" ${currentSlide === 0 ? 'disabled' : ''} class="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition">Previous</button>
            <div class="flex gap-1.5">
              ${slides.map((_, i) => `<span class="w-1.5 h-1.5 rounded-full ${i === currentSlide ? 'bg-purple-500' : 'bg-zinc-700'}"></span>`).join('')}
            </div>
            <button onclick="window.nextTourSlide()" class="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition">
              ${currentSlide === slides.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      `;
      
      // Re-render vector icons dynamically
      if (window.lucide) window.lucide.createIcons();
      
      // Auto scroll target section into viewport focus
      const target = document.getElementById(slide.targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // Voice read-out the slide
      speakAssistant(slide.title + ". " + slide.desc.replace(/\*\*/g, ''));
    }

    window.closeAppTour = () => {
      tourModal.remove();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };

    window.nextTourSlide = () => {
      if (currentSlide < slides.length - 1) {
        currentSlide++;
        renderSlide();
      } else {
        window.closeAppTour();
        showToast('App Tour completed successfully!', 'success');
        speakAssistant("Tour completed. Stay safe.");
      }
    };

    window.prevTourSlide = () => {
      if (currentSlide > 0) {
        currentSlide--;
        renderSlide();
      }
    };

    renderSlide();
  };

  // --- 9. MOBILE-SPECIFIC NATIVE TACTILE FEATURES ---
  // A. Mobile Haptics: Vibrate phone on touching buttons to feel like a native app
  document.addEventListener('touchstart', (e) => {
    const interactiveSelector = 'a, button, select, input, textarea, [role="button"], .cursor-pointer, .interactive-card, .sos-pulse-btn, .clickable-badge';
    const target = e.target.closest(interactiveSelector);
    if (target && navigator.vibrate) {
      navigator.vibrate(40); // 40ms light haptic pulse
    }
  }, { passive: true });

  // B. Accelerometer Shake-to-SOS Detection
  function initShakeToSOS() {
    let lastX = null, lastY = null, lastZ = null;
    let shakeCount = 0;
    let lastShakeTime = 0;
    const shakeSensitivity = 14; // Acceleration delta threshold

    window.addEventListener('devicemotion', (event) => {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;

      const x = acceleration.x;
      const y = acceleration.y;
      const z = acceleration.z;

      if (lastX !== null) {
        const deltaX = Math.abs(x - lastX);
        const deltaY = Math.abs(y - lastY);
        const deltaZ = Math.abs(z - lastZ);

        // Check if speed exceeds threshold in at least two axes
        if ((deltaX > shakeSensitivity && deltaY > shakeSensitivity) || 
            (deltaX > shakeSensitivity && deltaZ > shakeSensitivity) || 
            (deltaY > shakeSensitivity && deltaZ > shakeSensitivity)) {
          
          const now = Date.now();
          // Debounce shakes (250ms gaps between individual shakes)
          if (now - lastShakeTime > 250) {
            shakeCount++;
            lastShakeTime = now;
            
            // Double vibratory buzz to notify the user a shake was registered
            if (navigator.vibrate) {
              navigator.vibrate([20, 40, 20]);
            }

            if (shakeCount >= 4) { // Requires 4 shakes within 2 seconds
              shakeCount = 0;
              if (window.triggerSOS) {
                window.triggerSOS();
              }
            }
          }
        }
      }

      // If user stops shaking for more than 2 seconds, reset count
      if (Date.now() - lastShakeTime > 2000) {
        shakeCount = 0;
      }

      lastX = x;
      lastY = y;
      lastZ = z;
    });
  }

  // Request motion permissions dynamically on first user click (required by iOS Safari)
  document.addEventListener('click', function requestMotionPermission() {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then(permissionState => {
          if (permissionState === 'granted') {
            initShakeToSOS();
          }
        })
        .catch(console.error);
    } else {
      // Android / Non-iOS Chrome
      initShakeToSOS();
    }
    // Remove handler immediately so it runs only once
    document.removeEventListener('click', requestMotionPermission);
  });

  // --- 10. GLOBAL SEARCH & SECTION HIGHLIGHT SYSTEM ---
  const searchIndex = [
    { title: "SOS Emergency Alarm", section: "emergency-tools", desc: "Trigger 5-second countdown safety alert broadcast.", keys: ["sos", "emergency", "help", "alarm", "danger", "police", "distress"] },
    { title: "Distress Siren Alert", section: "emergency-tools", desc: "Synthesizes wailing alarms and triggers screen flashing.", keys: ["siren", "noise", "sound", "horn", "audio", "volume", "speakers"] },
    { title: "Fake Call Simulator", section: "emergency-tools", desc: "Schedule ringtones and device vibrations to escape uncomfortable spots.", keys: ["fake call", "ringtone", "call", "phone", "simulate", "vibrate", "escape"] },
    { title: "Live GPS Map Tracking", section: "dashboard", desc: "Tracks coordinates and plots navigation history dynamically.", keys: ["gps", "track", "coordinates", "map", "route", "latitude", "longitude", "position"] },
    { title: "Trusted Contacts Manager", section: "dashboard", desc: "Add, edit, and sync priority guardians for safety broadcasts.", keys: ["contacts", "guardian", "phone number", "relations", "add contact", "sister", "mom"] },
    { title: "Safety Check-in Scheduler", section: "dashboard", desc: "Set warning countdowns that trigger if you fail to check in.", keys: ["timer", "scheduler", "check-in", "checkin", "countdown", "alarm"] },
    { title: "Safety Awareness Hub", section: "awareness", desc: "Access curated guides on self-defense, travel, and legal rights.", keys: ["guides", "articles", "defense", "travel", "rights", "knowledge", "laws"] },
    { title: "Community Share Forum", section: "community", desc: "Share local alerts, warnings, and safety stories anonymously.", keys: ["forum", "posts", "stories", "anonymous", "alerts", "community", "feed"] },
    { title: "AI Safety Chatbot Assistant", section: "chatbot-widget-panel", desc: "Instant local assistant queries on self-defense or cab steps.", keys: ["ai", "bot", "assistant", "chat", "chatbot", "query", "support"] },
    { title: "Women Empowerment Rights", section: "empowerment.html", desc: "Read biographies of advocates, scientists, and pioneers.", keys: ["empowerment", "women", "advocate", "scientist", "pioneer", "rights", "history", "feminism"] }
  ];

  function handleSearch(query, resultsDropdown) {
    if (!query) {
      resultsDropdown.classList.add('hidden');
      resultsDropdown.innerHTML = '';
      return;
    }

    const cleanQuery = query.toLowerCase().trim();
    const matches = searchIndex.filter(item => {
      return item.title.toLowerCase().includes(cleanQuery) || 
             item.desc.toLowerCase().includes(cleanQuery) ||
             item.keys.some(k => k.includes(cleanQuery));
    });

    if (matches.length === 0) {
      resultsDropdown.innerHTML = `
        <div class="px-3 py-2.5 text-zinc-500 text-xs italic text-center">No safety tools match your query.</div>
      `;
      resultsDropdown.classList.remove('hidden');
      return;
    }

    resultsDropdown.innerHTML = matches.map(item => `
      <div onclick="navigateToSearchTarget('${item.section}')" class="px-3 py-2 hover:bg-zinc-900 rounded-lg cursor-pointer transition text-left flex flex-col gap-0.5 border border-transparent hover:border-white/5">
        <span class="text-white text-xs font-bold flex items-center gap-1.5">
          ${item.title}
          <span class="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-medium uppercase tracking-wider scale-90">
            ${item.section.endsWith('.html') ? 'Page' : 'Section'}
          </span>
        </span>
        <span class="text-zinc-500 text-[10px] leading-normal line-clamp-1">${item.desc}</span>
      </div>
    `).join('');
    
    resultsDropdown.classList.remove('hidden');
  }

  window.navigateToSearchTarget = (targetId) => {
    // Hide all dropdowns
    document.getElementById('search-results-dropdown')?.classList.add('hidden');
    document.getElementById('mobile-search-results-dropdown')?.classList.add('hidden');
    document.getElementById('hero-search-results-dropdown')?.classList.add('hidden');
    document.getElementById('mobile-menu-dropdown')?.classList.add('hidden');
    
    // Clear inputs
    const desktopInput = document.getElementById('global-search-input');
    const mobileInput = document.getElementById('mobile-search-input');
    const heroInput = document.getElementById('hero-search-input');
    if (desktopInput) desktopInput.value = '';
    if (mobileInput) mobileInput.value = '';
    if (heroInput) heroInput.value = '';

    if (targetId.endsWith('.html')) {
      // Redirect page
      window.location.href = targetId;
      return;
    }

    // Toggle Chat Widget if it is target
    if (targetId === 'chatbot-widget-panel') {
      if (typeof toggleChatWidget === 'function') {
        toggleChatWidget();
      } else {
        const widget = document.getElementById('chatbot-widget-panel');
        if (widget) widget.classList.remove('hidden');
      }
      return;
    }

    const element = document.getElementById(targetId);
    if (element) {
      // Scroll into center focus
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Temporary glowing highlight animation
      element.classList.remove('highlight-search-target');
      void element.offsetWidth; // Force DOM reflow to restart animation
      element.classList.add('highlight-search-target');
      
      setTimeout(() => {
        element.classList.remove('highlight-search-target');
      }, 2200);

      speakAssistant(`Navigated to ${targetId.replace('-', ' ')}.`);
    }
  };

  // Bind input listeners
  // A. Desktop Header Search
  const desktopSearch = document.getElementById('global-search-input');
  const desktopDropdown = document.getElementById('search-results-dropdown');
  if (desktopSearch && desktopDropdown) {
    desktopSearch.addEventListener('input', (e) => handleSearch(e.target.value, desktopDropdown));
    
    // Hide dropdown if clicked outside
    document.addEventListener('click', (e) => {
      if (!desktopSearch.contains(e.target) && !desktopDropdown.contains(e.target)) {
        desktopDropdown.classList.add('hidden');
      }
    });
  }

  // B. Mobile Menu Search
  const mobileSearch = document.getElementById('mobile-search-input');
  const mobileDropdown = document.getElementById('mobile-search-results-dropdown');
  if (mobileSearch && mobileDropdown) {
    mobileSearch.addEventListener('input', (e) => handleSearch(e.target.value, mobileDropdown));
  }

  // C. Hero Section Search
  const heroSearch = document.getElementById('hero-search-input');
  const heroDropdown = document.getElementById('hero-search-results-dropdown');
  if (heroSearch && heroDropdown) {
    heroSearch.addEventListener('input', (e) => handleSearch(e.target.value, heroDropdown));
    
    // Hide dropdown if clicked outside
    document.addEventListener('click', (e) => {
      if (!heroSearch.contains(e.target) && !heroDropdown.contains(e.target)) {
        heroDropdown.classList.add('hidden');
      }
    });
  }
});

