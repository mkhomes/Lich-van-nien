/* ============================================================================
   4K SMART TV & ANDROID TV CONTROLLER (v1.9.0)
   - Auto-detects Android TV / Google TV / Smart TV browsers + manual 📺 TV 4K toggle
   - Spatial 5-way Remote D-Pad Navigation with Golden 4K Focus Ring
   - 16:9 Wall Calendar Layout toggle, 1Hz Live Clock, Midnight Auto-Flip, OLED Pixel Shift
   ============================================================================ */
(function () {
  'use strict';

  const STORAGE_TV_MODE = 'lvn_tv_mode_v1';
  const STORAGE_TV_WIDE = 'lvn_tv_wide_layout_v1';
  const STORAGE_OLED_SHIFT = 'lvn_oled_shift_v1';

  function loadPref(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function savePref(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      /* noop */
    }
  }

  const isNativeAndroidTv = (() => {
    try {
      return !!(window.AndroidBridge && typeof window.AndroidBridge.isAndroidTv === 'function' && window.AndroidBridge.isAndroidTv());
    } catch (_) {
      return false;
    }
  })();

  const isSmartTvUA = /Tizen|Web0S|WebOS|BRAVIA|AFT[A-Z0-9]|SmartTV|SMART-TV|Android TV|GoogleTV|CrKey|HbbTV|Viera|NetCast/i.test(
    navigator.userAgent || ''
  );

  const savedTvPref = loadPref(STORAGE_TV_MODE, null);
  let tvMode = savedTvPref !== null ? !!savedTvPref : (isNativeAndroidTv || isSmartTvUA);

  const savedWidePref = loadPref(STORAGE_TV_WIDE, null);
  let wideLayoutPref = savedWidePref; // null = auto (16:9 on TV or wide desktop >= 1180px landscape)
  let oledShiftEnabled = loadPref(STORAGE_OLED_SHIFT, true);

  let clockTimer = null;
  let oledTimer = null;
  let oledStep = 0;
  let lastClockDayKey = '';
  let lastFocusedEl = null;

  const OLED_OFFSETS = [
    [0, 0], [5, 0], [6, 5], [0, 6],
    [-5, 5], [-6, 0], [-5, -5], [0, -6]
  ];

  function shouldUseWideLayout() {
    if (wideLayoutPref !== null) return !!wideLayoutPref;
    if (tvMode) return true;
    return window.innerWidth >= 1180 && window.innerWidth > window.innerHeight * 1.15;
  }

  function applyTvModeState() {
    document.documentElement.setAttribute('data-tv', tvMode ? 'true' : 'false');
    const tvBtn = document.getElementById('tv-mode-btn');
    if (tvBtn) {
      tvBtn.classList.toggle('is-active', tvMode);
      tvBtn.setAttribute('aria-pressed', tvMode ? 'true' : 'false');
    }
    applyFullscreenLayout();
    window.dispatchEvent(new Event('resize'));
  }

  function applyFullscreenLayout() {
    const poster = document.getElementById('lfs-poster');
    const layoutBtn = document.getElementById('lfs-layout-btn');
    const oledBtn = document.getElementById('lfs-oled-btn');
    const wpBtn = document.getElementById('lfs-wallpaper-btn');
    const saverBtn = document.getElementById('lfs-tv-saver-btn');
    if (!poster) return;

    const wide = shouldUseWideLayout();
    poster.classList.toggle('is-tv-wide', wide);
    poster.classList.toggle('is-oled-shift', wide && oledShiftEnabled);
    if (!wide || !oledShiftEnabled) {
      poster.style.setProperty('--oled-x', '0px');
      poster.style.setProperty('--oled-y', '0px');
    }

    if (layoutBtn) {
      layoutBtn.classList.toggle('is-active', wide);
      layoutBtn.textContent = wide ? '16:9 TV' : 'Tờ Dọc';
    }
    if (oledBtn) {
      oledBtn.classList.toggle('is-active', oledShiftEnabled);
    }

    // Android TV shows Screensaver button instead of phone Live Wallpaper button
    const hasTvSaver = !!(isNativeAndroidTv && window.AndroidBridge && typeof window.AndroidBridge.openTvScreensaverSettings === 'function');
    if (saverBtn) saverBtn.hidden = !hasTvSaver;
    if (wpBtn && isNativeAndroidTv) wpBtn.hidden = true;
  }

  function tickTvClock() {
    const timeEl = document.getElementById('lfs-tv-time');
    const hourEl = document.getElementById('lfs-tv-hour-cc');
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    if (timeEl) {
      timeEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    }

    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    if (lastClockDayKey && dayKey !== lastClockDayKey) {
      lastClockDayKey = dayKey;
      const hooks = window.__LVN_TV_HOOKS;
      if (hooks && typeof hooks.jumpToday === 'function') {
        hooks.jumpToday();
      }
    } else if (!lastClockDayKey) {
      lastClockDayKey = dayKey;
    }

    if (hourEl && now.getSeconds() === 0) {
      const hooks = window.__LVN_TV_HOOKS;
      if (hooks && typeof hooks.refreshLiveHour === 'function') {
        hooks.refreshLiveHour();
      }
    }
  }

  function tickOledShift() {
    const poster = document.getElementById('lfs-poster');
    if (!poster || !poster.classList.contains('is-tv-wide') || !oledShiftEnabled) return;
    oledStep = (oledStep + 1) % OLED_OFFSETS.length;
    const [dx, dy] = OLED_OFFSETS[oledStep];
    poster.style.setProperty('--oled-x', `${dx}px`);
    poster.style.setProperty('--oled-y', `${dy}px`);
  }

  function startFullscreenTimers() {
    stopFullscreenTimers();
    applyFullscreenLayout();
    tickTvClock();
    clockTimer = setInterval(tickTvClock, 1000);
    oledTimer = setInterval(tickOledShift, 120000); // shift smoothly every 2 minutes
  }

  function stopFullscreenTimers() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
    if (oledTimer) { clearInterval(oledTimer); oledTimer = null; }
  }

  // Expose hook for app.js openFullscreenCalendar / closeFullscreenCalendar
  window.__LVN_TV_ON_FS_CHANGE = (isOpen) => {
    if (isOpen) {
      startFullscreenTimers();
    } else {
      stopFullscreenTimers();
      if (tvMode) {
        const fsTrigger = document.getElementById('cal-fullscreen-btn');
        if (fsTrigger) setTvFocus(fsTrigger);
      }
    }
  };

  // --- SPATIAL 5-WAY REMOTE D-PAD NAVIGATION ENGINE ---
  const FOCUSABLE_SELECTOR = [
    'button:not([disabled]):not([hidden])',
    'a[href]:not([hidden])',
    'select:not([disabled]):not([hidden])',
    'input:not([disabled]):not([hidden]):not([type="hidden"])',
    '[tabindex]:not([tabindex="-1"]):not([hidden])'
  ].join(',');

  function isElementVisible(el) {
    if (!el || el.hidden) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }

  function getFocusableList(root) {
    const scope = root || document;
    const all = Array.from(scope.querySelectorAll(FOCUSABLE_SELECTOR));
    return all.filter((el) => {
      if (!isElementVisible(el)) return false;
      // Ignore elements inside inactive tab panels or hidden overlay
      const panel = el.closest('.tab-panel');
      if (panel && !panel.classList.contains('active')) return false;
      const ov = el.closest('#lich-fullscreen-overlay');
      if (ov && ov.hidden) return false;
      return true;
    });
  }

  function setTvFocus(el) {
    if (!el) return;
    if (lastFocusedEl && lastFocusedEl !== el) {
      lastFocusedEl.classList.remove('tv-focused');
    }
    lastFocusedEl = el;
    if (tvMode) el.classList.add('tv-focused');
    try {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    } catch (_) {
      /* noop */
    }
  }

  function findNextSpatialTarget(current, dir, candidates) {
    if (!candidates.length) return null;
    if (!current || !candidates.includes(current)) return candidates[0];

    const cr = current.getBoundingClientRect();
    const cx = cr.left + cr.width / 2;
    const cy = cr.top + cr.height / 2;

    let best = null;
    let bestScore = Infinity;

    for (const el of candidates) {
      if (el === current) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width / 2;
      const ey = r.top + r.height / 2;
      const dx = ex - cx;
      const dy = ey - cy;

      let primary = 0;
      let cross = 0;
      if (dir === 'ArrowRight') {
        if (dx <= 6) continue;
        primary = dx;
        cross = Math.abs(dy);
      } else if (dir === 'ArrowLeft') {
        if (dx >= -6) continue;
        primary = -dx;
        cross = Math.abs(dy);
      } else if (dir === 'ArrowDown') {
        if (dy <= 6) continue;
        primary = dy;
        cross = Math.abs(dx);
      } else if (dir === 'ArrowUp') {
        if (dy >= -6) continue;
        primary = -dy;
        cross = Math.abs(dx);
      }

      // Strongly prefer elements aligned along the travel axis
      const score = primary + cross * 2.6;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  function handleRemoteKeydown(e) {
    const hooks = window.__LVN_TV_HOOKS;
    if (!hooks) return;

    const tag = e.target && e.target.tagName;
    const isTypingInput = tag === 'INPUT' || tag === 'TEXTAREA';
    const isSelect = tag === 'SELECT';
    const key = e.key;

    // Normalize Android TV media / channel keys
    const isNextDayKey = key === 'PageUp' || key === 'ChannelUp' || key === 'MediaTrackNext';
    const isPrevDayKey = key === 'PageDown' || key === 'ChannelDown' || key === 'MediaTrackPrevious';

    if (hooks.isFullscreenOpen()) {
      if (isSelect && (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Enter')) return;

      const hudVisible = hooks.isFsHudVisible();
      if (isNextDayKey) {
        e.preventDefault();
        hooks.stepDay(1);
        return;
      }
      if (isPrevDayKey) {
        e.preventDefault();
        hooks.stepDay(-1);
        return;
      }
      if (key === '0' || key === 't' || key === 'T') {
        e.preventDefault();
        hooks.jumpToday();
        return;
      }
      if (key === 'ContextMenu' || key === 'm' || key === 'M') {
        e.preventDefault();
        hooks.showFsHud(true);
        const hudEl = document.getElementById('lfs-hud');
        const items = getFocusableList(hudEl);
        if (items.length) setTvFocus(items[0]);
        return;
      }

      if (hudVisible && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        const hudEl = document.getElementById('lfs-hud');
        const items = getFocusableList(hudEl);
        if (items.length && hudEl && hudEl.contains(document.activeElement)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const idx = items.indexOf(document.activeElement);
          const nextIdx = key === 'ArrowRight'
            ? (idx + 1) % items.length
            : (idx - 1 + items.length) % items.length;
          setTvFocus(items[nextIdx]);
          hooks.showFsHud(true);
          return;
        }
      }

      if (key === 'ArrowUp') {
        e.preventDefault();
        hooks.showFsHud(true);
        const hudEl = document.getElementById('lfs-hud');
        const items = getFocusableList(hudEl);
        if (items.length) setTvFocus(items[0]);
        return;
      }
      if (key === 'ArrowDown' && hudVisible) {
        e.preventDefault();
        hooks.hideFsHud();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        return;
      }
      if ((key === 'Enter' || key === 'NumpadEnter') && !hudVisible) {
        e.preventDefault();
        hooks.showFsHud(true);
        const hudEl = document.getElementById('lfs-hud');
        const items = getFocusableList(hudEl);
        if (items.length) setTvFocus(items[0]);
        return;
      }
      return;
    }

    // Outside Full-Screen Mode
    if (isTypingInput) return;

    // Fast TV Remote number shortcuts (1-4 switch modules, 5 or F opens 4K Wall Calendar)
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (key === '1') { e.preventDefault(); hooks.switchTab('calendar'); return; }
      if (key === '2') { e.preventDefault(); hooks.switchTab('horoscope'); return; }
      if (key === '3') { e.preventDefault(); hooks.switchTab('battrach'); return; }
      if (key === '4') { e.preventDefault(); hooks.switchTab('vankhan'); return; }
      if (key === '5' || key === 'f' || key === 'F') {
        e.preventDefault();
        hooks.openFullscreen();
        return;
      }
    }

    if (!tvMode) return;
    if (isSelect && (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Enter')) return;

    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
      e.preventDefault();
      const shell = document.getElementById('app-shell');
      const candidates = getFocusableList(shell);
      const current = candidates.includes(document.activeElement) ? document.activeElement : lastFocusedEl;
      const next = findNextSpatialTarget(current, key, candidates);
      if (next) setTvFocus(next);
    }
  }

  function initTvModule() {
    applyTvModeState();

    const tvBtn = document.getElementById('tv-mode-btn');
    if (tvBtn) {
      tvBtn.addEventListener('click', () => {
        tvMode = !tvMode;
        savePref(STORAGE_TV_MODE, tvMode);
        if (tvMode) {
          wideLayoutPref = true;
          savePref(STORAGE_TV_WIDE, true);
        }
        applyTvModeState();
      });
    }

    const layoutBtn = document.getElementById('lfs-layout-btn');
    if (layoutBtn) {
      layoutBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        wideLayoutPref = !shouldUseWideLayout();
        savePref(STORAGE_TV_WIDE, wideLayoutPref);
        applyFullscreenLayout();
        const hooks = window.__LVN_TV_HOOKS;
        if (hooks) hooks.showFsHud(true);
      });
    }

    const oledBtn = document.getElementById('lfs-oled-btn');
    if (oledBtn) {
      oledBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        oledShiftEnabled = !oledShiftEnabled;
        savePref(STORAGE_OLED_SHIFT, oledShiftEnabled);
        applyFullscreenLayout();
        const hooks = window.__LVN_TV_HOOKS;
        if (hooks) hooks.showFsHud(true);
      });
    }

    const saverBtn = document.getElementById('lfs-tv-saver-btn');
    if (saverBtn) {
      saverBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        try {
          if (window.AndroidBridge && typeof window.AndroidBridge.openTvScreensaverSettings === 'function') {
            window.AndroidBridge.openTvScreensaverSettings();
          }
        } catch (_) {
          /* noop */
        }
      });
    }

    window.addEventListener('resize', () => {
      if (window.__LVN_TV_HOOKS && window.__LVN_TV_HOOKS.isFullscreenOpen()) {
        applyFullscreenLayout();
      }
    });

    // Use capture phase so HUD D-Pad navigation takes precedence cleanly over day-step arrows
    document.addEventListener('keydown', handleRemoteKeydown, true);

    // Clear mouse focus highlight when user clicks with pointer
    document.addEventListener('pointerdown', () => {
      if (lastFocusedEl) {
        lastFocusedEl.classList.remove('tv-focused');
      }
    });

    // Per user preference: auto-open 16:9 4K Wall Calendar immediately when launched on Android TV!
    if (isNativeAndroidTv) {
      wideLayoutPref = true;
      const hooks = window.__LVN_TV_HOOKS;
      if (hooks && !hooks.isFullscreenOpen()) {
        setTimeout(() => {
          hooks.openFullscreen();
        }, 120);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTvModule);
  } else {
    initTvModule();
  }
})();
