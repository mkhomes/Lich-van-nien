/**
 * ============================================================================
 * APP CONTROLLER — LỊCH VẠN NIÊN, TỬ VI 12 CON GIÁP & PHONG THỦY BÁT TRẠCH
 * State Management, LocalStorage Persistence, Live Seasonal Updates,
 * Calendar Week/Month Engine, 2-Screen Horoscope & Draggable SVG Compass
 * ============================================================================
 */

(() => {
  const E = FengShuiEngine;
  const V = VisualArt;
  const VK = typeof VanKhanData !== 'undefined' ? VanKhanData : null;
  const FL = typeof VietnameseFolklore !== 'undefined' ? VietnameseFolklore : null;

  const STORAGE_PROFILES = 'lvn_profiles_v1';
  const STORAGE_ACTIVE_PROFILE = 'lvn_active_profile_v1';
  const STORAGE_NOTES = 'lvn_notes_v1';
  const STORAGE_VK_ADDR = 'lvn_vk_address_v1';
  const STORAGE_VK_FAVS = 'lvn_vk_favs_v1';
  const STORAGE_VK_FONT = 'lvn_vk_fontsize_v1';
  const STORAGE_FAMILY_CHILDREN = 'lvn_family_children_v1';

  // Pre-seeded realistic Vietnamese profiles for immediate exploration
  const DEFAULT_PROFILES = [
    { id: 'p-1980', name: 'Gia chủ (Canh Thân)', birthYear: 1980, calendarType: 'lunar', gender: 'male' },
    { id: 'p-1982', name: 'Phu nhân (Nhâm Tuất)', birthYear: 1982, calendarType: 'lunar', gender: 'female' },
    { id: 'p-1992', name: 'Nguyễn Minh Quân', birthYear: 1992, calendarType: 'solar', gender: 'male' }
  ];

  // Safe LocalStorage helpers
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore sandboxed storage errors */
    }
  }

  // Initial Date (today's date)
  const now = new Date();
  const state = {
    activeTab: 'calendar',         // 'calendar' | 'horoscope' | 'battrach' | 'vankhan'
    viewMode: 'month',             // 'week' | 'month'
    utilityTab: 'holidays',        // 'holidays' | 'profiles' | 'converter' | 'notes'
    holidayFilter: 'all',          // 'all' | 'tet' | 'national'
    springRegion: 'north',         // 'north' (Đào) | 'south' (Mai)
    selectedDate: {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear()
    },
    viewMonth: now.getMonth() + 1,
    viewYear: now.getFullYear(),
    folkloreOffset: 0,
    profiles: loadJSON(STORAGE_PROFILES, DEFAULT_PROFILES),
    activeProfileId: loadJSON(STORAGE_ACTIVE_PROFILE, 'p-1980'),
    notes: loadJSON(STORAGE_NOTES, {}),
    // Horoscope state (strictly isolated per mode so changing one never alters another)
    horoscopeMode: 'yearly',       // 'yearly' | 'lifetime' | 'family'
    horoscopeScreen: 1,            // 1 (Overview Card) | 2 (Detailed Results)
    horoscopeYear: now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear(),
    previewZodiacYear: null,       // Isolated to 'yearly' mode
    lifetimeYear: null,            // Isolated to 'lifetime' mode
    lifetimeGender: null,          // Isolated to 'lifetime' mode
    // Family (Vợ Chồng & Con Cái) state
    familySubTab: 'couple',        // 'couple' | 'child' | 'planner'
    familyHusbandYear: 1980,
    familyWifeYear: 1982,
    familyChildYear: 2027,
    familyChildGender: 'male',
    familyChildren: loadJSON(STORAGE_FAMILY_CHILDREN, []),
    // Bat Trach state
    houseDegree: 225,              // Default Tây Nam (225°)
    // Van Khan state
    vkCategory: null,              // null (8 categories) | category id
    vkPrayerId: null,              // null | prayer id
    vkQuery: '',
    vkOnlyFav: false,
    vkAutoFill: true,
    vkAddress: loadJSON(STORAGE_VK_ADDR, ''),
    vkFavs: loadJSON(STORAGE_VK_FAVS, []),
    vkFontSize: loadJSON(STORAGE_VK_FONT, 15),
    // Converter state
    convResult: null
  };

  if (!state.profiles.length) state.profiles = DEFAULT_PROFILES;
  if (!state.profiles.some(p => p.id === state.activeProfileId)) {
    state.activeProfileId = state.profiles[0].id;
  }

  function getActiveProfile() {
    return state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[0];
  }

  function getProfileLunarYear(profile) {
    // If user entered Solar birth year, map mid-year Solar to Lunar year cleanly (same integer)
    return parseInt(profile.birthYear, 10) || 1980;
  }

  function dateKey(d, m, y) {
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Particle controller
  let particleCtrl = null;

  // ==========================================================================
  // SEASONAL AUTO-THEME ENGINE
  // ==========================================================================
  function applySeasonalTheme() {
    const { day, month, year } = state.selectedDate;
    const season = E.detectSeason(day, month, year);
    const root = document.documentElement;
    root.setAttribute('data-season', season.id);
    root.setAttribute('data-region', state.springRegion);

    // Update header season badge
    const seasonLabelEl = document.getElementById('season-live-label');
    if (seasonLabelEl) {
      const regionSuffix = season.id === 'spring'
        ? (state.springRegion === 'north' ? ' • Hoa Đào Miền Bắc' : ' • Hoa Mai Miền Nam')
        : '';
      seasonLabelEl.textContent = `${season.name}${regionSuffix}`;
    }

    // Update corner fine-line SVG art
    const cornerEl = document.getElementById('season-corner-art');
    if (cornerEl) {
      cornerEl.innerHTML = V.getSeasonalCornerSVG(season.id, state.springRegion);
    }

    // Update 60fps canvas particles
    if (particleCtrl) {
      if (season.id === 'spring') {
        particleCtrl.setMode(state.springRegion === 'north' ? 'spring-north' : 'spring-south');
      } else if (season.id === 'winter') {
        particleCtrl.setMode('winter');
      } else if (season.id === 'autumn') {
        particleCtrl.setMode('autumn');
      } else {
        particleCtrl.setMode('none');
      }
    }

    // Show/hide Spring Region toggle pill in Calendar controls
    const regionWrap = document.getElementById('spring-region-wrap');
    if (regionWrap) {
      regionWrap.style.display = season.hasRegionToggle ? 'inline-flex' : 'none';
      regionWrap.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.region === state.springRegion);
      });
    }
  }

  // ==========================================================================
  // TOP PROFILE PILL
  // ==========================================================================
  function renderTopProfilePill() {
    const p = getActiveProfile();
    const ly = getProfileLunarYear(p);
    const cc = E.getYearCanChi(ly);
    const cp = E.getCungPhi(ly, p.gender);
    const avEl = document.getElementById('top-profile-avatar');
    avEl.innerHTML = V.renderZodiacAvatar(cc.slug, cc.animal, 'sm');
    document.getElementById('top-profile-name').textContent = p.name;
    document.getElementById('top-profile-sub').textContent =
      `${cc.name} (${ly}) • ${p.gender === 'female' ? 'Nữ' : 'Nam'} • Cung ${cp.quai.name}`;
    if (window.AndroidBridge && typeof window.AndroidBridge.syncProfileToWidget === 'function') {
      try {
        window.AndroidBridge.syncProfileToWidget(p.name, ly, p.gender || 'male');
      } catch {}
    }
  }

  // ==========================================================================
  // MODULE 1: LỊCH VẠN NIÊN (LỊCH TỜ BLOC) RENDERER
  // ==========================================================================
  const STORAGE_TEAR_SOUND = 'lvn_tear_sound_v1';
  let tearSoundEnabled = loadJSON(STORAGE_TEAR_SOUND, true);
  let tearAudioCtx = null;

  function playPaperTearSound() {
    if (!tearSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!tearAudioCtx) tearAudioCtx = new AudioCtx();
      if (tearAudioCtx.state === 'suspended') tearAudioCtx.resume();
      const dur = 0.16;
      const sampleRate = tearAudioCtx.sampleRate;
      const buf = tearAudioCtx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        const env = Math.sin(t * Math.PI) * (1 - 0.35 * t);
        data[i] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const src = tearAudioCtx.createBufferSource();
      src.buffer = buf;
      const filter = tearAudioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, tearAudioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(3400, tearAudioCtx.currentTime + dur);
      filter.Q.value = 1.4;
      src.connect(filter);
      filter.connect(tearAudioCtx.destination);
      src.start();
    } catch {
      /* ignore audio autoplay blocks */
    }
  }

  function spawnTearGhost(direction) {
    const sheet = document.getElementById('lich-to-sheet');
    if (!sheet) return;
    try {
      const rect = sheet.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 100) return;
      const ghost = sheet.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      ghost.classList.add('lt-tear-ghost', direction === 'prev' ? 'is-prev' : 'is-next');
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      ghost.style.margin = '0';
      document.body.appendChild(ghost);
      setTimeout(() => {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      }, 470);
    } catch {
      /* fallback silently */
    }
  }

  function triggerSheetFlip() {
    const sheet = document.getElementById('lich-to-sheet');
    if (!sheet) return;
    sheet.classList.remove('is-flipping');
    void sheet.offsetWidth;
    sheet.classList.add('is-flipping');
  }

  // ==========================================================================
  // FULL-SCREEN TEAR-OFF CALENDAR MODE ("TINH HOA VIỆT NAM" v1.7.0)
  // ==========================================================================
  const STORAGE_FS_AUTOSTART = 'lvn_fs_autostart_v1';
  let isFullscreenCalendar = false;
  let fsKeepScreenOn = false;
  let fsAutoStart = loadJSON(STORAGE_FS_AUTOSTART, false);
  let fsHudTimer = null;
  let fsWakeLockSentinel = null;

  const SEASON_KHANH_MOTTOS = {
    spring: ['AN KHANG', 'THỊNH VƯỢNG'],
    summer: ['VẠN SỰ', 'NHƯ Ý'],
    autumn: ['PHÚC LỘC', 'THỌ TOÀN'],
    winter: ['BÌNH AN', 'CÁT TƯỜNG']
  };

  function notifyAndroidFullscreen(enabled, keepOn) {
    if (window.AndroidBridge && typeof window.AndroidBridge.setFullscreenMode === 'function') {
      try {
        window.AndroidBridge.setFullscreenMode(!!enabled, !!keepOn);
      } catch {}
    }
  }

  async function syncWebWakeLock(enable) {
    if (!('wakeLock' in navigator) || !navigator.wakeLock) return;
    try {
      if (enable) {
        if (!fsWakeLockSentinel) {
          fsWakeLockSentinel = await navigator.wakeLock.request('screen');
          fsWakeLockSentinel.addEventListener('release', () => {
            fsWakeLockSentinel = null;
          });
        }
      } else if (fsWakeLockSentinel) {
        await fsWakeLockSentinel.release();
        fsWakeLockSentinel = null;
      }
    } catch {
      /* ignore unsupported or battery-saver wakeLock rejection */
    }
  }

  function showFsHud(autoHide = true) {
    const hud = document.getElementById('lfs-hud');
    if (!hud) return;
    hud.classList.remove('is-hidden');
    if (fsHudTimer) clearTimeout(fsHudTimer);
    if (autoHide) {
      fsHudTimer = setTimeout(() => {
        if (isFullscreenCalendar && document.activeElement?.closest('#lfs-hud') === null) {
          hud.classList.add('is-hidden');
        }
      }, 4000);
    }
  }

  function toggleFsHud() {
    const hud = document.getElementById('lfs-hud');
    if (!hud) return;
    if (hud.classList.contains('is-hidden')) {
      showFsHud(true);
    } else {
      if (fsHudTimer) clearTimeout(fsHudTimer);
      hud.classList.add('is-hidden');
    }
  }

  function spawnFsTearGhost(direction) {
    const poster = document.getElementById('lfs-poster');
    if (!poster) return;
    try {
      const rect = poster.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 120) return;
      const ghost = poster.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      const ghostHud = ghost.querySelector('.lfs-hud');
      if (ghostHud) ghostHud.remove();
      ghost.classList.add('lfs-tear-ghost', direction === 'prev' ? 'is-prev' : 'is-next');
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      ghost.style.margin = '0';
      document.body.appendChild(ghost);
      setTimeout(() => {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      }, 460);
    } catch {
      /* fallback silently */
    }
  }

  function renderFullscreenSheet() {
    const overlay = document.getElementById('lich-fullscreen-overlay');
    const poster = document.getElementById('lfs-poster');
    if (!overlay || !poster) return;

    const p = getActiveProfile();
    const profileYear = getProfileLunarYear(p);
    const { day, month, year } = state.selectedDate;
    const meta = E.getBlocSheetMetadata(day, month, year);
    const evalInfo = E.evaluateDayForProfile(day, month, year, profileYear);
    const holidays = E.getHolidaysForDate(day, month, year, meta.lunar);
    const season = E.detectSeason(day, month, year);
    const isSolarNewYear = month === 1 && day === 1;
    const isLunarTet = !meta.lunar.leap && meta.lunar.month === 1 && meta.lunar.day >= 1 && meta.lunar.day <= 5;
    const isFestive = meta.dayOfWeek === 0 || holidays.some(h => h.type === 'tet' || h.type === 'national');
    const isLunarFestive = meta.lunar.day === 1 || meta.lunar.day === 15;

    // 1. Seasonal Tinh Hoa Viet Nam Poster Artwork (HD 864x1152 preferred for 4K TV)
    const artSeason = (isSolarNewYear || isLunarTet) ? 'spring' : season.id;
    poster.dataset.season = artSeason;
    const uris = window.TINHHOA_HD_DATA_URIS || window.TINHHOA_DATA_URIS;
    if (uris && uris[artSeason]) {
      const bgVal = `url("${uris[artSeason]}")`;
      poster.style.backgroundImage = bgVal;
      poster.style.setProperty('--lfs-art-url', bgVal);
    } else {
      poster.style.backgroundImage = 'none';
      poster.style.setProperty('--lfs-art-url', 'none');
    }

    // 2. Top Khánh Red Motto
    const motto = (isSolarNewYear || isLunarTet) ? SEASON_KHANH_MOTTOS.spring : (SEASON_KHANH_MOTTOS[season.id] || SEASON_KHANH_MOTTOS.spring);
    document.getElementById('lfs-motto-left').textContent = motto[0];
    document.getElementById('lfs-motto-right').textContent = motto[1];

    // 3. Calligraphic Top Greeting (concise 1-line) & Below-Numeral Ribbon
    const greetingEl = document.getElementById('lfs-greeting');
    const ribbonEl = document.getElementById('lfs-left-ribbon');
    let greetingText = 'Vạn Sự Cát Tường';
    if (isSolarNewYear || isLunarTet) {
      greetingText = 'Chúc Mừng Năm Mới';
    } else if (holidays.length > 0) {
      greetingText = holidays[0].short || holidays[0].name;
    } else if (season.id === 'spring') {
      greetingText = 'Xuân An Khang';
    } else if (season.id === 'summer') {
      greetingText = 'Hạ Sang Bình An';
    } else if (season.id === 'autumn') {
      greetingText = 'Thu Về Phú Quý';
    } else {
      greetingText = 'Đông Ấm An Yên';
    }
    greetingEl.textContent = greetingText;

    if (isSolarNewYear) {
      ribbonEl.innerHTML = `
        <span class="lfs-ribbon-script">Happy New Year</span>
        <span class="lfs-ribbon-tag">TẾT DƯƠNG LỊCH</span>
      `;
    } else if (isLunarTet) {
      ribbonEl.innerHTML = `
        <span class="lfs-ribbon-script">Chúc Tết ${escapeHTML(meta.yearCC.name)}</span>
        <span class="lfs-ribbon-tag">MÙNG ${meta.lunar.day} TẾT</span>
      `;
    } else if (holidays.length > 0) {
      ribbonEl.innerHTML = `
        <span class="lfs-ribbon-tag">✦ ${escapeHTML(holidays[0].name)} ✦</span>
      `;
    } else if (FL) {
      const fl = FL.getDailyFolklore(day, month, year, meta.lunar, season.id, holidays, state.folkloreOffset);
      const shortQ = fl.quote.text.length > 74 ? fl.quote.text.slice(0, 72).trim() + '…' : fl.quote.text;
      ribbonEl.innerHTML = `<div class="lfs-ribbon-quote">“${escapeHTML(shortQ)}”</div>`;
    } else {
      ribbonEl.innerHTML = '';
    }

    // 4. Prominent Day-of-Week on Calendar Sheet + Giant Solar Day Numeral
    const heroWeekdayEl = document.getElementById('lfs-hero-weekday');
    if (heroWeekdayEl) {
      heroWeekdayEl.textContent = `${meta.weekdayUpper} • ${meta.englishWeekday}`;
      heroWeekdayEl.classList.toggle('is-sunday', isFestive);
    }
    const bigDayEl = document.getElementById('lfs-big-day');
    bigDayEl.textContent = String(day);
    bigDayEl.classList.toggle('is-festive', isFestive);

    // 5. Classic 3-Column Footer — Left Column
    document.getElementById('lfs-year-badge').textContent = String(year);
    document.getElementById('lfs-solar-month').textContent = meta.solarMonthUpper;
    document.getElementById('lfs-solar-month-en').textContent = meta.englishMonth;
    document.getElementById('lfs-lunar-month').textContent = meta.lunarMonthUpper;
    document.getElementById('lfs-canchi-list').innerHTML = `
      <div class="lfs-cc-row"><span class="lfs-cc-dot"></span><span>Tháng ${escapeHTML(meta.monthCC.name)}</span></div>
      <div class="lfs-cc-row"><span class="lfs-cc-dot"></span><span>Ngày ${escapeHTML(meta.dayCC.name)}</span></div>
      <div class="lfs-cc-row"><span class="lfs-cc-dot"></span><span>Giờ ${escapeHTML(meta.firstHourCC)}</span></div>
      <div class="lfs-cc-row"><span class="lfs-cc-dot"></span><span>Năm ${escapeHTML(meta.yearCC.name)}</span></div>
    `;

    // 6. Classic 3-Column Footer — Center Column
    document.getElementById('lfs-weekday-vn').textContent = meta.weekdayUpper;
    document.getElementById('lfs-weekday-en').textContent = meta.englishWeekday;
    const qMini = document.getElementById('lfs-quality-mini');
    qMini.textContent = evalInfo.isHoangDao ? 'Hoàng Đạo' : (evalInfo.isHacDao ? 'Hắc Đạo' : 'Bình Nhật');
    qMini.className = 'lfs-quality-mini' + (evalInfo.isHoangDao ? ' is-hd' : (evalInfo.isHacDao ? ' is-bad' : ''));
    const lunar3d = document.getElementById('lfs-lunar-day-3d');
    lunar3d.textContent = String(meta.lunar.day);
    lunar3d.classList.toggle('is-lunar-festive', isLunarFestive);

    // 7. Classic 3-Column Footer — Right Column
    document.getElementById('lfs-week-pill').textContent = `TUẦN ${meta.blocWeekStr}`;
    document.getElementById('lfs-doy').textContent = meta.dayOfYearStr;
    document.getElementById('lfs-week-strip').innerHTML = meta.weekStrip.map(w => `
      <div class="lfs-ws-cell${w.isCurrent ? ' is-cur' : ''}${w.isSunday ? ' is-sun' : ''}${w.isOtherMonth ? ' is-other' : ''}" data-day="${w.day}" data-month="${w.month}" data-year="${w.year}" style="cursor:pointer;">
        <span class="lfs-ws-lbl">${w.label}</span>
        <span class="lfs-ws-num">${w.day}</span>
      </div>
    `).join('');

    const stEl = document.getElementById('lfs-solar-terms');
    if (meta.monthSolarTerms && meta.monthSolarTerms.length) {
      stEl.innerHTML = meta.monthSolarTerms.slice(0, 2).map(st =>
        `<div>Ngày ${String(st.lunarDay).padStart(2, '0')} ${escapeHTML(st.name)} (${escapeHTML(st.timeStr)})</div>`
      ).join('');
    } else {
      stEl.innerHTML = `<div>Tiết ${escapeHTML(evalInfo.tietKhi)}</div>`;
    }

    document.getElementById('lfs-meta-row').textContent =
      `Hành ${meta.element} • Trực ${meta.truc.name} • ${meta.tu28.name}`;
    document.getElementById('lfs-hd-hours').textContent =
      meta.gioHoangDao.map(g => E.CHI[g.chi]).join(' • ');

    // 7b. 4K TV 16:9 Side Panel (Profile + Score + 4 Lucky Factors + Next Holiday)
    try {
      const ins = E.getDailyPersonalInsights(day, month, year, profileYear, p.gender, new Date());
      const tvProf = document.getElementById('lfs-tv-profile-pill');
      const tvScore = document.getElementById('lfs-tv-score-pill');
      const tvHour = document.getElementById('lfs-tv-hour-cc');
      const tvLucky = document.getElementById('lfs-tv-lucky-grid');
      const tvEv = document.getElementById('lfs-tv-event-line');
      if (tvProf) {
        const yCC = E.getYearCanChi(profileYear);
        const pName = p.name || 'Gia chủ';
        tvProf.textContent = pName.includes(yCC.name)
          ? `${pName} • ${profileYear}`
          : `${pName} • ${yCC.name} (${profileYear})`;
      }
      if (tvScore) {
        const pct = typeof ins.score === 'number' ? ` (${ins.score}%)` : '';
        tvScore.textContent = `${evalInfo.label || (evalInfo.isHoangDao ? 'Hoàng Đạo' : 'Bình Hòa')}${pct}`;
      }
      if (tvHour && ins.currentHourCC) {
        tvHour.textContent = `Giờ ${ins.currentHourCC.name} • ${evalInfo.isHoangDao ? 'Ngày Hoàng Đạo' : 'Ngày ' + evalInfo.tietKhi}`;
      }
      if (tvLucky && ins.luckyColor && ins.luckyGem && ins.departureDir) {
        tvLucky.innerHTML = `
          <div class="lfs-tv-lucky-item"><span class="lfs-tv-lucky-k">Màu hợp</span><span class="lfs-tv-lucky-v">${escapeHTML(ins.luckyColor.name)}</span></div>
          <div class="lfs-tv-lucky-item"><span class="lfs-tv-lucky-k">Trang sức</span><span class="lfs-tv-lucky-v">${escapeHTML(ins.luckyGem.name)}</span></div>
          <div class="lfs-tv-lucky-item"><span class="lfs-tv-lucky-k">Số may</span><span class="lfs-tv-lucky-v">${ins.luckyNumber}</span></div>
          <div class="lfs-tv-lucky-item"><span class="lfs-tv-lucky-k">Xuất hành</span><span class="lfs-tv-lucky-v">${escapeHTML(ins.departureDir.short)}</span></div>
        `;
      }
      if (tvEv) {
        if (holidays.length > 0) {
          tvEv.textContent = `✦ Hôm nay: ${holidays[0].name}`;
        } else {
          const upcoming = E.getUpcomingHolidays(day, month, year, 60);
          const nextMajor = upcoming.find(h => h.daysLeft > 0);
          if (nextMajor) {
            tvEv.textContent = `✦ Sắp tới: ${nextMajor.name} — còn ${nextMajor.daysLeft} ngày (${String(nextMajor.solar.day).padStart(2, '0')}/${String(nextMajor.solar.month).padStart(2, '0')})`;
          } else {
            tvEv.textContent = `✦ Tiết ${evalInfo.tietKhi} • Trực ${meta.truc.name} • ${meta.tu28.name}`;
          }
        }
      }
    } catch (_) {
      /* noop */
    }

    // 8. Sync HUD controls
    const mSel = document.getElementById('lfs-month-select');
    const ySel = document.getElementById('lfs-year-select');
    if (mSel) mSel.value = String(month);
    if (ySel) ySel.value = String(year);
    const fsSnd = document.getElementById('lfs-sound-btn');
    if (fsSnd) {
      fsSnd.textContent = tearSoundEnabled ? '🔊' : '🔇';
      fsSnd.classList.toggle('is-active', tearSoundEnabled);
    }
    const fsWake = document.getElementById('lfs-wake-btn');
    if (fsWake) {
      fsWake.classList.toggle('is-active', fsKeepScreenOn);
      fsWake.title = fsKeepScreenOn ? 'Đang giữ sáng màn hình (chạm để tắt)' : 'Giữ sáng màn hình khi để bàn';
    }
    const fsAuto = document.getElementById('lfs-autostart-btn');
    if (fsAuto) {
      fsAuto.classList.toggle('is-active', fsAutoStart);
      fsAuto.title = fsAutoStart ? 'Đang mở sẵn chế độ Full khi khởi động' : 'Mở sẵn chế độ Full khi vào ứng dụng';
    }
  }

  function openFullscreenCalendar() {
    const overlay = document.getElementById('lich-fullscreen-overlay');
    if (!overlay) return;
    isFullscreenCalendar = true;
    overlay.hidden = false;
    document.body.classList.add('lfs-open');
    renderFullscreenSheet();
    showFsHud(true);
    notifyAndroidFullscreen(true, fsKeepScreenOn);
    if (fsKeepScreenOn) syncWebWakeLock(true);
    if (typeof window.__LVN_TV_ON_FS_CHANGE === 'function') {
      window.__LVN_TV_ON_FS_CHANGE(true);
    }
  }

  function closeFullscreenCalendar() {
    const overlay = document.getElementById('lich-fullscreen-overlay');
    if (!overlay) return;
    isFullscreenCalendar = false;
    overlay.hidden = true;
    document.body.classList.remove('lfs-open');
    if (fsHudTimer) clearTimeout(fsHudTimer);
    notifyAndroidFullscreen(false, false);
    syncWebWakeLock(false);
    if (typeof window.__LVN_TV_ON_FS_CHANGE === 'function') {
      window.__LVN_TV_ON_FS_CHANGE(false);
    }
  }

  function stepDay(deltaDays) {
    if (isFullscreenCalendar) {
      spawnFsTearGhost(deltaDays >= 0 ? 'next' : 'prev');
    } else {
      spawnTearGhost(deltaDays >= 0 ? 'next' : 'prev');
    }
    playPaperTearSound();
    const d = new Date(
      state.selectedDate.year,
      state.selectedDate.month - 1,
      state.selectedDate.day + deltaDays
    );
    state.selectedDate = {
      day: d.getDate(),
      month: d.getMonth() + 1,
      year: d.getFullYear()
    };
    state.viewMonth = state.selectedDate.month;
    state.viewYear = state.selectedDate.year;
    state.folkloreOffset = 0;
    applySeasonalTheme();
    renderCalendarModule();
    if (isFullscreenCalendar) {
      renderFullscreenSheet();
    }
  }

  function renderCalendarModule() {
    const p = getActiveProfile();
    const profileYear = getProfileLunarYear(p);
    const { day, month, year } = state.selectedDate;
    const insights = E.getDailyPersonalInsights(day, month, year, profileYear, p.gender, new Date());
    const info = insights.info;
    const holidays = E.getHolidaysForDate(day, month, year, info.lunar);
    const season = E.detectSeason(day, month, year);
    const jsDate = new Date(year, month - 1, day);
    const weekdayName = E.WEEKDAYS_VN[jsDate.getDay()];
    const isFestive = jsDate.getDay() === 0 || holidays.some(h => h.type === 'tet' || h.type === 'national');

    // Controls header (Month & Year quick dropdown pickers)
    const calMonthSel = document.getElementById('cal-month-select');
    const calYearSel = document.getElementById('cal-year-select');
    if (calMonthSel) calMonthSel.value = String(state.viewMonth);
    if (calYearSel) calYearSel.value = String(state.viewYear);
    document.querySelectorAll('#view-mode-switch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === state.viewMode);
    });

    // Lịch Tờ Binding Month/Year
    document.getElementById('hero-month-year').textContent = `Tháng ${month} • Năm ${year}`;

    // Lịch Tờ Center: Weekday, Quality Chip, Monumental Solar Day (crimson on Sunday/Tết/Holidays)
    const weekdayEl = document.getElementById('hero-weekday');
    weekdayEl.textContent = weekdayName;
    weekdayEl.classList.toggle('is-festive', isFestive);

    const dayNumEl = document.getElementById('hero-day-number');
    dayNumEl.textContent = String(day).padStart(2, '0');
    dayNumEl.classList.toggle('is-festive', isFestive);

    const dayStageEl = document.getElementById('lt-day-stage');
    if (dayStageEl) dayStageEl.classList.toggle('is-festive', isFestive);

    const moonEl = document.getElementById('lt-moon-badge');
    if (moonEl) {
      moonEl.innerHTML = V.renderMoonPhaseSVG(info.lunar.day);
      moonEl.title = `${insights.moonPhase.label} (Mùng/Ngày ${info.lunar.day} Âm lịch)`;
    }

    const liveHrEl = document.getElementById('lt-live-hour');
    if (liveHrEl) {
      liveHrEl.innerHTML = `Giờ <strong>${escapeHTML(insights.currentHourCC.name)}</strong> • ${insights.currentHourCC.timeStr}`;
    }

    const gaugeEl = document.getElementById('lt-score-gauge');
    if (gaugeEl) {
      gaugeEl.innerHTML = V.renderScoreGaugeSVG(insights.dayScorePct, info.status);
    }

    const leapText = info.lunar.leap ? ' (Nhuận)' : '';
    const lunarMonthLabel = E.LUNAR_MONTH_NAMES[info.lunar.month] || `Tháng ${info.lunar.month}`;
    const lunarQuickEl = document.getElementById('lt-lunar-quick');
    if (lunarQuickEl) {
      lunarQuickEl.textContent = `${info.lunar.day} ${lunarMonthLabel}${leapText}, ${info.yearCC.name}`;
    }

    const qChip = document.getElementById('hero-quality-chip');
    qChip.className = `hero-quality-chip ${info.status}`;
    const dotClass = info.status === 'neutral' ? '' : `<span class="quality-dot ${info.status}"></span>`;
    qChip.innerHTML = `${dotClass}${info.label}`;

    // Holidays pills
    const holWrap = document.getElementById('hero-holidays-wrap');
    if (holWrap) {
      holWrap.innerHTML = holidays.map(h => `
        <span class="holiday-hero-pill ${h.type}" title="${escapeHTML(h.desc)}">
          <span>✦</span>
          <span>${escapeHTML(h.name)}</span>
        </span>`).join('');
    }

    // Dải 4 yếu tố phong thủy hợp tuổi trong ngày
    const luckyEl = document.getElementById('lt-lucky-strip');
    if (luckyEl) {
      const lc = insights.luckyColor;
      const lg = insights.luckyGem;
      const dir = insights.departureDir;
      luckyEl.innerHTML = `
        <div class="lt-lucky-item" title="Màu hợp hôm nay: ${escapeHTML(lc.name)} (hành ${lc.element})">
          <div class="lt-lucky-visual">
            <span class="lt-color-orb" style="background:linear-gradient(135deg,${lc.hex},${lc.hex2});"></span>
          </div>
          <span class="lt-lucky-label">Màu hợp</span>
        </div>
        <div class="lt-lucky-item" title="Đá / trang sức hợp: ${escapeHTML(lg.name)} (hành ${lg.element})">
          <div class="lt-lucky-visual">${V.renderGemstoneSVG(lg.c1, lg.c2, lg.c3)}</div>
          <span class="lt-lucky-label">Trang sức</span>
        </div>
        <div class="lt-lucky-item" title="Con số may mắn hôm nay theo Quái mệnh &amp; Can Chi ngày">
          <div class="lt-lucky-visual"><span class="lt-lucky-num-orb">${insights.luckyNumber}</span></div>
          <span class="lt-lucky-label">Số may mắn</span>
        </div>
        <div class="lt-lucky-item" title="Hỷ Thần: ${escapeHTML(dir.hyThan)} • Tài Thần: ${escapeHTML(dir.taiThan)}">
          <div class="lt-lucky-dir-val">${escapeHTML(dir.short)}</div>
          <span class="lt-lucky-label">Xuất hành</span>
        </div>
      `;
    }

    // Ca dao – Tục ngữ – Danh ngôn & Câu đối
    if (FL) {
      const fl = FL.getDailyFolklore(day, month, year, info.lunar, season.id, holidays, state.folkloreOffset);
      const qTypeEl = document.getElementById('lt-quote-type');
      const qTextEl = document.getElementById('lt-quote-text');
      const qSrcEl = document.getElementById('lt-quote-source');
      const cLeftEl = document.getElementById('lt-couplet-left');
      const cRightEl = document.getElementById('lt-couplet-right');
      const cMobEl = document.getElementById('lt-couplet-mobile');

      if (qTypeEl) qTypeEl.textContent = fl.quote.type;
      if (qTextEl) qTextEl.textContent = fl.quote.text;
      if (qSrcEl) qSrcEl.textContent = `— ${fl.quote.source}`;
      if (cLeftEl) cLeftEl.textContent = fl.couplet.left;
      if (cRightEl) cRightEl.textContent = fl.couplet.right;
      if (cMobEl) {
        cMobEl.innerHTML = `
          <div class="lt-couplet-mobile-line">✦ ${escapeHTML(fl.couplet.left)}</div>
          <div class="lt-couplet-mobile-line">✦ ${escapeHTML(fl.couplet.right)}</div>
        `;
      }
    }

    // Lịch Tờ Footer Row 1 Left: 2-Tier Lunar Seal + Symmetrical Can Chi Grid
    const lunarBoxEl = document.getElementById('lt-lunar-day-box');
    if (lunarBoxEl) {
      lunarBoxEl.innerHTML = `
        <span class="lt-lunar-d">${String(info.lunar.day).padStart(2, '0')}</span>
        <span class="lt-lunar-m">Th.${info.lunar.month}${info.lunar.leap ? 'N' : ''}</span>
      `;
    }
    document.getElementById('hero-lunar-line').innerHTML = `
      <span class="hero-lunar-title">${lunarMonthLabel}${leapText} • ${info.yearCC.name}</span>
      <span class="lunar-badge">${info.isHoangDao ? 'Ngày Hoàng Đạo' : info.isHacDao ? 'Ngày Hắc Đạo' : 'Bình Nhật'}</span>
    `;

    const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const tvData = window.TuVi2027Data || null;
    const tkExact = tvData && tvData.tietKhi2027 ? tvData.tietKhi2027[isoDate] : null;
    const tu28Entry = tvData && tvData.tu28 ? tvData.tu28[isoDate] : null;
    const tietKhiLabel = tkExact ? `${tkExact[0]} (${tkExact[1]})` : info.tietKhi;

    document.getElementById('hero-canchi-chips').innerHTML = `
      <div class="canchi-chip"><span class="cc-k">Ngày</span><strong>${info.dayCC.name}</strong></div>
      <div class="canchi-chip"><span class="cc-k">Tháng</span><strong>${info.monthCC.name}</strong></div>
      <div class="canchi-chip"><span class="cc-k">Năm</span><strong>${info.yearCC.name}</strong></div>
      <div class="canchi-chip"><span class="cc-k">Tiết khí</span><strong>${escapeHTML(tietKhiLabel)}</strong></div>
      <div class="canchi-chip is-wide"><span class="cc-k">Nạp âm</span><strong>${info.dayCC.napAm.name}</strong></div>
    `;

    // Lịch Tờ Footer Row 1 Right: Việc Hợp Tuổi Hôm Nay + Trực Advice + 28 Tú (2027)
    const actGridEl = document.getElementById('lt-activities-grid');
    if (actGridEl) {
      actGridEl.innerHTML = insights.suitableActivities.map(act => `
        <div class="lt-act-card">
          <div class="lt-act-icon">${V.renderActivityIconSVG(act.id)}</div>
          <div class="lt-act-text">
            <strong>${escapeHTML(act.label)}</strong>
            <span>${escapeHTML(act.desc)}</span>
          </div>
        </div>
      `).join('');
    }

    const avoidEl = document.getElementById('lt-avoid-line');
    if (avoidEl) {
      avoidEl.innerHTML = `<strong>Nên tránh:</strong> ${insights.avoidActivities.map(escapeHTML).join(' • ')}`;
    }

    const trucAdviceEl = document.getElementById('lt-truc-advice');
    if (trucAdviceEl) {
      let tu28HTML = '';
      if (tu28Entry) {
        const [tuName, tuAnimal, tuQuality, tuKy] = tu28Entry;
        const tuTone = tuQuality === 'Cát' ? 'good' : 'bad';
        const kyNote = tuKy ? ` <span class="lt-tu28-ky">• Lưu ý: ${escapeHTML(tuKy)}</span>` : '';
        tu28HTML = `<div class="lt-tu28-row"><strong>28 Tú:</strong> ${escapeHTML(tuName)} <span class="lt-tu28-animal">(${escapeHTML(tuAnimal)})</span> <span class="lt-tu28-tag ${tuTone}">${escapeHTML(tuQuality)}</span>${kyNote}</div>`;
      }
      trucAdviceEl.innerHTML = `<strong>Trực ${escapeHTML(info.truc.name)}:</strong> ${escapeHTML(info.truc.note)}.${tu28HTML}`;
    }

    // Lịch Tờ Footer Row 2: Giờ Tốt Trong Ngày Theo Tuổi (6 thẻ có Tượng Con Giáp & Sao)
    const hoursSubEl = document.getElementById('lt-best-hours-sub');
    if (hoursSubEl) {
      hoursSubEl.textContent = `Tính riêng cho tuổi ${insights.userCC.name} (${profileYear}) • Nhấn hồ sơ để đổi tuổi`;
    }
    const hoursEl = document.getElementById('hero-hoang-dao-hours');
    if (hoursEl) {
      hoursEl.innerHTML = insights.personalizedHours.map(h => {
        const starsHTML = '★'.repeat(h.stars) + `<span class="star-dim">${'★'.repeat(5 - h.stars)}</span>`;
        return `
          <div class="lt-hour-card" title="${escapeHTML(h.fullCanChi)} (${escapeHTML(h.range)}) — ${escapeHTML(h.note)}">
            <div class="lt-hour-avatar">${V.renderZodiacAvatar(h.slug, h.animal, 'sm')}</div>
            <div class="lt-hour-stars" aria-label="${h.stars} trên 5 sao">${starsHTML}</div>
            <div class="lt-hour-name">${escapeHTML(h.fullCanChi)}</div>
            <div class="lt-hour-range">${escapeHTML(h.range)}</div>
          </div>
        `;
      }).join('');
    }

    // Calendar Grid (Month or Week)
    const gridEl = document.getElementById('cal-days-grid');
    let cells = [];

    if (state.viewMode === 'month') {
      const firstOfMonth = new Date(state.viewYear, state.viewMonth - 1, 1);
      // Monday-first grid (T2..CN)
      const startOffset = (firstOfMonth.getDay() + 6) % 7;
      const daysInMonth = new Date(state.viewYear, state.viewMonth, 0).getDate();
      const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

      for (let i = 0; i < totalCells; i++) {
        const dObj = new Date(state.viewYear, state.viewMonth - 1, 1 - startOffset + i);
        cells.push({
          day: dObj.getDate(),
          month: dObj.getMonth() + 1,
          year: dObj.getFullYear(),
          otherMonth: dObj.getMonth() + 1 !== state.viewMonth
        });
      }
    } else {
      // Week view centered around selectedDate (Monday to Sunday)
      const selObj = new Date(year, month - 1, day);
      const monOffset = (selObj.getDay() + 6) % 7;
      for (let i = 0; i < 7; i++) {
        const dObj = new Date(year, month - 1, day - monOffset + i);
        cells.push({
          day: dObj.getDate(),
          month: dObj.getMonth() + 1,
          year: dObj.getFullYear(),
          otherMonth: false
        });
      }
    }

    const todayD = now.getDate(), todayM = now.getMonth() + 1, todayY = now.getFullYear();

    gridEl.innerHTML = cells.map(c => {
      const evalDay = E.evaluateDayForProfile(c.day, c.month, c.year, profileYear);
      const cellHolidays = E.getHolidaysForDate(c.day, c.month, c.year, evalDay.lunar);
      const primaryHol = cellHolidays[0] || null;
      const isSelected = c.day === day && c.month === month && c.year === year;
      const isToday = c.day === todayD && c.month === todayM && c.year === todayY;
      const key = dateKey(c.day, c.month, c.year);
      const hasNotes = (state.notes[key] || []).length > 0;

      const lunarHTML = primaryHol
        ? `<span class="hol-full">${escapeHTML(primaryHol.short)}</span><span class="hol-compact">${escapeHTML(primaryHol.mobileShort || primaryHol.short)}</span>`
        : escapeHTML(evalDay.lunar.day === 1
          ? `${evalDay.lunar.day}/${evalDay.lunar.month}${evalDay.lunar.leap ? 'N' : ''}`
          : `${evalDay.lunar.day}`);

      const dotHTML = evalDay.status !== 'neutral'
        ? `<span class="quality-dot ${evalDay.status}" title="${evalDay.label}"></span>`
        : '';

      const cellTitle = primaryHol
        ? `${primaryHol.name} (${c.day}/${c.month}/${c.year})`
        : `Ngày ${c.day}/${c.month}/${c.year} (Âm ${evalDay.lunar.day}/${evalDay.lunar.month})`;

      return `
        <button type="button"
          class="cal-cell ${c.otherMonth ? 'other-month' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'is-today' : ''}"
          data-day="${c.day}" data-month="${c.month}" data-year="${c.year}"
          title="${escapeHTML(cellTitle)}"
          aria-label="${escapeHTML(cellTitle)}">
          ${hasNotes ? '<span class="note-pin" title="Có ghi chú"></span>' : ''}
          <span class="cell-solar">${c.day}</span>
          <span class="cell-lunar ${primaryHol ? 'is-holiday' : evalDay.lunar.day === 1 ? 'is-first-lunar' : ''}">${lunarHTML}</span>
          <span class="cell-dot-slot">${dotHTML}</span>
        </button>`;
    }).join('');

    // Day insight strip
    const holInsight = holidays.length
      ? `<span style="color:#a62b2b;font-weight:700;">✦ ${escapeHTML(holidays.map(h => h.name).join(' • '))}:</span> ${escapeHTML(holidays[0].desc)} &nbsp;|&nbsp; `
      : '';
    document.getElementById('cal-day-reasons').innerHTML =
      `${holInsight}<strong>Đối chiếu tuổi ${E.getYearCanChi(profileYear).name}:</strong> ${info.reasons.join(' • ')} — <em>${info.truc.note}</em>`;

    // Render active bottom utility panel
    renderUtilityDock();
  }

  function renderUtilityDock() {
    document.querySelectorAll('#utility-tab-switch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.utab === state.utilityTab);
    });

    const container = document.getElementById('utility-panel-body');
    if (state.utilityTab === 'holidays') {
      const NEARBY_DAYS = 45;
      const TET_COUNTDOWN_WINDOW = 60;
      const anchor = state.selectedDate;
      const isTodayAnchor =
        anchor.day === now.getDate() &&
        anchor.month === now.getMonth() + 1 &&
        anchor.year === now.getFullYear();

      const upcomingWindow = E.getUpcomingHolidays(anchor.day, anchor.month, anchor.year, TET_COUNTDOWN_WINDOW);
      const nextTet = upcomingWindow.find(item => item.lunar.day === 1 && item.lunar.month === 1 && !item.lunar.leap);

      const nearbyHolidays = upcomingWindow.filter(item => item.daysLeft <= NEARBY_DAYS);
      const filtered = nearbyHolidays.filter(item => {
        if (state.holidayFilter === 'tet') return item.type === 'tet';
        if (state.holidayFilter === 'national') return item.type === 'national' || item.calendar === 'solar';
        return true;
      });

      const countdownHTML = nextTet ? `
        <div class="tet-countdown-banner">
          <div>
            <div style="font-size:11.5px;font-weight:800;letter-spacing:0.07em;text-transform:uppercase;color:#a62b2b;">
              ✦ Sắp tới Tết Nguyên Đán
            </div>
            <strong style="font-size:16px;display:block;margin:2px 0;">
              Tết ${nextTet.yearCanChi} (${nextTet.lunar.year}) — ${E.WEEKDAYS_VN[new Date(nextTet.solar.year, nextTet.solar.month - 1, nextTet.solar.day).getDay()]}, ${String(nextTet.solar.day).padStart(2, '0')}/${String(nextTet.solar.month).padStart(2, '0')}/${nextTet.solar.year}
            </strong>
            <span style="font-size:12px;color:var(--text-secondary);">Nhấn để mở lịch ngày Mùng 1 Tết và xem giao diện sắc hoa mùa Xuân</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="tet-countdown-days">
              ${nextTet.daysLeft === 0 ? 'Hôm nay Mùng 1 Tết!' : `Còn ${nextTet.daysLeft} ngày`}
            </span>
            <button type="button" class="neu-btn neu-btn-primary" id="jump-next-tet-btn"
              data-jump-d="${nextTet.solar.day}" data-jump-m="${nextTet.solar.month}" data-jump-y="${nextTet.solar.year}">
              Xem lịch Tết &rsaquo;
            </button>
          </div>
        </div>` : '';

      const listHTML = filtered.length
        ? `<div class="holiday-list-grid">${filtered.map(h => {
            const wd = E.WEEKDAYS_VN[new Date(h.solar.year, h.solar.month - 1, h.solar.day).getDay()];
            const solarText = `${wd}, ${String(h.solar.day).padStart(2, '0')}/${String(h.solar.month).padStart(2, '0')}/${h.solar.year}`;
            const lunarText = `${h.lunar.day}/${h.lunar.month} Âm lịch`;
            const daysBadge = h.daysLeft === 0 ? 'Hôm nay' : h.daysLeft === 1 ? 'Ngày mai' : `Còn ${h.daysLeft} ngày`;
            return `
              <button type="button" class="holiday-row-card neu-raised-sm"
                data-jump-d="${h.solar.day}" data-jump-m="${h.solar.month}" data-jump-y="${h.solar.year}"
                title="${escapeHTML(h.desc)}">
                <div class="holiday-row-left">
                  <strong>${escapeHTML(h.name)}</strong>
                  <span>${solarText} • ${lunarText}</span>
                </div>
                <span class="holiday-countdown-pill ${h.type}">${daysBadge}</span>
              </button>`;
          }).join('')}</div>`
        : `<div class="neu-inset-sm" style="padding:14px 16px;font-size:12.8px;color:var(--text-muted);text-align:center;">
             Chưa có ngày Tết hoặc lễ lớn nào trong ${NEARBY_DAYS} ngày tới${isTodayAnchor ? '' : ` tính từ ${anchor.day}/${anchor.month}/${anchor.year}`}. Các ngày lễ trong năm sẽ tự động hiện khi gần tới.
           </div>`;

      const headingText = isTodayAnchor
        ? `Ngày Tết &amp; Lễ gần tới trong ${NEARBY_DAYS} ngày (${filtered.length})`
        : `Ngày Tết &amp; Lễ trong ${NEARBY_DAYS} ngày từ ${anchor.day}/${anchor.month}/${anchor.year} (${filtered.length})`;

      container.innerHTML = `
        ${countdownHTML}
        <div class="holiday-filter-row">
          <strong style="font-size:13px;color:var(--text-secondary);">${headingText}</strong>
          <div id="holiday-filter-switch" class="segmented-pill neu-inset-sm">
            <button type="button" data-hfilter="all" class="${state.holidayFilter === 'all' ? 'active' : ''}">Sắp tới</button>
            <button type="button" data-hfilter="tet" class="${state.holidayFilter === 'tet' ? 'active' : ''}">Ngày Tết</button>
            <button type="button" data-hfilter="national" class="${state.holidayFilter === 'national' ? 'active' : ''}">Lễ Dương lịch</button>
          </div>
        </div>
        ${listHTML}`;

      container.querySelectorAll('#holiday-filter-switch button').forEach(btn => {
        btn.addEventListener('click', () => {
          state.holidayFilter = btn.dataset.hfilter;
          renderUtilityDock();
        });
      });

      container.querySelectorAll('[data-jump-d]').forEach(el => {
        el.addEventListener('click', () => {
          state.selectedDate = {
            day: parseInt(el.dataset.jumpD, 10),
            month: parseInt(el.dataset.jumpM, 10),
            year: parseInt(el.dataset.jumpY, 10)
          };
          state.viewMonth = state.selectedDate.month;
          state.viewYear = state.selectedDate.year;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          triggerSheetFlip();
          document.getElementById('app-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } else if (state.utilityTab === 'profiles') {
      const cardsHTML = state.profiles.map(p => {
        const ly = getProfileLunarYear(p);
        const cc = E.getYearCanChi(ly);
        const cp = E.getCungPhi(ly, p.gender);
        const isActive = p.id === state.activeProfileId;
        return `
          <div class="profile-card ${isActive ? 'active' : ''}" data-select-profile="${p.id}">
            <div class="profile-card-left">
              ${V.renderZodiacAvatar(cc.slug, cc.animal, 'sm')}
              <div class="profile-card-info">
                <strong>${escapeHTML(p.name)}</strong>
                <span>${cc.name} (${ly}) • ${p.gender === 'female' ? 'Nữ' : 'Nam'} • Cung ${cp.quai.name}</span>
              </div>
            </div>
            ${state.profiles.length > 1
              ? `<button type="button" class="profile-delete-btn" data-delete-profile="${p.id}" title="Xóa hồ sơ">×</button>`
              : ''}
          </div>`;
      }).join('');

      container.innerHTML = `
        <div class="profiles-grid">${cardsHTML}</div>
        <form id="add-profile-form" class="form-grid-5">
          <div class="form-field">
            <label for="pf-name">Tên hồ sơ</label>
            <input id="pf-name" type="text" class="neu-input" placeholder="VD: Trần Minh Anh" required />
          </div>
          <div class="form-field">
            <label for="pf-year">Năm sinh</label>
            <input id="pf-year" type="number" min="1920" max="2035" value="1990" class="neu-input" required />
          </div>
          <div class="form-field">
            <label for="pf-caltype">Lịch sinh</label>
            <select id="pf-caltype" class="neu-select">
              <option value="lunar">Âm lịch</option>
              <option value="solar">Dương lịch</option>
            </select>
          </div>
          <div class="form-field">
            <label for="pf-gender">Giới tính</label>
            <select id="pf-gender" class="neu-select">
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
            </select>
          </div>
          <button type="submit" class="neu-btn neu-btn-primary" style="height:40px;">+ Thêm tuổi</button>
        </form>`;

      // Wire profile card clicks & form
      container.querySelectorAll('[data-select-profile]').forEach(card => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('[data-delete-profile]')) return;
          state.activeProfileId = card.dataset.selectProfile;
          state.previewZodiacYear = null;
          saveJSON(STORAGE_ACTIVE_PROFILE, state.activeProfileId);
          renderAll();
        });
      });
      container.querySelectorAll('[data-delete-profile]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const delId = btn.dataset.deleteProfile;
          state.profiles = state.profiles.filter(p => p.id !== delId);
          if (state.activeProfileId === delId && state.profiles.length) {
            state.activeProfileId = state.profiles[0].id;
          }
          saveJSON(STORAGE_PROFILES, state.profiles);
          saveJSON(STORAGE_ACTIVE_PROFILE, state.activeProfileId);
          renderAll();
        });
      });
      document.getElementById('add-profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('pf-name').value.trim();
        const birthYear = parseInt(document.getElementById('pf-year').value, 10);
        const calendarType = document.getElementById('pf-caltype').value;
        const gender = document.getElementById('pf-gender').value;
        if (!name || isNaN(birthYear)) return;
        const newId = 'p-' + Date.now();
        state.profiles.push({ id: newId, name, birthYear, calendarType, gender });
        state.activeProfileId = newId;
        saveJSON(STORAGE_PROFILES, state.profiles);
        saveJSON(STORAGE_ACTIVE_PROFILE, state.activeProfileId);
        renderAll();
      });
    } else if (state.utilityTab === 'converter') {
      const selLunar = E.convertSolar2Lunar(state.selectedDate.day, state.selectedDate.month, state.selectedDate.year);
      const leapMonthOfSelYear = E.getLeapMonthOfYear(selLunar.year);
      const resHTML = state.convResult
        ? (state.convResult.valid
          ? `<div class="converter-result neu-inset-sm">
               <div>
                 <div style="font-size:12px;color:var(--text-muted);">Kết quả quy đổi Dương lịch (UTC+7):</div>
                 <strong style="font-size:15.5px;color:var(--accent-strong);">
                   ${E.WEEKDAYS_VN[new Date(state.convResult.year, state.convResult.month - 1, state.convResult.day).getDay()]},
                   ngày ${state.convResult.day}/${state.convResult.month}/${state.convResult.year}
                 </strong>
                 <span style="font-size:12px;color:var(--text-secondary);display:block;">
                   Ngày ${E.getDayCanChi(state.convResult.jd).name} • Tiết ${E.getTietKhi(state.convResult.jd)}
                 </span>
               </div>
               <button type="button" id="jump-converted-btn" class="neu-btn neu-btn-primary">Nhảy lịch tới ngày này ›</button>
             </div>`
          : `<div class="converter-result neu-inset-sm" style="color:var(--bad);font-weight:600;">${escapeHTML(state.convResult.error)}</div>`)
        : '';

      container.innerHTML = `
        <form id="lunar-conv-form">
          <div class="form-grid-4">
            <div class="form-field">
              <label for="conv-day">Ngày Âm lịch (1–30)</label>
              <input id="conv-day" type="number" min="1" max="30" value="${selLunar.day}" class="neu-input" required />
            </div>
            <div class="form-field">
              <label for="conv-month">Tháng Âm lịch (1–12)</label>
              <input id="conv-month" type="number" min="1" max="12" value="${selLunar.month}" class="neu-input" required />
            </div>
            <div class="form-field">
              <label for="conv-year">Năm Âm lịch</label>
              <input id="conv-year" type="number" min="1901" max="2099" value="${selLunar.year}" class="neu-input" required />
            </div>
            <button type="submit" class="neu-btn neu-btn-primary" style="height:40px;">Đổi sang Dương</button>
          </div>
          <div style="margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text-secondary);cursor:pointer;">
              <input id="conv-leap" type="checkbox" ${selLunar.leap ? 'checked' : ''} style="accent-color:var(--gold);width:15px;height:15px;" />
              Tháng nhuận Âm lịch
            </label>
            <span id="conv-leap-hint" style="font-size:11.5px;color:var(--text-muted);">
              ${leapMonthOfSelYear ? `Gợi ý: Năm ${selLunar.year} có tháng ${leapMonthOfSelYear} nhuận` : `Năm ${selLunar.year} không có tháng nhuận`}
            </span>
          </div>
        </form>
        ${resHTML}`;

      const yearInput = document.getElementById('conv-year');
      yearInput.addEventListener('input', () => {
        const y = parseInt(yearInput.value, 10);
        const hint = document.getElementById('conv-leap-hint');
        if (y >= 1901 && y <= 2099) {
          const lm = E.getLeapMonthOfYear(y);
          hint.textContent = lm ? `Gợi ý: Năm ${y} có tháng ${lm} nhuận` : `Năm ${y} không có tháng nhuận`;
        }
      });

      document.getElementById('lunar-conv-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const ld = parseInt(document.getElementById('conv-day').value, 10);
        const lm = parseInt(document.getElementById('conv-month').value, 10);
        const ly = parseInt(document.getElementById('conv-year').value, 10);
        const isLeap = document.getElementById('conv-leap').checked ? 1 : 0;
        const res = E.convertLunar2Solar(ld, lm, ly, isLeap);
        state.convResult = res;
        if (res.valid) {
          // Auto jump directly to converted date as requested
          state.selectedDate = { day: res.day, month: res.month, year: res.year };
          state.viewMonth = res.month;
          state.viewYear = res.year;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          triggerSheetFlip();
        } else {
          renderUtilityDock();
        }
      });

      const jumpBtn = document.getElementById('jump-converted-btn');
      if (jumpBtn && state.convResult && state.convResult.valid) {
        jumpBtn.addEventListener('click', () => {
          state.selectedDate = { day: state.convResult.day, month: state.convResult.month, year: state.convResult.year };
          state.viewMonth = state.convResult.month;
          state.viewYear = state.convResult.year;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          triggerSheetFlip();
        });
      }
    } else if (state.utilityTab === 'notes') {
      const key = dateKey(state.selectedDate.day, state.selectedDate.month, state.selectedDate.year);
      const dayNotes = state.notes[key] || [];
      const listHTML = dayNotes.length
        ? dayNotes.map((n, idx) => `
            <div class="note-item neu-raised-sm">
              <div>
                <strong style="font-size:13px;">${escapeHTML(n.title)}</strong>
                ${n.time ? `<span style="font-size:11.5px;color:var(--accent);margin-left:8px;">${escapeHTML(n.time)}</span>` : ''}
              </div>
              <button type="button" class="profile-delete-btn" data-del-note="${idx}" title="Xóa ghi chú">×</button>
            </div>`).join('')
        : `<div style="font-size:12.5px;color:var(--text-muted);padding:10px 2px;">Chưa có ghi chú hay sự kiện nào cho ngày ${state.selectedDate.day}/${state.selectedDate.month}/${state.selectedDate.year}.</div>`;

      container.innerHTML = `
        <form id="add-note-form" class="form-note-row">
          <div class="form-field">
            <label for="note-title">Ghi chú / Sự kiện ngày ${state.selectedDate.day}/${state.selectedDate.month}/${state.selectedDate.year}</label>
            <input id="note-title" type="text" class="neu-input" placeholder="VD: Cúng Rằm, Ký hợp đồng, Họp gia đình..." required />
          </div>
          <div class="form-field">
            <label for="note-time">Giờ (tùy chọn)</label>
            <input id="note-time" type="time" class="neu-input" />
          </div>
          <button type="submit" class="neu-btn neu-btn-primary" style="height:40px;">Lưu</button>
        </form>
        <div class="notes-list">${listHTML}</div>`;

      document.getElementById('add-note-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('note-title').value.trim();
        const time = document.getElementById('note-time').value;
        if (!title) return;
        if (!state.notes[key]) state.notes[key] = [];
        state.notes[key].push({ title, time });
        saveJSON(STORAGE_NOTES, state.notes);
        renderCalendarModule();
      });

      container.querySelectorAll('[data-del-note]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.delNote, 10);
          if (state.notes[key]) {
            state.notes[key].splice(idx, 1);
            if (!state.notes[key].length) delete state.notes[key];
            saveJSON(STORAGE_NOTES, state.notes);
            renderCalendarModule();
          }
        });
      });
    }
  }

  // ==========================================================================
  // MODULE 2: TỬ VI 12 CON GIÁP (2 LINKED SCREENS)
  // ==========================================================================
  function renderStars(count) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
      const filled = i <= count;
      html += `
        <svg class="star-svg" viewBox="0 0 24 24" fill="${filled ? '#d99b26' : 'rgba(148,163,184,0.28)'}">
          <path d="M12 2.4l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.25l-5.8 3.05 1.1-6.47L2.6 9.25l6.5-.95L12 2.4z"/>
        </svg>`;
    }
    return html;
  }

  function renderHoroscopeModule() {
    const p = getActiveProfile();
    const profileLy = getProfileLunarYear(p);
    const ly = state.previewZodiacYear || profileLy;
    const ltLy = state.lifetimeYear || profileLy;
    const activeGender = state.lifetimeGender || p.gender;
    const isPreviewing = state.horoscopeMode === 'lifetime'
      ? ((state.lifetimeYear !== null && state.lifetimeYear !== profileLy)
         || (state.lifetimeGender !== null && state.lifetimeGender !== p.gender))
      : (state.previewZodiacYear !== null && state.previewZodiacYear !== profileLy);
    const activeGalleryChi = E.getYearCanChi(state.horoscopeMode === 'lifetime' ? ltLy : ly).chi;
    const h = E.getHoroscope(ly, p.gender, state.horoscopeYear);
    const wrap = document.getElementById('horoscope-container');

    const yearOptions = [2025, 2026, 2027, 2028];
    if (!yearOptions.includes(state.horoscopeYear)) yearOptions.push(state.horoscopeYear);
    yearOptions.sort((a, b) => a - b);

    const renderYearOptions = (minY, maxY, selectedY, reverse = false) => {
      let opts = '';
      if (reverse) {
        for (let y = maxY; y >= minY; y--) {
          opts += `<option value="${y}" ${y === selectedY ? 'selected' : ''}>${y} — ${E.getYearCanChi(y).name}</option>`;
        }
      } else {
        for (let y = minY; y <= maxY; y++) {
          opts += `<option value="${y}" ${y === selectedY ? 'selected' : ''}>${y} — ${E.getYearCanChi(y).name}</option>`;
        }
      }
      return opts;
    };

    const modeSwitchHTML = `
      <div class="hs-mode-bar">
        <div class="hs-mode-switch neu-inset-sm" role="tablist" aria-label="Chế độ xem Tử Vi">
          <button type="button" data-hs-mode="yearly" class="${state.horoscopeMode === 'yearly' ? 'active' : ''}">Vận Hạn Năm</button>
          <button type="button" data-hs-mode="lifetime" class="${state.horoscopeMode === 'lifetime' ? 'active' : ''}">✦ Trọn Đời</button>
          <button type="button" data-hs-mode="family" class="${state.horoscopeMode === 'family' ? 'active' : ''}">♥ Vợ Chồng &amp; Con</button>
        </div>
        ${state.horoscopeMode === 'yearly' && state.horoscopeScreen === 1 ? `
          <div class="hs-year-controls">
            <div class="segmented-pill neu-inset-sm">
              ${yearOptions.map(yr => `
                <button type="button" class="${yr === state.horoscopeYear ? 'active' : ''}" data-hs-year="${yr}">
                  ${yr} ${E.getYearCanChi(yr).name}
                </button>`).join('')}
            </div>
            <select class="neu-select hs-year-select" data-hs-year-select aria-label="Chọn năm xem hạn">
              ${renderYearOptions(1950, 2090, state.horoscopeYear)}
            </select>
          </div>` : ''}
      </div>`;

    // Representative adult birth years for all 12 Zodiacs (1984 Giáp Tý .. 1995 Ất Hợi)
    const sampleYearsByChi = [1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1980, 1981, 1982, 1983];
    const gallerySub = state.horoscopeMode === 'lifetime'
      ? 'Chạm linh vật bất kỳ để tra nhanh Tử Vi Trọn Đời theo con giáp'
      : `Chạm linh vật bất kỳ để xem nhanh vận hạn năm ${state.horoscopeYear}`;
    const galleryHTML = `
      <div class="zodiac-gallery-card neu-raised">
        <div class="zodiac-gallery-head">
          <div>
            <strong style="font-size:13.5px;display:block;">Bộ Sưu Tập 12 Con Giáp Sứ Ngọc</strong>
            <span style="font-size:11.5px;color:var(--text-muted);">${gallerySub}</span>
          </div>
          ${isPreviewing
            ? `<button type="button" id="reset-profile-zodiac" class="neu-btn" style="padding:6px 12px;font-size:11.5px;">↺ Về tuổi hồ sơ (${E.getYearCanChi(profileLy).name})</button>`
            : `<span style="font-size:11.5px;font-weight:700;color:var(--gold);">Đang xem đúng tuổi hồ sơ</span>`}
        </div>
        <div class="zodiac-gallery-grid">
          ${E.CHI.map((chiName, idx) => {
            const slug = E.ZODIAC_SLUGS[idx];
            const animal = E.ZODIAC_ANIMALS[idx];
            const targetYear = E.getYearCanChi(profileLy).chi === idx ? profileLy : sampleYearsByChi[idx];
            const isSelected = activeGalleryChi === idx;
            return `
              <button type="button" class="zodiac-chip-btn ${isSelected ? 'active' : ''}" data-pick-zodiac-year="${targetYear}" title="Xem tử vi tuổi ${chiName} (${animal})">
                ${V.renderZodiacAvatar(slug, animal, 'md')}
                <strong>${chiName}</strong>
                <span>${animal}</span>
              </button>`;
          }).join('')}
        </div>
      </div>`;

    if (state.horoscopeMode === 'family' && window.TuoiGiaDao) {
      // MÀN HÌNH 3: XEM TUỔI VỢ CHỒNG & CON CÁI (GIA ĐẠO)
      const GD = window.TuoiGiaDao;
      const hY = state.familyHusbandYear;
      const wY = state.familyWifeYear;
      const cY = state.familyChildYear;
      const cG = state.familyChildGender;

      const subTabsHTML = `
        <div class="gd-subtabs neu-inset-sm" role="tablist" aria-label="Mục con Gia Đạo">
          <button type="button" data-gd-sub="couple" class="${state.familySubTab === 'couple' ? 'active' : ''}">♥ Tuổi Vợ Chồng</button>
          <button type="button" data-gd-sub="child" class="${state.familySubTab === 'child' ? 'active' : ''}">👶 Tuổi Con Với Bố Mẹ</button>
          <button type="button" data-gd-sub="planner" class="${state.familySubTab === 'planner' ? 'active' : ''}">✦ Chọn Năm Sinh Con</button>
        </div>`;

      const couplePickerHTML = `
        <div class="td-picker-bar neu-inset-sm">
          <label class="td-picker-group">
            <span>Tuổi Chồng / Bố:</span>
            <select id="gd-husband-year" class="neu-select" style="min-width:150px;" aria-label="Chọn năm sinh Chồng hoặc Bố">
              ${renderYearOptions(1940, 2020, hY, true)}
            </select>
          </label>
          <label class="td-picker-group">
            <span>Tuổi Vợ / Mẹ:</span>
            <select id="gd-wife-year" class="neu-select" style="min-width:150px;" aria-label="Chọn năm sinh Vợ hoặc Mẹ">
              ${renderYearOptions(1940, 2020, wY, true)}
            </select>
          </label>
          ${state.familySubTab === 'child' ? `
            <label class="td-picker-group">
              <span>Tuổi Con:</span>
              <select id="gd-child-year" class="neu-select" style="min-width:146px;" aria-label="Chọn năm sinh Con">
                ${renderYearOptions(1985, 2040, cY, true)}
              </select>
            </label>
            <label class="td-picker-group">
              <span>Giới tính con:</span>
              <select id="gd-child-gender" class="neu-select" style="width:110px;" aria-label="Chọn giới tính Con">
                <option value="male" ${cG === 'male' ? 'selected' : ''}>Bé Trai</option>
                <option value="female" ${cG === 'female' ? 'selected' : ''}>Bé Gái</option>
              </select>
            </label>` : ''}
        </div>`;

      let bodyHTML = '';
      if (state.familySubTab === 'couple') {
        const res = GD.evaluateCouple(hY, wY);
        bodyHTML = `
          <div class="gd-couple-hero neu-raised">
            <div class="gd-person-box">
              <span class="gd-person-role">Chồng (Nam mạng)</span>
              ${V.renderZodiacAvatar(res.husband.cc.slug, res.husband.cc.animal, 'lg')}
              <div class="gd-person-name">${escapeHTML(res.husband.cc.name)} (${hY})</div>
              <div class="gd-person-meta">Mệnh ${escapeHTML(res.husband.cc.napAm.name)}<br/>Cung ${escapeHTML(res.husband.cp.quai.name)} (${escapeHTML(res.husband.cp.quai.group)})</div>
            </div>

            <div class="gd-score-center neu-inset-sm">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:var(--text-muted);text-transform:uppercase;">Điểm Hòa Hợp</div>
              <div class="gd-score-big">${res.totalScore.toFixed(1)}<small>/10</small></div>
              <span class="rating-pill ${res.rating.tone}" style="font-size:11px;padding:4px 10px;">${escapeHTML(res.rating.label)}</span>
              <span style="font-size:11.5px;font-weight:700;color:var(--accent-strong);">Cung ${escapeHTML(res.duNien.name)}</span>
            </div>

            <div class="gd-person-box">
              <span class="gd-person-role">Vợ (Nữ mạng)</span>
              ${V.renderZodiacAvatar(res.wife.cc.slug, res.wife.cc.animal, 'lg')}
              <div class="gd-person-name">${escapeHTML(res.wife.cc.name)} (${wY})</div>
              <div class="gd-person-meta">Mệnh ${escapeHTML(res.wife.cc.napAm.name)}<br/>Cung ${escapeHTML(res.wife.cp.quai.name)} (${escapeHTML(res.wife.cp.quai.group)})</div>
            </div>
          </div>

          <div class="td-section-card neu-raised">
            <h3><span>☯</span> Phân Tích 5 Tiêu Chuẩn Hôn Nhân Cổ Truyền</h3>
            <div class="gd-pillars-list">
              ${res.pillars.map(pl => {
                const pct = Math.round((pl.score / pl.maxScore) * 100);
                return `
                  <div class="gd-pillar-row neu-inset-sm">
                    <div class="gd-pillar-head">
                      <strong>${escapeHTML(pl.title)}</strong>
                      <span class="dir-star-tag ${pl.tone === 'great' || pl.tone === 'good' ? 'good' : pl.tone === 'bad' ? 'bad' : 'neutral'}">${pl.score.toFixed(1)} / ${pl.maxScore.toFixed(1)}đ • ${escapeHTML(pl.label)}</span>
                    </div>
                    <div class="gd-pillar-sub">${escapeHTML(pl.detail)}</div>
                    <div class="gd-bar-track"><div class="gd-bar-fill ${pl.tone}" style="width:${pct}%;"></div></div>
                    <p>${escapeHTML(pl.desc)}</p>
                  </div>`;
              }).join('')}
            </div>
          </div>

          <div class="td-section-card neu-raised">
            <h3><span>✦</span> Lời Khuyên &amp; Hóa Giải Phong Thủy Gia Đạo</h3>
            ${res.thongQuan ? `
              <div class="gd-tq-banner">
                <strong>✦ Gợi ý Thông Quan Hóa Giải:</strong> Bản mệnh Chồng (${escapeHTML(res.husband.cc.napAm.element)}) &amp; Vợ (${escapeHTML(res.wife.cc.napAm.element)}) có chiều tương khắc — ưu tiên sinh con mang hành <strong>${escapeHTML(res.thongQuan.mediator)}</strong> (<em>${escapeHTML(res.thongQuan.cycle)}</em>) để hóa giải tự nhiên và gia tăng phúc khí!
              </div>` : ''}
            <div class="gd-remedy-list">
              ${res.remedies.map(r => `<div class="gd-remedy-item neu-inset-sm">${escapeHTML(r)}</div>`).join('')}
            </div>
            <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
              <button type="button" class="neu-btn neu-btn-primary" data-gd-sub="planner" style="font-size:12.5px;padding:8px 16px;">✦ Xem gợi ý năm sinh con đẹp (2026–2035) ›</button>
              <button type="button" class="neu-btn" data-gd-sub="child" style="font-size:12.5px;padding:8px 16px;">👶 Chấm điểm tuổi con đã sinh</button>
            </div>
          </div>`;
      } else if (state.familySubTab === 'child') {
        const ch = GD.evaluateChild(hY, wY, cY, cG);
        const renderSide = (title, side, parentCC) => `
          <div class="gd-side-card neu-raised">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <div>
                <strong style="font-size:14.5px;display:block;">${escapeHTML(title)}</strong>
                <span style="font-size:11.8px;color:var(--text-muted);">${escapeHTML(parentCC.name)} (${escapeHTML(parentCC.napAm.name)})</span>
              </div>
              <span class="rating-pill ${side.rating.tone}" style="font-size:12px;padding:4px 11px;">${side.score.toFixed(1)}/10</span>
            </div>
            ${side.items.map(it => `
              <div class="gd-side-item neu-inset-sm">
                <div>
                  <strong style="display:block;font-size:12.2px;">${escapeHTML(it.title)}</strong>
                  <span style="font-size:11.2px;color:var(--text-muted);">${escapeHTML(it.val)}</span>
                </div>
                <span class="dir-star-tag ${it.tone === 'great' || it.tone === 'good' ? 'good' : it.tone === 'bad' ? 'bad' : 'neutral'}">${escapeHTML(it.label)}</span>
              </div>`).join('')}
          </div>`;

        bodyHTML = `
          <div class="td-hero-card neu-raised">
            <div class="td-hero-top">
              <div class="td-hero-info">
                <span class="horoscope-badge-top" style="margin-bottom:6px;">👶 ĐÁNH GIÁ HÒA HỢP CON ↔ BỐ MẸ</span>
                <h2 class="hs1-age-title">${cG === 'female' ? 'Bé Gái' : 'Bé Trai'} ${escapeHTML(ch.child.cc.name)} (${cY})</h2>
                <div class="hs1-age-meta">Mệnh ${escapeHTML(ch.child.cc.napAm.name)} (${escapeHTML(ch.child.cc.napAm.element)}) • Cung ${escapeHTML(ch.child.cp.quai.name)} (${escapeHTML(ch.child.cp.quai.group)})</div>
                <div class="rating-row" style="margin-top:10px;">
                  <span class="rating-pill ${ch.rating.tone}">${ch.totalScore.toFixed(1)}/10 • ${escapeHTML(ch.rating.label)}</span>
                </div>
                <div class="td-meta-pills">
                  ${ch.tags.map(t => `<span class="td-meta-pill accent">✦ ${escapeHTML(t)}</span>`).join('')}
                </div>
              </div>
              ${V.renderZodiacAvatar(ch.child.cc.slug, ch.child.cc.animal, 'lg')}
            </div>

            ${ch.isThongQuan && ch.thongQuanInfo ? `
              <div class="gd-tq-banner" style="margin-top:14px;margin-bottom:0;">
                <strong>✦ CẦU NỐI THÔNG QUAN ĐẠI CÁT (+1.5đ):</strong> Bé mang hành <strong>${escapeHTML(ch.child.cc.napAm.element)}</strong> đứng đúng vị trí trung gian hóa giải xung khắc Bố – Mẹ (<em>${escapeHTML(ch.thongQuanInfo.cycle)}</em>), giúp gia đạo hòa thuận và tài vận hanh thông!
              </div>` : ''}
          </div>

          <div class="td-grid-2">
            ${renderSide('Hòa hợp với Bố', ch.withFather, ch.father.cc)}
            ${renderSide('Hòa hợp với Mẹ', ch.withMother, ch.mother.cc)}
          </div>

          <!-- Danh sách các con trong gia đình (Lưu LocalStorage) -->
          <div class="td-section-card neu-raised">
            <h3><span>👨‍👩‍👧‍👦</span> Danh Sách Các Con Trong Gia Đình</h3>
            ${state.familyChildren.length ? `
              <div class="gd-children-grid">
                ${state.familyChildren.map((item, idx) => {
                  const ev = GD.evaluateChild(hY, wY, item.year, item.gender);
                  const isCur = item.year === cY && item.gender === cG;
                  return `
                    <div class="gd-child-card ${isCur ? 'active neu-raised-sm' : 'neu-inset-sm'}" data-pick-child="${idx}">
                      <div>
                        <strong style="display:block;font-size:13px;">${escapeHTML(item.name)} (${item.year})</strong>
                        <span style="font-size:11.5px;color:var(--text-secondary);">${item.gender === 'female' ? 'Bé Gái' : 'Bé Trai'} • ${escapeHTML(ev.child.cc.name)} • <b style="color:var(--accent-strong);">${ev.totalScore.toFixed(1)}/10</b></span>
                      </div>
                      <button type="button" class="profile-delete-btn" data-del-child="${idx}" title="Xóa bé khỏi danh sách">×</button>
                    </div>`;
                }).join('')}
              </div>` : `<p style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px;">Lưu thông tin các bé (Bé 1, Bé 2...) để so sánh nhanh độ hòa hợp của từng bé với Bố Mẹ.</p>`}

            <form id="gd-add-child-form" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <input id="gd-child-name" type="text" class="neu-input" placeholder="Tên gọi ở nhà (VD: Bé Bông)" style="flex:1;min-width:160px;height:38px;" required />
              <button type="submit" class="neu-btn neu-btn-primary" style="height:38px;padding:0 16px;font-size:12.5px;">+ Lưu bé (${cY} • ${cG === 'female' ? 'Gái' : 'Trai'})</button>
            </form>
          </div>`;
      } else {
        // CHẾ ĐỘ 3: GỢI Ý NĂM SINH CON TỐT NHẤT (2026 – 2035)
        const rec = GD.recommendChildYears(hY, wY, 2026, 2035);
        const hCC = E.getYearCanChi(hY);
        const wCC = E.getYearCanChi(wY);
        const tq = GD.getThongQuanElement(hCC.napAm.element, wCC.napAm.element);

        bodyHTML = `
          <div class="td-section-card neu-raised">
            <h3><span>✦</span> Top 3 Năm Sinh Con Đẹp Nhất (2026 – 2035)</h3>
            <p class="td-lead-text" style="margin-bottom:14px;">
              Tự động chấm điểm cả 10 năm tới cho Bố <strong>${escapeHTML(hCC.name)} (${hY})</strong> và Mẹ <strong>${escapeHTML(wCC.name)} (${wY})</strong>.
              ${tq ? `Ưu tiên năm hành <strong>${escapeHTML(tq.mediator)}</strong> để làm cầu nối Thông Quan (<em>${escapeHTML(tq.cycle)}</em>).` : ''}
            </p>

            <div class="gd-planner-top3">
              ${rec.top3.map((item, rank) => `
                <div class="gd-top-card neu-raised-sm" data-inspect-child-year="${item.year}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <span class="horoscope-badge-top" style="margin:0;padding:3px 9px;font-size:10.5px;">Hạng #${rank + 1}</span>
                    <strong style="font-size:17px;color:var(--accent-strong);">${item.avgScore.toFixed(1)}/10</strong>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;margin:4px 0;">
                    ${V.renderZodiacAvatar(item.cc.slug, item.cc.animal, 'sm')}
                    <div>
                      <strong style="display:block;font-size:14.5px;">Năm ${item.year} (${escapeHTML(item.cc.name)})</strong>
                      <span style="font-size:11.5px;color:var(--text-secondary);">Mệnh ${escapeHTML(item.cc.napAm.name)}</span>
                    </div>
                  </div>
                  ${item.isThongQuan ? `<span class="dir-star-tag good" style="align-self:flex-start;">✦ Thông Quan Hóa Giải</span>` : ''}
                  <span style="font-size:11.5px;color:var(--text-muted);">${escapeHTML(item.genderNote)} • Trai ${item.boyScore.toFixed(1)} / Gái ${item.girlScore.toFixed(1)}</span>
                </div>`).join('')}
            </div>

            <div class="tuvi2027-sec-title" style="margin-bottom:10px;">Bảng so sánh đầy đủ 10 năm (2026 – 2035) — Chạm năm bất kỳ để xem chi tiết</div>
            <div class="gd-planner-list">
              ${rec.list.map(item => `
                <div class="gd-year-row neu-inset-sm" data-inspect-child-year="${item.year}">
                  <div>
                    <strong style="font-size:13.5px;display:block;">${item.year} — ${escapeHTML(item.cc.name)} (${escapeHTML(item.cc.napAm.element)})</strong>
                    <span style="font-size:11.5px;color:var(--text-secondary);">
                      Bố ${item.fatherScore.toFixed(1)}đ • Mẹ ${item.motherScore.toFixed(1)}đ${item.isThongQuan ? ' • ✦ Thông Quan' : ''}
                    </span>
                  </div>
                  <span class="dir-star-tag ${item.avgScore >= 6.5 ? 'good' : item.avgScore < 4.8 ? 'bad' : 'neutral'}">${item.avgScore.toFixed(1)}/10</span>
                </div>`).join('')}
            </div>
          </div>`;
      }

      wrap.innerHTML = `
        <div class="horoscope-screen">
          ${modeSwitchHTML}
          ${subTabsHTML}
          ${couplePickerHTML}
          ${bodyHTML}
        </div>`;

      // Bind Family sub-tabs & pickers
      wrap.querySelectorAll('[data-gd-sub]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.familySubTab = btn.dataset.gdSub;
          renderHoroscopeModule();
        });
      });
      const hSel = document.getElementById('gd-husband-year');
      if (hSel) {
        hSel.addEventListener('change', () => {
          state.familyHusbandYear = parseInt(hSel.value, 10);
          renderHoroscopeModule();
        });
      }
      const wSel = document.getElementById('gd-wife-year');
      if (wSel) {
        wSel.addEventListener('change', () => {
          state.familyWifeYear = parseInt(wSel.value, 10);
          renderHoroscopeModule();
        });
      }
      const cSel = document.getElementById('gd-child-year');
      if (cSel) {
        cSel.addEventListener('change', () => {
          state.familyChildYear = parseInt(cSel.value, 10);
          renderHoroscopeModule();
        });
      }
      const cgSel = document.getElementById('gd-child-gender');
      if (cgSel) {
        cgSel.addEventListener('change', () => {
          state.familyChildGender = cgSel.value;
          renderHoroscopeModule();
        });
      }
      const addChildForm = document.getElementById('gd-add-child-form');
      if (addChildForm) {
        addChildForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const nameInput = document.getElementById('gd-child-name');
          const name = nameInput ? nameInput.value.trim() : '';
          if (!name) return;
          state.familyChildren.push({ name, year: state.familyChildYear, gender: state.familyChildGender });
          saveJSON(STORAGE_FAMILY_CHILDREN, state.familyChildren);
          renderHoroscopeModule();
        });
      }
      wrap.querySelectorAll('[data-pick-child]').forEach(card => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('[data-del-child]')) return;
          const idx = parseInt(card.dataset.pickChild, 10);
          const item = state.familyChildren[idx];
          if (item) {
            state.familyChildYear = item.year;
            state.familyChildGender = item.gender;
            renderHoroscopeModule();
          }
        });
      });
      wrap.querySelectorAll('[data-del-child]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.delChild, 10);
          state.familyChildren.splice(idx, 1);
          saveJSON(STORAGE_FAMILY_CHILDREN, state.familyChildren);
          renderHoroscopeModule();
        });
      });
      wrap.querySelectorAll('[data-inspect-child-year]').forEach(el => {
        el.addEventListener('click', () => {
          state.familyChildYear = parseInt(el.dataset.inspectChildYear, 10);
          state.familySubTab = 'child';
          renderHoroscopeModule();
        });
      });
    } else if (state.horoscopeMode === 'lifetime' && window.TuViTronDoi) {
      // MÀN HÌNH TỬ VI TRỌN ĐỜI (60 HOA GIÁP × NAM/NỮ)
      const lt = window.TuViTronDoi.getLifetimeHoroscope(ltLy, activeGender, now.getFullYear());
      const renderAgeChips = (list) => list.map(item => `
        <div class="td-age-chip neu-raised-sm">
          <strong>${escapeHTML(item.name)} (${item.year})</strong>
          <span>${escapeHTML(item.tag)}</span>
        </div>`).join('');

      wrap.innerHTML = `
        <div class="horoscope-screen">
          ${modeSwitchHTML}

          <!-- Thanh chọn nhanh Năm sinh & Giới tính tra Tử Vi Trọn Đời -->
          <div id="td-picker-form" class="td-picker-bar neu-inset-sm">
            <label class="td-picker-group">
              <span>Năm sinh:</span>
              <select id="td-year-select" class="neu-select" style="min-width:154px;" aria-label="Chọn năm sinh Âm lịch">
                ${renderYearOptions(1920, 2035, ltLy, true)}
              </select>
            </label>
            <label class="td-picker-group">
              <span>Giới tính:</span>
              <select id="td-gender-select" class="neu-select" style="width:116px;" aria-label="Chọn giới tính">
                <option value="male" ${activeGender === 'male' ? 'selected' : ''}>Nam mạng</option>
                <option value="female" ${activeGender === 'female' ? 'selected' : ''}>Nữ mạng</option>
              </select>
            </label>
          </div>

          <!-- Hero Bản Mệnh Trọn Đời + 4 Câu Thơ -->
          <div class="td-hero-card neu-raised">
            <div class="td-hero-top">
              <div class="td-hero-info">
                <span class="horoscope-badge-top" style="margin-bottom:8px;">✦ TỬ VI TRỌN ĐỜI 60 HOA GIÁP</span>
                <h2 class="hs1-age-title">Tuổi ${escapeHTML(lt.userCC.name)} — ${lt.birthYear}</h2>
                <div class="hs1-age-meta">${escapeHTML(lt.genderLabel)} • Mệnh ${escapeHTML(lt.userCC.napAm.name)} (${escapeHTML(lt.napInfo.image)})</div>
                <div class="td-meta-pills">
                  <span class="td-meta-pill accent">Cung ${escapeHTML(lt.cungPhi.quai.name)} (${escapeHTML(lt.cungPhi.quai.group)})</span>
                  <span class="td-meta-pill">Xương ${escapeHTML(lt.xuong)}</span>
                  <span class="td-meta-pill">Tướng tinh ${escapeHTML(lt.tuongTinh)}</span>
                  <span class="td-meta-pill">${escapeHTML(lt.conNha)}</span>
                  ${lt.tvChart ? `<span class="td-meta-pill accent">${escapeHTML(lt.tvChart.cuc)} • Mệnh chủ ${escapeHTML(lt.tvChart.mc)}</span>` : ''}
                </div>
              </div>
              ${V.renderZodiacAvatar(lt.userCC.slug, lt.userCC.animal, 'lg')}
            </div>

            <div class="td-poem-box neu-inset-sm" aria-label="Bốn câu thơ tổng luận trọn đời">
              ${lt.poem.map(line => `<div class="td-poem-line">${escapeHTML(line)}</div>`).join('')}
            </div>
          </div>

          <!-- 1. Tổng Quan Cuộc Đời & Cách Cục Bản Mệnh -->
          <div class="td-section-card neu-raised">
            <h3><span>✦</span> 1. Tổng Quan Cuộc Đời &amp; Cốt Cách</h3>
            <p class="td-lead-text">${escapeHTML(lt.overviewText)}</p>
            ${lt.tvChart && lt.tvChart.cc && lt.tvChart.cc.length ? `
              <div style="margin-top:14px;">
                <div class="tuvi2027-sec-title">Cách Cục Bản Mệnh (Hệ phái Thiên Lương — TuViMCP)</div>
                <div class="tuvi2027-cachcuc-list">
                  ${lt.tvChart.cc.map(cc => {
                    const tone = cc[1].includes('Cát') ? 'good' : cc[1].includes('Hung') ? 'bad' : 'neutral';
                    return `
                      <div class="tuvi2027-cc-item neu-inset-sm">
                        <div class="tuvi2027-cc-head">
                          <strong>${escapeHTML(cc[0])}</strong>
                          <span class="dir-star-tag ${tone}">${escapeHTML(cc[1])}</span>
                        </div>
                        <p>${escapeHTML(cc[2])}</p>
                      </div>`;
                  }).join('')}
                </div>
              </div>` : ''}
          </div>

          <!-- 2 & 3. Tình Duyên theo tháng sinh + Gia Đạo & Nghề Hợp Mệnh -->
          <div class="td-grid-2">
            <div class="td-section-card neu-raised" style="margin-bottom:0;">
              <h3><span>♥</span> 2. Đường Tình Duyên (Theo Tháng Sinh Âm Lịch)</h3>
              <div class="td-love-list">
                <div class="td-love-item neu-inset-sm">
                  <strong style="color:#059669;">Hạnh phúc trọn vẹn — Sinh tháng ${lt.loveGroups.oneHappiness.join(', ')} ÂL</strong>
                  <p>Nhân duyên êm đềm, vợ chồng đồng lòng sớm gây dựng tổ ấm sung túc, ít sóng gió tình cảm.</p>
                </div>
                <div class="td-love-item neu-inset-sm">
                  <strong style="color:var(--accent-strong);">2 lần thay đổi — Sinh tháng ${lt.loveGroups.twoChanges.join(', ')} ÂL</strong>
                  <p>Trải qua một vài thử thách hiểu nhau thời trẻ trước khi gặp đúng người tri kỷ gắn bó bền lâu.</p>
                </div>
                <div class="td-love-item neu-inset-sm">
                  <strong style="color:var(--bad);">3 lần thử thách — Sinh tháng ${lt.loveGroups.threeChanges.join(', ')} ÂL</strong>
                  <p>Đường tình duyên nhiều cung bậc cảm xúc; cần giữ sự điềm tĩnh, thấu hiểu và tránh kết hôn vội vàng.</p>
                </div>
              </div>
            </div>

            <div class="td-section-card neu-raised" style="margin-bottom:0;">
              <h3><span>◆</span> 3. Gia Đạo, Công Danh &amp; Nghề Hợp Mệnh</h3>
              <p class="td-lead-text">${escapeHTML(lt.familyCareerText)}</p>
              <div style="margin-top:12px;">
                <div class="tuvi2027-sec-title" style="margin-bottom:6px;">Lĩnh vực sự nghiệp vượng tài (Hành ${escapeHTML(lt.userCC.napAm.element)})</div>
                <div class="td-career-pills">
                  ${lt.napInfo.careers.map(c => `<span class="td-career-pill neu-raised-sm">${escapeHTML(c)}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- 4. Tuổi Hợp Làm Ăn — Kết Hôn — Tuổi Đại Kỵ -->
          <div class="td-section-card neu-raised">
            <h3><span>☯</span> 4. Tuổi Hợp Làm Ăn, Kết Hôn &amp; Tuổi Đại Kỵ</h3>
            <div class="td-compat-grid">
              <div class="td-compat-col neu-inset-sm">
                <h4 class="good">✦ Tuổi Hợp Làm Ăn</h4>
                ${renderAgeChips(lt.compat.business)}
              </div>
              <div class="td-compat-col neu-inset-sm">
                <h4 class="gold">♥ Tuổi Hợp Kết Hôn</h4>
                ${renderAgeChips(lt.compat.marriage)}
              </div>
              <div class="td-compat-col neu-inset-sm">
                <h4 class="bad">▲ Tuổi Đại Kỵ (Nên Hóa Giải)</h4>
                ${renderAgeChips(lt.compat.avoid)}
              </div>
            </div>
          </div>

          <!-- 5. Diễn Tiến Cuộc Đời Qua 6 Chặng Tuổi & Năm Khó Khăn -->
          <div class="td-section-card neu-raised">
            <h3><span>★</span> 5. Diễn Tiến Cuộc Đời Theo Từng Giai Đoạn Tuổi</h3>
            <div class="td-stages-grid">
              ${lt.stages.map(st => `
                <div class="td-stage-card ${st.isCurrent ? 'is-current neu-raised-sm' : 'neu-inset-sm'}">
                  <div class="td-stage-head">
                    <strong>${escapeHTML(st.label)}</strong>
                    <div style="display:flex;align-items:center;gap:6px;">
                      ${st.isCurrent ? '<span class="td-stage-now">Hiện tại</span>' : ''}
                      <span class="stars-row" style="transform:scale(0.85);transform-origin:right center;">${renderStars(st.stars)}</span>
                    </div>
                  </div>
                  <div class="td-stage-sub">${escapeHTML(st.phase)} • Vượng nhất tuổi ${st.bestAge} (${st.bestYear})</div>
                  <p>${escapeHTML(st.narrative)}</p>
                </div>`).join('')}
            </div>

            <div style="margin-top:16px;">
              <div class="tuvi2027-sec-title" style="margin-bottom:4px;">Những mốc tuổi cần đặc biệt thận trọng trong đời</div>
              <div class="td-diff-ages">
                ${lt.difficultAges.map(d => `<span class="td-diff-pill">Tuổi ${d.age} (${d.year} ${escapeHTML(d.canChi)})</span>`).join('')}
              </div>
            </div>
          </div>

          <!-- 6. Ngày Giờ Xuất Hành, Hướng & Phong Thủy Hộ Mệnh Trọn Đời -->
          <div class="td-section-card neu-raised">
            <h3><span>🧭</span> 6. Xuất Hành Đại Cát &amp; Phong Thủy Hộ Mệnh Trọn Đời</h3>
            <div class="td-fengshui-grid">
              <div class="td-fs-box neu-inset-sm">
                <strong>Ngày giờ xuất hành hợp nhất</strong>
                <p><strong style="color:var(--accent-strong);display:inline;">${escapeHTML(lt.departure.summary)}</strong> — ${escapeHTML(lt.departure.note)}</p>
              </div>
              <div class="td-fs-box neu-inset-sm">
                <strong>4 Hướng Đại Cát (Cung ${escapeHTML(lt.cungPhi.quai.name)})</strong>
                <p>${escapeHTML(lt.goodDirections.join(' • '))}</p>
              </div>
              <div class="td-fs-box neu-inset-sm">
                <strong>Màu sắc tương sinh &amp; màu nên tránh</strong>
                <p>Hợp: ${escapeHTML(lt.luckyStyle.colors)}. Tránh: ${escapeHTML(lt.luckyStyle.avoidColors)}.</p>
              </div>
              <div class="td-fs-box neu-inset-sm">
                <strong>Đá quý / Vật phẩm hộ mệnh</strong>
                <p>${escapeHTML(lt.luckyStyle.gems)}.</p>
              </div>
            </div>
          </div>

          <div style="margin-top:18px;">${galleryHTML}</div>
        </div>`;

      document.getElementById('td-year-select').addEventListener('change', (e) => {
        const yr = parseInt(e.target.value, 10);
        if (!isNaN(yr) && yr >= 1920 && yr <= 2035) {
          state.lifetimeYear = yr === profileLy ? null : yr;
          renderHoroscopeModule();
        }
      });
      document.getElementById('td-gender-select').addEventListener('change', (e) => {
        const gd = e.target.value;
        state.lifetimeGender = gd === p.gender ? null : gd;
        renderHoroscopeModule();
      });
    } else if (state.horoscopeScreen === 1) {
      // MÀN HÌNH 1: THẺ TỔNG QUAN NHANH THEO TUỔI
      wrap.innerHTML = `
        <div class="horoscope-screen">
          ${modeSwitchHTML}

          <div class="hs1-hero neu-raised">
            <div>
              <div class="hs1-year-tag">${h.viewYear} — NĂM ${h.viewCC.name.toUpperCase()}</div>
              <h2 class="hs1-age-title">Tuổi ${h.userCC.name}</h2>
              <div class="hs1-age-meta">${ly} • ${h.tuoiMu} tuổi âm lịch • ${p.gender === 'female' ? 'Nữ mạng' : 'Nam mạng'} • ${h.userCC.napAm.name}</div>
              <p class="hs1-trait">Bản mệnh con giáp ${h.userCC.animal}: ${h.zodiacTrait}.</p>
            </div>
            ${V.renderZodiacAvatar(h.userCC.slug, h.userCC.animal, 'lg')}
          </div>

          <div class="hs1-highlights-card neu-raised">
            <h3 class="hs1-highlights-title">Năm mới, tuổi của bạn có gì nổi bật?</h3>
            <div class="hs1-pillars">
              <div class="hs1-pillar-item neu-inset-sm">
                <div class="amber-icon-box" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                </div>
                <h4>Tình cảm</h4>
                <p>${escapeHTML(h.highlights.love)}</p>
              </div>
              <div class="hs1-pillar-item neu-inset-sm">
                <div class="amber-icon-box" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zm-10-2h4v2h-4V5z"/></svg>
                </div>
                <h4>Công việc</h4>
                <p>${escapeHTML(h.highlights.work)}</p>
              </div>
              <div class="hs1-pillar-item neu-inset-sm">
                <div class="amber-icon-box" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/></svg>
                </div>
                <h4>Nhà cửa và tài sản</h4>
                <p>${escapeHTML(h.highlights.property)}</p>
              </div>
            </div>
          </div>

          <div class="hs1-cta-wrap" style="margin-bottom:22px;gap:10px;flex-wrap:wrap;">
            <button type="button" id="open-hs-screen2" class="neu-btn neu-btn-primary hs1-cta-btn">
              Khám phá vận hạn năm ${h.viewYear} &rsaquo;
            </button>
            <button type="button" id="open-hs-lifetime" class="neu-btn hs1-cta-btn">
              ✦ Xem Tử Vi Trọn Đời
            </button>
          </div>

          ${galleryHTML}
        </div>`;

      document.getElementById('open-hs-screen2').addEventListener('click', () => {
        state.horoscopeScreen = 2;
        renderHoroscopeModule();
      });
      document.getElementById('open-hs-lifetime').addEventListener('click', () => {
        state.horoscopeMode = 'lifetime';
        renderHoroscopeModule();
      });
    } else {
      // MÀN HÌNH 2: KẾT QUẢ TỬ VI VẬN HẠN CHI TIẾT
      const daiVanPct = Math.min(100, Math.max(10, h.daiVan.yearInCycle * 10));
      const tvRoot = window.TuVi2027Data || null;
      const tvKey = `${ly}_${p.gender === 'female' ? 'f' : 'm'}`;
      const tv2027 = (state.horoscopeYear === 2027 && tvRoot && tvRoot.hoaGiap) ? tvRoot.hoaGiap[tvKey] : null;
      const tuvi2027CardHTML = tv2027 ? `
          <div class="tuvi2027-card neu-raised">
            <div class="tuvi2027-head">
              <div>
                <span class="horoscope-badge-top" style="margin-bottom:6px;">✦ TỬ VI ĐẨU SỐ &amp; LƯU NIÊN 2027</span>
                <h3 style="font-size:17px;font-weight:800;">Hệ phái Thiên Lương (TuViMCP) — Tuổi ${escapeHTML(h.userCC.name)} (${ly})</h3>
              </div>
              <span class="tuvi2027-cuc-pill">${escapeHTML(tv2027.cuc)}</span>
            </div>

            <div class="tuvi2027-meta-grid">
              <div class="tuvi2027-metric neu-inset-sm">
                <div class="tuvi2027-m-label">Bản Mệnh &amp; Cục</div>
                <strong>${escapeHTML(tv2027.sk)}</strong>
                <span>Mệnh chủ: ${escapeHTML(tv2027.mc)} • Thân chủ: ${escapeHTML(tv2027.tc)}</span>
              </div>
              <div class="tuvi2027-metric neu-inset-sm">
                <div class="tuvi2027-m-label">Đại Hạn 2027 (từ ${tv2027.dh[2]}t)</div>
                <strong>Cung ${escapeHTML(tv2027.dh[0])} (${escapeHTML(tv2027.dh[1])})</strong>
                <span>Chính tinh: ${escapeHTML(tv2027.dh[3])}</span>
              </div>
              <div class="tuvi2027-metric neu-inset-sm">
                <div class="tuvi2027-m-label">Tiểu Hạn Đinh Mùi</div>
                <strong>Cung ${escapeHTML(tv2027.th[0])} (${escapeHTML(tv2027.th[1])})</strong>
                <span>Chính tinh: ${escapeHTML(tv2027.th[2])}</span>
              </div>
            </div>

            <div class="tuvi2027-section">
              <div class="tuvi2027-sec-title">7 Sao Lưu Niên năm Đinh Mùi 2027</div>
              <div class="tuvi2027-luutinh-grid">
                ${tv2027.lt.map(item => `
                  <div class="tuvi2027-lt-chip neu-raised-sm">
                    <strong>Lưu ${escapeHTML(item[0])}</strong>
                    <span>Cung ${escapeHTML(item[2])} (${escapeHTML(item[1])})</span>
                  </div>`).join('')}
              </div>
            </div>

            ${tv2027.cc && tv2027.cc.length ? `
            <div class="tuvi2027-section">
              <div class="tuvi2027-sec-title">Cách Cục Trung Châu Phái nổi bật</div>
              <div class="tuvi2027-cachcuc-list">
                ${tv2027.cc.map(cc => {
                  const isCat = cc[1].includes('Cát');
                  const isHung = cc[1].includes('Hung');
                  const tone = isCat ? 'good' : isHung ? 'bad' : 'neutral';
                  return `
                    <div class="tuvi2027-cc-item neu-inset-sm">
                      <div class="tuvi2027-cc-head">
                        <strong>${escapeHTML(cc[0])}</strong>
                        <span class="dir-star-tag ${tone}">${escapeHTML(cc[1])}</span>
                      </div>
                      <p>${escapeHTML(cc[2])}</p>
                    </div>`;
                }).join('')}
              </div>
            </div>` : ''}

            <div class="tuvi2027-attribution">
              Nguồn chuẩn hóa: ${escapeHTML(tvRoot.attribution)} • Lá số mẫu 15/06 ÂL giờ Ngọ.
            </div>
          </div>` : '';

      wrap.innerHTML = `
        <div class="horoscope-screen">
          ${modeSwitchHTML}
          <div class="hs2-header">
            <button type="button" id="back-hs-screen1" class="neu-btn">&lsaquo; Tổng quan nhanh</button>
            <div class="hs-year-controls">
              <div class="segmented-pill neu-inset-sm hs2-year-switcher">
                <button type="button" id="hs-year-prev" title="Năm trước">&minus;</button>
                ${yearOptions.map(yr => `
                  <button type="button" class="${yr === state.horoscopeYear ? 'active' : ''}" data-hs-year="${yr}">
                    Năm ${yr} ${E.getYearCanChi(yr).name}
                  </button>`).join('')}
                <button type="button" id="hs-year-next" title="Năm sau">+</button>
              </div>
              <select class="neu-select hs-year-select" data-hs-year-select aria-label="Chọn năm xem hạn">
                ${renderYearOptions(1950, 2090, state.horoscopeYear)}
              </select>
            </div>
          </div>

          <!-- Thẻ Tổng Quan Năm trên nền mây cổ điển mờ -->
          <div class="hs2-overview-card neu-raised">
            <svg class="cloud-watermark" viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" fill="none">
              <path d="M-20 170 C40 130, 95 140, 125 160 C160 120, 225 125, 255 155 C295 115, 365 120, 405 155 C450 125, 520 120, 565 155 C590 135, 620 140, 640 165" stroke="#b45309" stroke-width="2"/>
              <path d="M20 75 C55 48, 105 52, 130 72 C158 46, 205 50, 232 76" stroke="#b45309" stroke-width="1.5"/>
              <path d="M360 65 C395 36, 455 42, 480 65 C512 42, 565 48, 592 74" stroke="#b45309" stroke-width="1.5"/>
            </svg>
            <div class="hs2-overview-inner">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
                <div style="flex:1;min-width:220px;">
                  <div style="font-size:12px;font-weight:700;color:var(--text-muted);letter-spacing:0.06em;text-transform:uppercase;">
                    Tuổi ${h.userCC.name} (${ly} • ${h.tuoiMu} tuổi âm lịch • ${p.gender === 'female' ? 'Nữ' : 'Nam'})
                  </div>
                  <h3 style="font-size:22px;font-weight:800;letter-spacing:-0.02em;margin-top:4px;">
                    Tổng quan năm ${h.viewYear} (${h.viewCC.name}) của bạn
                  </h3>
                  <div class="rating-row">
                    <span class="rating-pill ${h.ratingTone}">${h.ratingLabel}</span>
                    <div class="stars-row" aria-label="Đánh giá ${h.stars} trên 5 sao">
                      ${renderStars(h.stars)}
                      <span style="font-size:13px;font-weight:700;color:var(--text-secondary);margin-left:6px;">${h.score.toFixed(1)}/5.0</span>
                    </div>
                  </div>
                </div>
                ${V.renderZodiacAvatar(h.userCC.slug, h.userCC.animal, 'lg')}
              </div>
              <p style="font-size:13.8px;color:var(--text-secondary);line-height:1.65;margin-top:8px;">${escapeHTML(h.overviewAdvice)}</p>
            </div>
          </div>

          <!-- Thẻ Luận giải chi tiết & So sánh -->
          <div class="hs2-detail-card neu-raised">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
              <h3 style="font-size:17px;font-weight:800;">Luận giải chi tiết &amp; So sánh</h3>
              <span class="compare-badge ${h.compareTrend}">
                ${h.compareTrend === 'up' ? '▲' : h.compareTrend === 'down' ? '▼' : '●'} ${h.compareLabel}
              </span>
            </div>

            <!-- Đại vận 10 năm -->
            <div class="daivan-bar-box neu-inset-sm">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:13px;">
                <strong>Đại vận 10 năm hiện tại: ${h.daiVan.fromAge}–${h.daiVan.toAge} tuổi</strong>
                <span style="color:var(--accent-strong);font-weight:700;">Năm thứ ${h.daiVan.yearInCycle} / 10</span>
              </div>
              <div class="daivan-progress-track">
                <div class="daivan-progress-fill" style="width:${daiVanPct}%;"></div>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;">${h.daiVan.phaseLabel}</div>
            </div>

            <!-- Sao chiếu mệnh & 3 Hạn tuổi -->
            <div class="han-metrics-grid">
              <div class="han-box neu-raised-sm">
                <div class="han-box-label">Sao Cửu Diệu</div>
                <div class="han-box-val ${h.cuuDieu.score > 0 ? 'is-good' : h.cuuDieu.score < -0.5 ? 'is-bad' : ''}">
                  Sao ${h.cuuDieu.name}
                </div>
                <div class="han-box-sub">${h.cuuDieu.nature} • Hành ${h.cuuDieu.element} • Ngày ${h.cuuDieu.day}</div>
              </div>
              <div class="han-box neu-raised-sm">
                <div class="han-box-label">Hạn Tam Tai</div>
                <div class="han-box-val ${h.tamTai.hasLimit ? 'is-bad' : 'is-good'}">${h.tamTai.short}</div>
                <div class="han-box-sub">${h.tamTai.label}</div>
              </div>
              <div class="han-box neu-raised-sm">
                <div class="han-box-label">Hạn Kim Lâu</div>
                <div class="han-box-val ${h.kimLau.hasLimit ? 'is-bad' : 'is-good'}">${h.kimLau.short}</div>
                <div class="han-box-sub">${h.kimLau.advice}</div>
              </div>
              <div class="han-box neu-raised-sm">
                <div class="han-box-label">Hạn Hoang Ốc</div>
                <div class="han-box-val ${h.hoangOc.hasLimit ? 'is-bad' : 'is-good'}">${h.hoangOc.short}</div>
                <div class="han-box-sub">${h.hoangOc.advice}</div>
              </div>
            </div>

            <!-- 4 Khía cạnh luận giải -->
            <div class="hs2-four-pillars">
              <div class="pillar-detail-box neu-inset-sm">
                <h4>Công danh &amp; Tài lộc</h4>
                <p>${escapeHTML(h.details.career)}</p>
              </div>
              <div class="pillar-detail-box neu-inset-sm">
                <h4>Sức khỏe (Hạn ${h.hanNien.name})</h4>
                <p>${escapeHTML(h.details.health)}</p>
              </div>
              <div class="pillar-detail-box neu-inset-sm">
                <h4>Tình cảm &amp; Gia đạo</h4>
                <p>${escapeHTML(h.details.love)}</p>
              </div>
              <div class="pillar-detail-box neu-inset-sm">
                <h4>Đi lại &amp; Giao tế (${h.thaiTue.status})</h4>
                <p>${escapeHTML(h.details.travel)}</p>
              </div>
            </div>
          </div>

          ${tuvi2027CardHTML}

          <!-- Tháng Âm lịch đáng chú ý -->
          <div class="months-grid">
            <div class="month-col-card neu-raised">
              <h4 style="font-size:15px;font-weight:800;color:var(--good);margin-bottom:4px;">✦ Tháng Âm lịch Vượng Cát</h4>
              <p style="font-size:12px;color:var(--text-muted);">Thuận lợi khởi sự, đầu tư, ký kết quan trọng</p>
              ${h.goodMonths.map(m => `
                <div class="month-item neu-inset-sm">
                  <div class="month-item-head">
                    <strong style="font-size:13.5px;">${m.monthLabel}</strong>
                    <span class="dir-star-tag good">${m.tags}</span>
                  </div>
                  <p style="font-size:12px;color:var(--text-secondary);">${m.advice}</p>
                </div>`).join('')}
            </div>

            <div class="month-col-card neu-raised">
              <h4 style="font-size:15px;font-weight:800;color:var(--bad);margin-bottom:4px;">▲ Tháng Âm lịch Cần Lưu Ý</h4>
              <p style="font-size:12px;color:var(--text-muted);">Nên thận trọng chi tiêu, giữ hòa khí &amp; sức khỏe</p>
              ${h.cautionMonths.map(m => `
                <div class="month-item neu-inset-sm">
                  <div class="month-item-head">
                    <strong style="font-size:13.5px;">${m.monthLabel}</strong>
                    <span class="dir-star-tag bad">${m.tags}</span>
                  </div>
                  <p style="font-size:12px;color:var(--text-secondary);">${m.advice}</p>
                </div>`).join('')}
            </div>
          </div>

          <div style="margin-top:20px;">${galleryHTML}</div>
        </div>`;

      document.getElementById('back-hs-screen1').addEventListener('click', () => {
        state.horoscopeScreen = 1;
        renderHoroscopeModule();
      });
      document.getElementById('hs-year-prev').addEventListener('click', () => {
        state.horoscopeYear = Math.max(1950, state.horoscopeYear - 1);
        renderHoroscopeModule();
      });
      document.getElementById('hs-year-next').addEventListener('click', () => {
        state.horoscopeYear = Math.min(2090, state.horoscopeYear + 1);
        renderHoroscopeModule();
      });
    }

    // Bind mode switch (Vận Hạn Theo Năm / Tử Vi Trọn Đời)
    wrap.querySelectorAll('[data-hs-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.horoscopeMode = btn.dataset.hsMode;
        renderHoroscopeModule();
      });
    });

    // Bind year pill buttons, year dropdown & 12-zodiac gallery buttons on all modes
    wrap.querySelectorAll('[data-hs-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.horoscopeYear = parseInt(btn.dataset.hsYear, 10);
        renderHoroscopeModule();
      });
    });

    wrap.querySelectorAll('[data-hs-year-select]').forEach(sel => {
      sel.addEventListener('change', () => {
        const picked = parseInt(sel.value, 10);
        if (!isNaN(picked) && picked >= 1950 && picked <= 2090) {
          state.horoscopeYear = picked;
          renderHoroscopeModule();
        }
      });
    });

    wrap.querySelectorAll('[data-pick-zodiac-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = parseInt(btn.dataset.pickZodiacYear, 10);
        if (state.horoscopeMode === 'lifetime') {
          state.lifetimeYear = picked === profileLy ? null : picked;
        } else {
          state.previewZodiacYear = picked === profileLy ? null : picked;
        }
        renderHoroscopeModule();
      });
    });

    const resetBtn = document.getElementById('reset-profile-zodiac');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (state.horoscopeMode === 'lifetime') {
          state.lifetimeYear = null;
          state.lifetimeGender = null;
        } else {
          state.previewZodiacYear = null;
        }
        renderHoroscopeModule();
      });
    }
  }

  // ==========================================================================
  // MODULE 3: PHONG THỦY BÁT TRẠCH & LA BÀN TƯƠNG TÁC
  // ==========================================================================
  function renderBatTrachModule() {
    const p = getActiveProfile();
    const ly = getProfileLunarYear(p);
    const cp = E.getCungPhi(ly, p.gender);
    const advice = E.getArchitecturalAdvice(cp, state.houseDegree);
    const wrap = document.getElementById('battrach-container');

    wrap.innerHTML = `
      <!-- Top Quái Mệnh Identity Bar -->
      <div class="bt-identity-bar neu-raised">
        <div class="bt-stat neu-inset-sm">
          <div class="bt-stat-label">Cung Phi Bát Trạch</div>
          <div class="bt-stat-val" style="color:var(--accent-strong);">${cp.quai.symbol} Cung ${cp.quai.name} (${cp.quai.element})</div>
        </div>
        <div class="bt-stat neu-inset-sm">
          <div class="bt-stat-label">Nhóm Trạch Mệnh</div>
          <div class="bt-stat-val">${cp.quai.group}</div>
        </div>
        <div class="bt-stat neu-inset-sm">
          <div class="bt-stat-label">Nạp Âm Bản Mệnh</div>
          <div class="bt-stat-val">${cp.napAm.name}</div>
        </div>
        <div class="bt-stat neu-inset-sm">
          <div class="bt-stat-label">Màu sắc &amp; Số hợp</div>
          <div class="bt-stat-val" style="font-size:13px;line-height:1.35;">${cp.quai.colors.slice(0, 2).join(', ')} • Số ${cp.quai.luckyNums.join(', ')}</div>
        </div>
      </div>

      <!-- Interactive Compass + 8 Directions Table -->
      <div class="bt-main-split">
        <div class="compass-panel neu-raised">
          <div style="text-align:center;margin-bottom:8px;">
            <div style="font-size:14.5px;font-weight:800;">La Bàn Bát Trạch Tương Tác</div>
            <div style="font-size:11.5px;color:var(--text-muted);">Kéo xoay mặt la bàn hoặc chỉnh độ số hướng nhà (0°–360°)</div>
          </div>
          <div id="compass-mount" style="width:100%;display:flex;justify-content:center;">
            ${V.renderBatTrachCompassSVG(cp, state.houseDegree)}
          </div>
          <div class="compass-controls">
            <div class="compass-slider-row">
              <button type="button" id="deg-minus" class="neu-btn icon-btn" title="Giảm 5°">&minus;</button>
              <input id="compass-degree-slider" type="range" min="0" max="359" value="${Math.round(state.houseDegree)}" class="compass-slider" aria-label="Độ số hướng nhà" />
              <button type="button" id="deg-plus" class="neu-btn icon-btn" title="Tăng 5°">+</button>
            </div>
            <div style="text-align:center;font-size:12.5px;font-weight:700;color:var(--text-secondary);margin-bottom:10px;">
              Hướng nhà đang chọn: <span style="color:var(--accent-strong);">${advice.dirInfo.name} (${advice.dirInfo.degree}° • Sơn ${advice.dirInfo.son})</span>
            </div>
            <div class="dir-quick-grid">
              ${E.DIRECTIONS_8.map(d => `
                <button type="button" class="neu-btn dir-quick-btn ${advice.dirInfo.key === d.key ? 'is-pressed' : ''}" data-set-deg="${d.angle}">
                  ${d.name}
                </button>`).join('')}
            </div>
          </div>
        </div>

        <div class="directions-board neu-raised">
          <div class="dir-group-title" style="color:var(--good);">✦ 4 Hướng Tốt (Cát Phương)</div>
          <div class="dir-list-4">
            ${cp.goodDirections.map(d => `
              <div class="dir-card neu-inset-sm ${advice.dirInfo.key === d.key ? 'is-selected' : ''}" data-set-deg="${d.angle}">
                <div class="dir-card-head">
                  <strong>${d.name} (${d.angle}°)</strong>
                  <span class="dir-star-tag good">${d.duNien}</span>
                </div>
                <p>${d.meaning}</p>
              </div>`).join('')}
          </div>

          <div class="dir-group-title" style="color:var(--bad);">▲ 4 Hướng Xấu (Hung Phương)</div>
          <div class="dir-list-4" style="margin-bottom:0;">
            ${cp.badDirections.map(d => `
              <div class="dir-card neu-inset-sm ${advice.dirInfo.key === d.key ? 'is-selected' : ''}" data-set-deg="${d.angle}">
                <div class="dir-card-head">
                  <strong>${d.name} (${d.angle}°)</strong>
                  <span class="dir-star-tag bad">${d.duNien}</span>
                </div>
                <p>${d.meaning}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <!-- Tư vấn Bố trí Công năng Kiến trúc & Xây dựng -->
      <div class="arch-card neu-raised">
        <h3 style="font-size:17px;font-weight:800;margin-bottom:14px;">
          Tư vấn Bố trí Công năng Kiến trúc &amp; Xây dựng ("Tọa hung hướng cát")
        </h3>
        <div class="arch-verdict-banner ${advice.isGoodHouse ? 'good' : 'bad'}">
          <strong style="display:block;font-size:14.5px;margin-bottom:4px;">${advice.verdictTitle}</strong>
          <p style="font-size:13px;color:var(--text-secondary);">${advice.verdictSummary}</p>
        </div>

        <div class="arch-spaces-grid">
          ${advice.spaces.map(sp => `
            <div class="arch-space-box neu-inset-sm">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                <h4 style="font-size:14px;font-weight:800;">${sp.title}</h4>
              </div>
              <span class="arch-space-rule">${sp.rule}</span>
              <p style="font-size:12.6px;color:var(--text-secondary);line-height:1.58;">${sp.recommendation}</p>
            </div>`).join('')}
        </div>

        <div class="arch-remedy-box neu-raised-sm">
          <h4 style="font-size:13.5px;font-weight:800;color:var(--accent-strong);margin-bottom:5px;">
            ${advice.isGoodHouse ? '✦ Kích hoạt Vượng Khí & Hoàn thiện Nội thất' : '✦ Giải pháp Hóa giải & Ngũ Hành Thông Quan'}
          </h4>
          <p style="font-size:12.8px;color:var(--text-secondary);line-height:1.6;">${advice.remedy}</p>
        </div>
      </div>`;

    // Wire compass degree slider, +/- buttons, quick direction cards, and SVG drag rotation
    const slider = document.getElementById('compass-degree-slider');
    slider.addEventListener('input', () => {
      state.houseDegree = parseInt(slider.value, 10);
      renderBatTrachModule();
    });
    document.getElementById('deg-minus').addEventListener('click', () => {
      state.houseDegree = (state.houseDegree - 5 + 360) % 360;
      renderBatTrachModule();
    });
    document.getElementById('deg-plus').addEventListener('click', () => {
      state.houseDegree = (state.houseDegree + 5) % 360;
      renderBatTrachModule();
    });
    wrap.querySelectorAll('[data-set-deg]').forEach(el => {
      el.addEventListener('click', () => {
        state.houseDegree = parseInt(el.dataset.setDeg, 10);
        renderBatTrachModule();
      });
    });

    // Direct pointer drag-to-rotate on SVG compass (with clean listener lifecycle)
    if (window.__compassCleanup) {
      window.__compassCleanup();
      window.__compassCleanup = null;
    }
    const svg = document.getElementById('bat-trach-compass-svg');
    if (svg) {
      let dragging = false;
      let draggedMoved = false;
      let startPointerAngle = 0;
      let startHouseDeg = 0;

      const getPointerAngle = (e) => {
        const rect = svg.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pt = e.touches ? e.touches[0] : e;
        return (Math.atan2(pt.clientY - cy, pt.clientX - cx) * 180) / Math.PI;
      };

      const onDown = (e) => {
        dragging = true;
        draggedMoved = false;
        startPointerAngle = getPointerAngle(e);
        startHouseDeg = state.houseDegree;
      };
      const onMove = (e) => {
        if (!dragging) return;
        e.preventDefault();
        const cur = getPointerAngle(e);
        const delta = cur - startPointerAngle;
        if (Math.abs(delta) > 2) draggedMoved = true;
        state.houseDegree = ((startHouseDeg - delta) % 360 + 360) % 360;
        const dial = document.getElementById('compass-dial');
        if (dial) dial.setAttribute('transform', `rotate(${-state.houseDegree} 180 180)`);
        if (slider) slider.value = Math.round(state.houseDegree);
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        if (draggedMoved) {
          state.houseDegree = Math.round(state.houseDegree) % 360;
          renderBatTrachModule();
        }
      };

      svg.addEventListener('mousedown', onDown);
      svg.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('mousemove', onMove);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchend', onUp);

      window.__compassCleanup = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchend', onUp);
      };

      // Click individual sector to snap to it
      svg.querySelectorAll('.compass-sector').forEach(sec => {
        sec.addEventListener('click', () => {
          if (draggedMoved) return;
          state.houseDegree = parseInt(sec.dataset.angle, 10);
          renderBatTrachModule();
        });
      });
    }
  }

  // ==========================================================================
  // MODULE 4: VĂN KHẤN CỔ TRUYỀN VIỆT NAM (3 SCREENS)
  // ==========================================================================
  function getVanKhanContext() {
    const p = getActiveProfile();
    const ly = getProfileLunarYear(p);
    const { day, month, year } = state.selectedDate;
    const lunar = E.convertSolar2Lunar(day, month, year);
    const yearCC = E.getYearCanChi(lunar.year);
    const userCC = E.getYearCanChi(ly);
    const tuoiMu = lunar.year - ly + 1;
    const hs = E.getHoroscope(ly, p.gender, lunar.year);
    const starName = hs.cuuDieu.name;
    const starGuide = (VK && VK.STAR_RITUAL_GUIDE[starName]) || {};
    return {
      ngayAm: String(lunar.day),
      thangAm: String(lunar.month) + (lunar.leap ? ' nhuận' : ''),
      namCanChi: `${yearCC.name} (${lunar.year})`,
      tinChu: p.name,
      tuoiTinChu: `tuổi ${userCC.name}, sinh năm ${ly}, ${tuoiMu} tuổi âm lịch`,
      diaChi: state.vkAddress.trim(),
      saoChieuMenh: starName,
      tenSaoHanViet: starGuide.hanViet || `Sao ${starName}`,
      ngayCungSao: starGuide.ngay || 'ngày vía sao Âm lịch',
      huongCungSao: starGuide.huong || 'chính Đông',
      soDenSao: starGuide.den || '7 ngọn đèn',
      baiViSao: starGuide.baiVi || `Bài vị sao ${starName}`
    };
  }

  function renderVanKhanModule() {
    const wrap = document.getElementById('vankhan-container');
    if (!wrap || !VK) return;

    const q = state.vkQuery.trim().toLowerCase();

    // SCREEN 3: TRÌNH ĐỌC VĂN KHẤN CHI TIẾT
    if (state.vkPrayerId) {
      const prayer = VK.PRAYERS.find(pr => pr.id === state.vkPrayerId);
      if (!prayer) {
        state.vkPrayerId = null;
        return renderVanKhanModule();
      }
      const cat = VK.CATEGORIES.find(c => c.id === prayer.cat);
      const ctx = getVanKhanContext();
      const formattedBody = VK.formatPrayerText(prayer.body, ctx, state.vkAutoFill);
      const formattedOffering = VK.formatPrayerText(prayer.offering, ctx, true);
      const isFav = state.vkFavs.includes(prayer.id);

      wrap.innerHTML = `
        <div class="horoscope-screen">
          <div class="vk-topbar">
            <button type="button" id="vk-back-to-list" class="neu-btn">&lsaquo; ${cat ? escapeHTML(cat.title) : 'Danh sách'}</button>
            <div class="vk-reader-tools">
              <button type="button" id="vk-font-dec" class="neu-btn" style="padding:7px 12px;" title="Giảm cỡ chữ">A&minus;</button>
              <button type="button" id="vk-font-inc" class="neu-btn" style="padding:7px 12px;" title="Tăng cỡ chữ">A+</button>
              <button type="button" id="vk-toggle-fav" class="neu-btn ${isFav ? 'is-pressed' : ''}" style="padding:7px 13px;">
                ${isFav ? '★ Đã lưu' : '☆ Lưu'}
              </button>
              <button type="button" id="vk-copy-btn" class="neu-btn neu-btn-primary" style="padding:7px 14px;">Sao chép</button>
            </div>
          </div>

          <div class="vk-reader-card neu-raised">
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
              <div class="vk-thumb">${VK.renderPrayerThumbnail(prayer.scene)}</div>
              <div style="min-width:0;">
                <span class="lunar-badge" style="margin-bottom:5px;display:inline-block;">${cat ? escapeHTML(cat.title) : 'Văn khấn'}</span>
                <h2 style="font-size:19px;font-weight:800;line-height:1.25;">${escapeHTML(prayer.title)}</h2>
              </div>
            </div>

            <!-- Thanh Tự Động Điền Thông Tin Nghi Thức -->
            <div class="vk-autofill-bar neu-inset-sm">
              <div class="form-field" style="margin:0;">
                <label for="vk-addr-input">Địa chỉ ngụ tại / Công trình (tự điền vào mọi bài khấn)</label>
                <input id="vk-addr-input" type="text" class="neu-input" value="${escapeHTML(state.vkAddress)}" placeholder="VD: Số 18 Đường Hoa Lan, Phường..., TP..." />
              </div>
              <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--accent-strong);cursor:pointer;white-space:nowrap;">
                <input id="vk-autofill-toggle" type="checkbox" ${state.vkAutoFill ? 'checked' : ''} style="accent-color:var(--gold);width:16px;height:16px;" />
                Tự điền ngày &amp; tuổi
              </label>
            </div>

            ${prayer.isStarPrayer ? `
              <div class="neu-raised-sm" style="padding:12px 16px;margin-bottom:14px;font-size:12.8px;color:var(--text-secondary);">
                <strong style="color:var(--accent-strong);">✦ Tự động đối chiếu Cửu Diệu:</strong>
                Tín chủ <strong>${escapeHTML(ctx.tinChu)}</strong> năm ${escapeHTML(ctx.namCanChi)} gặp <strong>Sao ${escapeHTML(ctx.saoChieuMenh)}</strong> (${escapeHTML(ctx.tenSaoHanViet)}).
              </div>` : ''}

            <!-- Gợi ý Sắm lễ & Thời điểm cúng -->
            <div class="vk-offering-box">
              <strong style="display:block;font-size:12.5px;color:#9a6108;margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em;">✦ Gợi ý sắm lễ &amp; nghi thức</strong>
              <p style="font-size:13px;color:var(--text-secondary);line-height:1.55;">${escapeHTML(formattedOffering)}</p>
            </div>

            <!-- Nội dung Bài Văn Khấn -->
            <div class="vk-reader-body neu-inset-sm" id="vk-prayer-text" style="font-size:${state.vkFontSize}px;">${escapeHTML(formattedBody)}</div>
          </div>
        </div>`;

      document.getElementById('vk-back-to-list').addEventListener('click', () => {
        state.vkPrayerId = null;
        renderVanKhanModule();
      });
      document.getElementById('vk-font-dec').addEventListener('click', () => {
        state.vkFontSize = Math.max(13, state.vkFontSize - 1);
        saveJSON(STORAGE_VK_FONT, state.vkFontSize);
        const bodyEl = document.getElementById('vk-prayer-text');
        if (bodyEl) bodyEl.style.fontSize = `${state.vkFontSize}px`;
      });
      document.getElementById('vk-font-inc').addEventListener('click', () => {
        state.vkFontSize = Math.min(22, state.vkFontSize + 1);
        saveJSON(STORAGE_VK_FONT, state.vkFontSize);
        const bodyEl = document.getElementById('vk-prayer-text');
        if (bodyEl) bodyEl.style.fontSize = `${state.vkFontSize}px`;
      });
      document.getElementById('vk-toggle-fav').addEventListener('click', () => {
        if (state.vkFavs.includes(prayer.id)) {
          state.vkFavs = state.vkFavs.filter(id => id !== prayer.id);
        } else {
          state.vkFavs.push(prayer.id);
        }
        saveJSON(STORAGE_VK_FAVS, state.vkFavs);
        renderVanKhanModule();
      });
      document.getElementById('vk-autofill-toggle').addEventListener('change', (e) => {
        state.vkAutoFill = e.target.checked;
        renderVanKhanModule();
      });
      document.getElementById('vk-addr-input').addEventListener('input', (e) => {
        state.vkAddress = e.target.value;
        saveJSON(STORAGE_VK_ADDR, state.vkAddress);
        const updatedCtx = getVanKhanContext();
        const bodyEl = document.getElementById('vk-prayer-text');
        if (bodyEl) bodyEl.textContent = VK.formatPrayerText(prayer.body, updatedCtx, state.vkAutoFill);
      });
      document.getElementById('vk-copy-btn').addEventListener('click', () => {
        const textToCopy = `${prayer.title}\n\n${VK.formatPrayerText(prayer.body, getVanKhanContext(), state.vkAutoFill)}`;
        const btn = document.getElementById('vk-copy-btn');
        const markCopied = () => {
          btn.textContent = '✓ Đã sao chép';
          setTimeout(() => { btn.textContent = 'Sao chép'; }, 1800);
        };
        if (window.AndroidBridge && typeof window.AndroidBridge.copyText === 'function') {
          window.AndroidBridge.copyText(textToCopy);
          markCopied();
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(markCopied).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = textToCopy;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch {}
            document.body.removeChild(ta);
            markCopied();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = textToCopy;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch {}
          document.body.removeChild(ta);
          markCopied();
        }
      });
      return;
    }

    // Helper to render Level 2 Horizontal Prayer Cards
    const renderPrayerCards = (list) => {
      if (!list.length) {
        return `<div class="neu-inset-sm" style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">Không tìm thấy bài văn khấn phù hợp.</div>`;
      }
      return `<div class="vk-prayer-list">${list.map(pr => {
        const isFav = state.vkFavs.includes(pr.id);
        return `
          <button type="button" class="vk-prayer-card" data-vk-prayer="${pr.id}">
            <div class="vk-thumb">${VK.renderPrayerThumbnail(pr.scene)}</div>
            <div class="vk-prayer-meta">
              <strong>${isFav ? '<span style="color:var(--gold);margin-right:4px;">★</span>' : ''}${escapeHTML(pr.title)}</strong>
              <p>${escapeHTML(pr.excerpt)}</p>
            </div>
          </button>`;
      }).join('')}</div>`;
    };

    // SCREEN 2: DANH SÁCH BÀI KHẤN TRONG 1 DANH MỤC (HOẶC KẾT QUẢ TÌM KIẾM / ĐÃ LƯU)
    if (state.vkCategory || q || state.vkOnlyFav) {
      const cat = state.vkCategory ? VK.CATEGORIES.find(c => c.id === state.vkCategory) : null;
      let list = VK.PRAYERS;
      if (cat) list = list.filter(pr => pr.cat === cat.id);
      if (state.vkOnlyFav) list = list.filter(pr => state.vkFavs.includes(pr.id));
      if (q) {
        list = list.filter(pr =>
          pr.title.toLowerCase().includes(q) ||
          pr.excerpt.toLowerCase().includes(q) ||
          pr.body.toLowerCase().includes(q)
        );
      }

      const headingTitle = cat
        ? cat.title
        : state.vkOnlyFav
          ? `Văn khấn đã lưu (${list.length})`
          : `Kết quả tìm kiếm (${list.length})`;

      wrap.innerHTML = `
        <div class="horoscope-screen">
          <div class="vk-topbar">
            <button type="button" id="vk-back-to-cats" class="neu-btn">&lsaquo; 8 Danh mục</button>
            <strong style="font-size:16px;font-weight:800;flex:1;text-align:center;min-width:150px;">${escapeHTML(headingTitle)}</strong>
            <div class="vk-search-box" style="max-width:250px;">
              <svg class="vk-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="vk-search-input" type="search" class="neu-input vk-search-input" value="${escapeHTML(state.vkQuery)}" placeholder="Tìm bài khấn..." />
            </div>
          </div>
          ${renderPrayerCards(list)}
        </div>`;

      document.getElementById('vk-back-to-cats').addEventListener('click', () => {
        state.vkCategory = null;
        state.vkQuery = '';
        state.vkOnlyFav = false;
        renderVanKhanModule();
      });
    } else {
      // SCREEN 1: 8 DANH MỤC VĂN KHẤN CHUẨN MỰC (ĐÚNG ẢNH MẪU 1)
      wrap.innerHTML = `
        <div class="horoscope-screen">
          <div class="vk-topbar">
            <div class="vk-search-box">
              <svg class="vk-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="vk-search-input" type="search" class="neu-input vk-search-input" value="${escapeHTML(state.vkQuery)}" placeholder="Tìm nhanh văn khấn (VD: động thổ, nhập trạch, giao thừa, thần tài...)" />
            </div>
            <button type="button" id="vk-open-favs" class="neu-btn" style="padding:10px 16px;">
              ★ Đã lưu (${state.vkFavs.length})
            </button>
          </div>

          <div class="vk-cat-list">
            ${VK.CATEGORIES.map(c => {
              const cnt = VK.PRAYERS.filter(pr => pr.cat === c.id).length;
              return `
                <button type="button" class="vk-cat-row" data-vk-cat="${c.id}">
                  <div class="vk-cat-left">
                    <span class="vk-cat-icon">${VK.renderCategoryIcon(c.icon)}</span>
                    <div class="vk-cat-info">
                      <strong>${escapeHTML(c.title)}</strong>
                      <span>${escapeHTML(c.subtitle)}</span>
                    </div>
                  </div>
                  <span class="vk-cat-right">${cnt} &rsaquo;</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;

      document.getElementById('vk-open-favs').addEventListener('click', () => {
        state.vkOnlyFav = true;
        renderVanKhanModule();
      });

      wrap.querySelectorAll('[data-vk-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.vkCategory = btn.dataset.vkCat;
          renderVanKhanModule();
        });
      });
    }

    // Bind search input & prayer card clicks (Screens 1 & 2)
    const searchEl = document.getElementById('vk-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        state.vkQuery = e.target.value;
        renderVanKhanModule();
        const nextInput = document.getElementById('vk-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    wrap.querySelectorAll('[data-vk-prayer]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.vkPrayerId = btn.dataset.vkPrayer;
        renderVanKhanModule();
        document.getElementById('app-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ==========================================================================
  // MASTER RENDER & EVENT DELEGATION
  // ==========================================================================
  function renderAll() {
    applySeasonalTheme();
    renderTopProfilePill();
    renderCalendarModule();
    if (state.activeTab === 'horoscope') renderHoroscopeModule();
    if (state.activeTab === 'battrach') renderBatTrachModule();
    if (state.activeTab === 'vankhan') renderVanKhanModule();
  }

  function switchMainTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('.main-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `panel-${tabId}`);
    });
    if (tabId === 'horoscope') renderHoroscopeModule();
    if (tabId === 'battrach') renderBatTrachModule();
    if (tabId === 'vankhan') renderVanKhanModule();
    if (particleCtrl) setTimeout(() => particleCtrl.resize(), 60);
  }

  function init() {
    const canvas = document.getElementById('seasonal-particles');
    if (canvas) {
      particleCtrl = V.createParticleController(canvas);
    }

    // Main Tabs
    document.querySelectorAll('.main-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchMainTab(btn.dataset.tab));
    });

    // Top profile pill jumps smoothly to profile selector
    document.getElementById('top-profile-btn').addEventListener('click', () => {
      switchMainTab('calendar');
      state.utilityTab = 'profiles';
      renderUtilityDock();
      document.getElementById('utility-dock').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    // Calendar Week/Month switch
    document.querySelectorAll('#view-mode-switch button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.viewMode = btn.dataset.mode;
        renderCalendarModule();
      });
    });

    // Spring Region switch (North Đào / South Mai)
    document.querySelectorAll('#spring-region-wrap button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.springRegion = btn.dataset.region;
        applySeasonalTheme();
      });
    });

    // Lịch Tờ Bloc day-by-day tear, 3D peel corner, sound toggle, swipe & midnight self-tear
    const prevDayBtn = document.getElementById('lt-prev-day');
    if (prevDayBtn) {
      prevDayBtn.addEventListener('click', () => stepDay(-1));
    }
    const nextDayBtn = document.getElementById('lt-next-day');
    if (nextDayBtn) {
      nextDayBtn.addEventListener('click', () => stepDay(1));
    }
    const peelCornerBtn = document.getElementById('lt-peel-corner');
    if (peelCornerBtn) {
      peelCornerBtn.addEventListener('click', () => stepDay(1));
    }
    const soundBtn = document.getElementById('lt-sound-btn');
    if (soundBtn) {
      const syncSoundBtn = () => {
        soundBtn.textContent = tearSoundEnabled ? '🔊' : '🔇';
        soundBtn.classList.toggle('is-muted', !tearSoundEnabled);
      };
      syncSoundBtn();
      soundBtn.addEventListener('click', () => {
        tearSoundEnabled = !tearSoundEnabled;
        saveJSON(STORAGE_TEAR_SOUND, tearSoundEnabled);
        syncSoundBtn();
        if (tearSoundEnabled) playPaperTearSound();
      });
    }
    const sheetEl = document.getElementById('lich-to-sheet');
    if (sheetEl) {
      let touchStartX = 0;
      let touchStartY = 0;
      sheetEl.addEventListener('touchstart', (ev) => {
        if (!ev.touches || ev.touches.length !== 1) return;
        touchStartX = ev.touches[0].clientX;
        touchStartY = ev.touches[0].clientY;
      }, { passive: true });
      sheetEl.addEventListener('touchend', (ev) => {
        if (!ev.changedTouches || !ev.changedTouches.length) return;
        const dx = ev.changedTouches[0].clientX - touchStartX;
        const dy = ev.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
          stepDay(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }
    // Tự bóc tờ sang ngày mới khi đồng hồ hệ thống qua 00:00
    let lastRealDayKey = dateKey(now.getDate(), now.getMonth() + 1, now.getFullYear());
    setInterval(() => {
      const cur = new Date();
      const curKey = dateKey(cur.getDate(), cur.getMonth() + 1, cur.getFullYear());
      if (curKey !== lastRealDayKey) {
        const wasOnOldToday = dateKey(state.selectedDate.day, state.selectedDate.month, state.selectedDate.year) === lastRealDayKey;
        lastRealDayKey = curKey;
        if (wasOnOldToday) {
          spawnTearGhost('next');
          state.selectedDate = { day: cur.getDate(), month: cur.getMonth() + 1, year: cur.getFullYear() };
          state.viewMonth = state.selectedDate.month;
          state.viewYear = state.selectedDate.year;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
        }
      }
    }, 60000);

    const shuffleBtn = document.getElementById('lt-shuffle-folklore');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        state.folkloreOffset++;
        renderCalendarModule();
      });
    }

    // Populate & wire Month / Year quick dropdown pickers (1901–2099 with Can Chi)
    const calMonthSel = document.getElementById('cal-month-select');
    const calYearSel = document.getElementById('cal-year-select');
    if (calMonthSel) {
      let mOpts = '';
      for (let m = 1; m <= 12; m++) {
        mOpts += `<option value="${m}">Tháng ${m}</option>`;
      }
      calMonthSel.innerHTML = mOpts;
      calMonthSel.addEventListener('change', () => {
        const pickedM = parseInt(calMonthSel.value, 10);
        if (!isNaN(pickedM) && pickedM >= 1 && pickedM <= 12) {
          state.viewMonth = pickedM;
          const maxD = new Date(state.viewYear, state.viewMonth, 0).getDate();
          state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: state.viewMonth, year: state.viewYear };
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          triggerSheetFlip();
        }
      });
    }
    if (calYearSel) {
      let yOpts = '';
      for (let y = 1901; y <= 2099; y++) {
        yOpts += `<option value="${y}">Năm ${y}</option>`;
      }
      calYearSel.innerHTML = yOpts;
      calYearSel.addEventListener('change', () => {
        const pickedY = parseInt(calYearSel.value, 10);
        if (!isNaN(pickedY) && pickedY >= 1901 && pickedY <= 2099) {
          state.viewYear = pickedY;
          const maxD = new Date(state.viewYear, state.viewMonth, 0).getDate();
          state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: state.viewMonth, year: state.viewYear };
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          triggerSheetFlip();
        }
      });
    }

    // Month / Week Navigation
    document.getElementById('cal-prev-btn').addEventListener('click', () => {
      if (state.viewMode === 'week') {
        const d = new Date(state.selectedDate.year, state.selectedDate.month - 1, state.selectedDate.day - 7);
        state.selectedDate = { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
        state.viewMonth = state.selectedDate.month;
        state.viewYear = state.selectedDate.year;
      } else {
        state.viewMonth--;
        if (state.viewMonth < 1) { state.viewMonth = 12; state.viewYear--; }
        const maxD = new Date(state.viewYear, state.viewMonth, 0).getDate();
        state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: state.viewMonth, year: state.viewYear };
      }
      state.folkloreOffset = 0;
      applySeasonalTheme();
      renderCalendarModule();
      triggerSheetFlip();
    });

    document.getElementById('cal-next-btn').addEventListener('click', () => {
      if (state.viewMode === 'week') {
        const d = new Date(state.selectedDate.year, state.selectedDate.month - 1, state.selectedDate.day + 7);
        state.selectedDate = { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
        state.viewMonth = state.selectedDate.month;
        state.viewYear = state.selectedDate.year;
      } else {
        state.viewMonth++;
        if (state.viewMonth > 12) { state.viewMonth = 1; state.viewYear++; }
        const maxD = new Date(state.viewYear, state.viewMonth, 0).getDate();
        state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: state.viewMonth, year: state.viewYear };
      }
      state.folkloreOffset = 0;
      applySeasonalTheme();
      renderCalendarModule();
      triggerSheetFlip();
    });

    document.getElementById('cal-today-btn').addEventListener('click', () => {
      const t = new Date();
      state.selectedDate = { day: t.getDate(), month: t.getMonth() + 1, year: t.getFullYear() };
      state.viewMonth = state.selectedDate.month;
      state.viewYear = state.selectedDate.year;
      state.folkloreOffset = 0;
      applySeasonalTheme();
      renderCalendarModule();
      triggerSheetFlip();
    });

    // Calendar cell selection (event delegation)
    document.getElementById('cal-days-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (!cell) return;
      state.selectedDate = {
        day: parseInt(cell.dataset.day, 10),
        month: parseInt(cell.dataset.month, 10),
        year: parseInt(cell.dataset.year, 10)
      };
      state.viewMonth = state.selectedDate.month;
      state.viewYear = state.selectedDate.year;
      state.folkloreOffset = 0;
      applySeasonalTheme();
      renderCalendarModule();
      triggerSheetFlip();
    });

    // Bottom Utility Dock Tabs
    document.querySelectorAll('#utility-tab-switch button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.utilityTab = btn.dataset.utab;
        renderUtilityDock();
      });
    });

    // ========================================================================
    // FULL-SCREEN TEAR-OFF CALENDAR MODE BINDINGS (v1.7.0)
    // ========================================================================
    const fsOpenBtn = document.getElementById('cal-fullscreen-btn');
    if (fsOpenBtn) {
      fsOpenBtn.addEventListener('click', openFullscreenCalendar);
    }

    const fsMonthSel = document.getElementById('lfs-month-select');
    const fsYearSel = document.getElementById('lfs-year-select');
    if (fsMonthSel && !fsMonthSel.options.length) {
      fsMonthSel.innerHTML = Array.from({ length: 12 }, (_, i) =>
        `<option value="${i + 1}">Th.${i + 1}</option>`
      ).join('');
      fsMonthSel.addEventListener('change', () => {
        const m = parseInt(fsMonthSel.value, 10);
        if (m >= 1 && m <= 12) {
          const maxD = new Date(state.selectedDate.year, m, 0).getDate();
          state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: m, year: state.selectedDate.year };
          state.viewMonth = m;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          renderFullscreenSheet();
          showFsHud(true);
        }
      });
    }
    if (fsYearSel && !fsYearSel.options.length) {
      const yOpts = [];
      for (let y = 1901; y <= 2099; y++) {
        yOpts.push(`<option value="${y}">${y}</option>`);
      }
      fsYearSel.innerHTML = yOpts.join('');
      fsYearSel.addEventListener('change', () => {
        const y = parseInt(fsYearSel.value, 10);
        if (y >= 1901 && y <= 2099) {
          const maxD = new Date(y, state.selectedDate.month, 0).getDate();
          state.selectedDate = { day: Math.min(state.selectedDate.day, maxD), month: state.selectedDate.month, year: y };
          state.viewYear = y;
          state.folkloreOffset = 0;
          applySeasonalTheme();
          renderCalendarModule();
          renderFullscreenSheet();
          showFsHud(true);
        }
      });
    }

    const fsPrevBtn = document.getElementById('lfs-prev-btn');
    const fsNextBtn = document.getElementById('lfs-next-btn');
    const fsTodayBtn = document.getElementById('lfs-today-btn');
    const fsSoundBtn = document.getElementById('lfs-sound-btn');
    const fsWakeBtn = document.getElementById('lfs-wake-btn');
    const fsAutoBtn = document.getElementById('lfs-autostart-btn');
    const fsCloseBtn = document.getElementById('lfs-close-btn');
    const fsPeelBtn = document.getElementById('lfs-peel-corner');
    const fsPoster = document.getElementById('lfs-poster');
    const fsOverlay = document.getElementById('lich-fullscreen-overlay');
    const fsWeekStrip = document.getElementById('lfs-week-strip');

    if (fsPrevBtn) fsPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); stepDay(-1); showFsHud(true); });
    if (fsNextBtn) fsNextBtn.addEventListener('click', (e) => { e.stopPropagation(); stepDay(1); showFsHud(true); });
    if (fsPeelBtn) fsPeelBtn.addEventListener('click', (e) => { e.stopPropagation(); stepDay(1); });
    if (fsTodayBtn) {
      fsTodayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = new Date();
        state.selectedDate = { day: t.getDate(), month: t.getMonth() + 1, year: t.getFullYear() };
        state.viewMonth = state.selectedDate.month;
        state.viewYear = state.selectedDate.year;
        state.folkloreOffset = 0;
        applySeasonalTheme();
        renderCalendarModule();
        renderFullscreenSheet();
        showFsHud(true);
      });
    }
    if (fsSoundBtn) {
      fsSoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        tearSoundEnabled = !tearSoundEnabled;
        saveJSON(STORAGE_TEAR_SOUND, tearSoundEnabled);
        const mainSoundBtn = document.getElementById('lt-sound-btn');
        if (mainSoundBtn) {
          mainSoundBtn.textContent = tearSoundEnabled ? '🔊' : '🔇';
          mainSoundBtn.classList.toggle('is-muted', !tearSoundEnabled);
        }
        renderFullscreenSheet();
        showFsHud(true);
      });
    }
    if (fsWakeBtn) {
      fsWakeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fsKeepScreenOn = !fsKeepScreenOn;
        notifyAndroidFullscreen(isFullscreenCalendar, fsKeepScreenOn);
        syncWebWakeLock(fsKeepScreenOn);
        renderFullscreenSheet();
        showFsHud(true);
      });
    }
    if (fsAutoBtn) {
      fsAutoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fsAutoStart = !fsAutoStart;
        saveJSON(STORAGE_FS_AUTOSTART, fsAutoStart);
        renderFullscreenSheet();
        showFsHud(true);
      });
    }
    const fsWallpaperBtn = document.getElementById('lfs-wallpaper-btn');
    const hasAndroidWp = !!(window.AndroidBridge && typeof window.AndroidBridge.openLiveWallpaperPicker === 'function');
    if (fsWallpaperBtn) {
      fsWallpaperBtn.hidden = !hasAndroidWp;
      if (hasAndroidWp) {
        fsWallpaperBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          try {
            window.AndroidBridge.openLiveWallpaperPicker();
          } catch (_) {
            /* noop */
          }
          showFsHud(true);
        });
      }
    }
    if (fsCloseBtn) fsCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); closeFullscreenCalendar(); });

    // Clicking a date in the 7-day mini strip inside Full-Screen Footer
    if (fsWeekStrip) {
      fsWeekStrip.addEventListener('click', (e) => {
        const cell = e.target.closest('.lfs-ws-cell');
        if (!cell) return;
        e.stopPropagation();
        const d = parseInt(cell.dataset.day, 10);
        const m = parseInt(cell.dataset.month, 10);
        const y = parseInt(cell.dataset.year, 10);
        if (d && m && y) {
          const curJd = E.jdFromDate(state.selectedDate.day, state.selectedDate.month, state.selectedDate.year);
          const nextJd = E.jdFromDate(d, m, y);
          if (nextJd !== curJd) {
            spawnFsTearGhost(nextJd > curJd ? 'next' : 'prev');
            playPaperTearSound();
            state.selectedDate = { day: d, month: m, year: y };
            state.viewMonth = m;
            state.viewYear = y;
            state.folkloreOffset = 0;
            applySeasonalTheme();
            renderCalendarModule();
            renderFullscreenSheet();
          }
        }
      });
    }

    // Tap center poster to toggle HUD; swipe left/right to tear day
    if (fsPoster) {
      let fsTouchX = 0;
      let fsTouchY = 0;
      let fsSwiped = false;
      fsPoster.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        fsTouchX = e.touches[0].clientX;
        fsTouchY = e.touches[0].clientY;
        fsSwiped = false;
      }, { passive: true });
      fsPoster.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - fsTouchX;
        const dy = e.changedTouches[0].clientY - fsTouchY;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          fsSwiped = true;
          stepDay(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
      fsPoster.addEventListener('click', (e) => {
        if (fsSwiped) { fsSwiped = false; return; }
        if (e.target.closest('#lfs-hud') || e.target.closest('#lfs-peel-corner') || e.target.closest('.lfs-ws-cell')) return;
        toggleFsHud();
      });
    }

    // Click dark backdrop outside poster on desktop to show HUD or exit
    if (fsOverlay) {
      fsOverlay.addEventListener('click', (e) => {
        if (e.target === fsOverlay) closeFullscreenCalendar();
      });
    }

    // Keyboard shortcuts while Full-Screen Calendar is open
    document.addEventListener('keydown', (e) => {
      if (!isFullscreenCalendar) return;
      if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeFullscreenCalendar();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepDay(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDay(-1);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        if (fsTodayBtn) fsTodayBtn.click();
      }
    });

    // Re-acquire Wake Lock if tab returns to foreground while keep-screen-on is active
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && isFullscreenCalendar && fsKeepScreenOn) {
        syncWebWakeLock(true);
      }
    });

    // Expose clean controller hooks for tv.js (4K TV Remote D-Pad, 1Hz Clock & Auto-Flip)
    window.__LVN_TV_HOOKS = {
      isFullscreenOpen: () => isFullscreenCalendar,
      openFullscreen: () => openFullscreenCalendar(),
      closeFullscreen: () => closeFullscreenCalendar(),
      stepDay: (delta) => stepDay(delta),
      jumpToday: () => { if (fsTodayBtn) fsTodayBtn.click(); },
      showFsHud: (autoHide) => showFsHud(autoHide),
      hideFsHud: () => {
        const hudEl = document.getElementById('lfs-hud');
        if (hudEl) hudEl.classList.add('is-hidden');
      },
      isFsHudVisible: () => {
        const hudEl = document.getElementById('lfs-hud');
        return !!(hudEl && !hudEl.classList.contains('is-hidden'));
      },
      switchTab: (tabName) => {
        const btn = document.querySelector(`.main-tab-btn[data-tab="${tabName}"]`);
        if (btn) btn.click();
      },
      refreshLiveHour: () => {
        const tvHour = document.getElementById('lfs-tv-hour-cc');
        if (!tvHour) return;
        const p = getActiveProfile();
        const { day, month, year } = state.selectedDate;
        const ly = getProfileLunarYear(p);
        const ev = E.evaluateDayForProfile(day, month, year, ly);
        const ins = E.getDailyPersonalInsights(day, month, year, ly, p.gender, new Date());
        if (ins && ins.currentHourCC) {
          tvHour.textContent = `Giờ ${ins.currentHourCC.name} • ${ev.isHoangDao ? 'Ngày Hoàng Đạo' : 'Ngày ' + ev.tietKhi}`;
        }
      }
    };

    renderAll();

    // Auto-open Full-Screen Mode if user pinned 📌 auto-start
    if (fsAutoStart) {
      openFullscreenCalendar();
    }

    // Live Can-Chi hour & clock tick (every 30s)
    setInterval(() => {
      const el = document.getElementById('lt-live-hour');
      if (!el) return;
      const p = getActiveProfile();
      const { day, month, year } = state.selectedDate;
      const ins = E.getDailyPersonalInsights(day, month, year, getProfileLunarYear(p), p.gender, new Date());
      el.innerHTML = `Giờ <strong>${escapeHTML(ins.currentHourCC.name)}</strong> • ${ins.currentHourCC.timeStr}`;
    }, 30000);
  }

  // Native Android Back gesture/button handler
  window.__handleAndroidBack = () => {
    if (isFullscreenCalendar) {
      closeFullscreenCalendar();
      return true;
    }
    if (state.activeTab === 'vankhan') {
      if (state.vkPrayerId) {
        state.vkPrayerId = null;
        renderVanKhanModule();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (state.vkCategory || state.vkQuery || state.vkOnlyFav) {
        state.vkCategory = null;
        state.vkQuery = '';
        state.vkOnlyFav = false;
        renderVanKhanModule();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
    }
    if (state.activeTab === 'horoscope' && (state.horoscopeMode === 'lifetime' || state.horoscopeMode === 'family')) {
      state.horoscopeMode = 'yearly';
      renderHoroscopeModule();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (state.activeTab === 'horoscope' && state.horoscopeScreen === 2) {
      state.horoscopeScreen = 1;
      renderHoroscopeModule();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (state.activeTab !== 'calendar') {
      switchMainTab('calendar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    return false;
  };

  document.addEventListener('DOMContentLoaded', init);
})();
