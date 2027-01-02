/**
 * ============================================================================
 * VISUAL ARTWORK MODULE:
 * 1. Seasonal Corner Fine-Line SVG Art (Spring Đào/Mai, Summer, Autumn, Winter)
 * 2. Smooth 60fps Seasonal Particle Canvas (5-petal 3D blossoms & snowflakes)
 * 3. 12 Zodiac Luxury Medallion SVG Fallbacks (when /zodiac/[slug].png absent)
 * 4. Interactive SVG La Bàn Bát Trạch Renderer
 * ============================================================================
 */

const VisualArt = (() => {
  // 1. Seasonal Fine-Line Corner SVG Artworks (subtle, elegant, high-contrast safe)
  function getSeasonalCornerSVG(seasonId, springRegion = 'north') {
    if (seasonId === 'spring') {
      const isNorth = springRegion === 'north';
      const blossomFill = isNorth ? '#e88b9c' : '#eab308';
      const blossomLight = isNorth ? '#f9c6d0' : '#fde047';
      const stamen = isNorth ? '#9f1239' : '#b45309';
      const branch = isNorth ? '#6b4c47' : '#6c523b';
      const petal = (cx, cy, s = 1, rot = 0) => `
        <g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s})">
          <ellipse cx="0" cy="-7" rx="4.2" ry="6.2" fill="${blossomLight}" stroke="${blossomFill}" stroke-width="0.6" opacity="0.9"/>
          <ellipse cx="6.6" cy="-2.1" rx="4.2" ry="6.2" transform="rotate(72 6.6 -2.1)" fill="${blossomLight}" stroke="${blossomFill}" stroke-width="0.6" opacity="0.88"/>
          <ellipse cx="4.1" cy="5.7" rx="4.2" ry="6.2" transform="rotate(144 4.1 5.7)" fill="${blossomLight}" stroke="${blossomFill}" stroke-width="0.6" opacity="0.85"/>
          <ellipse cx="-4.1" cy="5.7" rx="4.2" ry="6.2" transform="rotate(216 -4.1 5.7)" fill="${blossomLight}" stroke="${blossomFill}" stroke-width="0.6" opacity="0.88"/>
          <ellipse cx="-6.6" cy="-2.1" rx="4.2" ry="6.2" transform="rotate(288 -6.6 -2.1)" fill="${blossomLight}" stroke="${blossomFill}" stroke-width="0.6" opacity="0.9"/>
          <circle cx="0" cy="0" r="2.1" fill="${stamen}" opacity="0.75"/>
        </g>`;
      return `
        <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" class="season-svg">
          <path d="M365 -6 C322 24, 286 42, 232 58 C186 72, 146 66, 108 92 C86 106, 68 118, 46 122" stroke="${branch}" stroke-width="2.1" stroke-linecap="round" opacity="0.45"/>
          <path d="M276 43 C258 72, 240 94, 206 116 C188 128, 174 142, 158 148" stroke="${branch}" stroke-width="1.3" stroke-linecap="round" opacity="0.38"/>
          <path d="M198 66 C182 46, 166 36, 144 26" stroke="${branch}" stroke-width="1.15" stroke-linecap="round" opacity="0.35"/>
          <path d="M312 22 C304 52, 294 74, 274 96" stroke="${branch}" stroke-width="1.1" stroke-linecap="round" opacity="0.34"/>
          ${petal(298, 34, 1.05, 14)}
          ${petal(234, 58, 0.92, 42)}
          ${petal(176, 44, 0.72, 8)}
          ${petal(252, 84, 0.82, 28)}
          ${petal(196, 120, 0.76, 60)}
          ${petal(126, 84, 0.86, 18)}
          ${petal(74, 114, 0.62, 50)}
          <circle cx="150" cy="28" r="3" fill="${blossomFill}" opacity="0.7"/>
          <circle cx="274" cy="96" r="2.8" fill="${blossomFill}" opacity="0.68"/>
          <circle cx="52" cy="121" r="2.5" fill="${blossomFill}" opacity="0.6"/>
        </svg>`;
    }

    if (seasonId === 'summer') {
      return `
        <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" class="season-svg">
          <defs>
            <radialGradient id="sunGlow" cx="88%" cy="10%" r="65%">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.22"/>
              <stop offset="55%" stop-color="#14b8a6" stop-opacity="0.06"/>
              <stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="360" height="210" fill="url(#sunGlow)"/>
          <g stroke="#0d9488" stroke-linecap="round" opacity="0.28">
            <path d="M358 10 C306 24, 258 58, 212 114" stroke-width="1.6"/>
            <path d="M312 28 C288 18, 260 20, 232 34 C258 42, 286 44, 312 28 Z" fill="#14b8a6" fill-opacity="0.08" stroke-width="1"/>
            <path d="M286 46 C258 44, 230 54, 206 74 C236 74, 264 66, 286 46 Z" fill="#14b8a6" fill-opacity="0.08" stroke-width="1"/>
            <path d="M256 72 C230 78, 204 94, 184 118 C212 112, 238 96, 256 72 Z" fill="#14b8a6" fill-opacity="0.07" stroke-width="1"/>
            <path d="M336 22 C338 56, 326 88, 304 116 C302 84, 314 52, 336 22 Z" fill="#0f766e" fill-opacity="0.07" stroke-width="1"/>
            <path d="M302 48 C308 80, 298 112, 276 140 C274 108, 284 76, 302 48 Z" fill="#0f766e" fill-opacity="0.06" stroke-width="1"/>
          </g>
          <g stroke="#d97706" stroke-width="0.9" opacity="0.22">
            <line x1="330" y1="0" x2="262" y2="72"/>
            <line x1="352" y1="22" x2="294" y2="96"/>
            <line x1="306" y1="0" x2="226" y2="54"/>
          </g>
        </svg>`;
    }

    if (seasonId === 'autumn') {
      return `
        <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" class="season-svg">
          <g stroke="#b45309" stroke-linecap="round" opacity="0.34">
            <path d="M210 38 C228 24, 256 26, 268 38 C284 30, 310 34, 322 48 C336 46, 352 54, 356 66" stroke-width="1.2"/>
            <path d="M250 76 C268 66, 292 68, 306 78 C322 72, 344 78, 356 90" stroke-width="1"/>
            <path d="M358 14 C318 44, 274 62, 226 98" stroke-width="1.4" stroke="#92400e"/>
            <path d="M294 52 C276 46, 264 58, 272 74 C286 70, 296 62, 294 52 Z" fill="#d97706" fill-opacity="0.16" stroke-width="1"/>
            <path d="M252 80 C234 74, 220 88, 230 104 C244 100, 254 90, 252 80 Z" fill="#b45309" fill-opacity="0.14" stroke-width="1"/>
            <path d="M324 38 C312 24, 294 28, 296 46 C310 48, 322 44, 324 38 Z" fill="#f59e0b" fill-opacity="0.16" stroke-width="1"/>
            <path d="M188 122 C176 118, 168 128, 174 138 C184 136, 190 128, 188 122 Z" fill="#d97706" fill-opacity="0.15" stroke-width="0.9"/>
          </g>
        </svg>`;
    }

    // Winter / Noel
    return `
      <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" class="season-svg">
        <g stroke="#476682" stroke-linecap="round" opacity="0.34">
          <path d="M362 8 C312 28, 266 44, 206 66" stroke-width="1.7"/>
          <path d="M332 20 L318 4 M332 20 L344 38 M308 30 L292 14 M308 30 L320 50 M282 40 L264 24 M282 40 L294 60 M256 50 L240 34 M256 50 L268 70 M230 58 L216 44 M230 58 L242 78" stroke-width="1.05"/>
          <path d="M294 36 C278 66, 260 92, 236 114" stroke-width="1.15"/>
          <path d="M278 64 L260 58 M278 64 L290 78 M262 86 L246 80 M262 86 L274 100" stroke-width="0.95"/>
        </g>
        <g fill="#6488aa" opacity="0.42">
          <path d="M174 28 L176 34 L182 36 L176 38 L174 44 L172 38 L166 36 L172 34 Z"/>
          <path d="M214 96 L215.5 100 L219.5 101.5 L215.5 103 L214 107 L212.5 103 L208.5 101.5 L212.5 100 Z"/>
          <path d="M314 94 L315.5 98 L319.5 99.5 L315.5 101 L314 105 L312.5 101 L308.5 99.5 L312.5 98 Z"/>
          <circle cx="144" cy="56" r="1.6"/>
          <circle cx="192" cy="82" r="1.3"/>
        </g>
      </svg>`;
  }

  // 2. Smooth 60fps Seasonal Particle System (Canvas)
  function createParticleController(canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;
    let mode = 'none'; // 'spring-north' | 'spring-south' | 'winter' | 'autumn' | 'none'
    let width = 0;
    let height = 0;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnParticle(randomY = false) {
      const isSnow = mode === 'winter';
      const isAutumn = mode === 'autumn';
      return {
        x: Math.random() * (width || 800),
        y: randomY ? Math.random() * (height || 600) : -20 - Math.random() * 40,
        size: isSnow ? 2.4 + Math.random() * 4.2 : isAutumn ? 5 + Math.random() * 4 : 5.5 + Math.random() * 4.5,
        vy: isSnow ? 0.45 + Math.random() * 0.75 : 0.4 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.012 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.02 + Math.random() * 0.025,
        opacity: isSnow ? 0.45 + Math.random() * 0.42 : 0.42 + Math.random() * 0.36
      };
    }

    function drawFivePetalBlossom(p, isNorth) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      // 3D tumble effect via vertical squash
      const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt));
      ctx.scale(1, scaleY);
      ctx.globalAlpha = p.opacity;

      const r = p.size;
      const fill = isNorth ? '#f497ab' : '#facc15';
      const stroke = isNorth ? '#e16a84' : '#d97706';
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.62, r * 0.36, r * 0.54, 0, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 0.45;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = isNorth ? '#be123c' : '#b45309';
      ctx.fill();
      ctx.restore();
    }

    function drawSnowflake(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.opacity;
      const r = p.size;
      if (r < 3.5) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(148, 184, 218, 0.7)';
        ctx.shadowBlur = 4;
        ctx.fill();
      } else {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.05;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(120, 160, 200, 0.65)';
        ctx.shadowBlur = 3;
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -r);
          ctx.moveTo(0, -r * 0.55);
          ctx.lineTo(-r * 0.28, -r * 0.78);
          ctx.moveTo(0, -r * 0.55);
          ctx.lineTo(r * 0.28, -r * 0.78);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawAutumnLeaf(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.tilt)));
      ctx.globalAlpha = p.opacity * 0.65;
      const r = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.85, 0, 0, r);
      ctx.quadraticCurveTo(-r * 0.85, 0, 0, -r);
      ctx.fillStyle = '#d97706';
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      if (mode === 'none') return;
      for (const p of particles) {
        p.phase += p.phaseSpeed;
        p.rot += p.rotSpeed;
        p.tilt += p.tiltSpeed;
        p.x += p.vx + Math.sin(p.phase) * 0.55;
        p.y += p.vy;

        if (p.y > height + 20) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -15;
        if (p.x < -20) p.x = width + 15;

        if (mode === 'spring-north') drawFivePetalBlossom(p, true);
        else if (mode === 'spring-south') drawFivePetalBlossom(p, false);
        else if (mode === 'winter') drawSnowflake(p);
        else if (mode === 'autumn') drawAutumnLeaf(p);
      }
      rafId = requestAnimationFrame(tick);
    }

    function setMode(newMode) {
      if (newMode === mode) return;
      mode = newMode;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      resize();
      if (mode === 'none') {
        ctx.clearRect(0, 0, width, height);
        particles = [];
        return;
      }
      const isTv = document.documentElement.getAttribute('data-tv') === 'true';
      const count = isTv
        ? (mode === 'winter' ? 20 : mode === 'autumn' ? 8 : 14)
        : (mode === 'winter' ? 28 : mode === 'autumn' ? 10 : 18);
      particles = Array.from({ length: count }, () => spawnParticle(true));
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    return { setMode, resize };
  }

  // 3. 12 Zodiac Luxury Golden Emblem SVGs (seamless fallback if /zodiac/[slug].png is unavailable)
  const ZODIAC_GLYPHS = {
    ty: { hanzi: '鼠', sub: 'TÝ', path: 'M24 58 C24 44, 34 36, 48 36 C60 36, 68 42, 70 50 C76 50, 80 54, 78 58 C74 62, 66 60, 62 60 L30 60 C26 60, 24 59, 24 58 Z M34 38 C28 30, 34 22, 42 28 M46 36 C44 26, 54 24, 56 35 M24 54 C14 54, 12 42, 18 36' },
    suu: { hanzi: '牛', sub: 'SỬU', path: 'M26 58 L28 42 C30 34, 40 32, 52 32 C64 32, 72 38, 74 48 L74 58 M34 34 C24 26, 22 18, 30 20 M66 34 C76 26, 78 18, 70 20 M42 46 L58 46 M38 58 L38 66 M64 58 L64 66' },
    dan: { hanzi: '虎', sub: 'DẦN', path: 'M28 56 C28 38, 36 28, 50 28 C64 28, 72 38, 72 56 C64 64, 36 64, 28 56 Z M32 32 L26 22 L38 26 M68 32 L74 22 L62 26 M42 36 L58 36 M45 42 L55 42 M40 50 L46 50 M54 50 L60 50' },
    mao: { hanzi: '卯', sub: 'MÃO', path: 'M30 58 C30 42, 38 34, 50 34 C62 34, 70 42, 70 58 C62 64, 38 64, 30 58 Z M36 36 L30 18 L44 30 M64 36 L70 18 L56 30 M24 50 L36 52 M64 52 L76 50 M46 50 L50 54 L54 50' },
    thin: { hanzi: '龍', sub: 'THÌN', path: 'M22 60 C26 42, 42 36, 52 44 C62 52, 74 44, 76 30 C72 22, 62 24, 58 30 M32 42 C28 32, 36 24, 44 28 M68 24 L76 18 M20 60 C32 66, 58 66, 76 56' },
    ti: { hanzi: '蛇', sub: 'TỴ', path: 'M26 62 C26 50, 44 50, 52 42 C60 34, 46 24, 36 30 C32 34, 36 40, 44 38 M52 42 C64 42, 74 50, 72 60 C68 68, 42 66, 30 62 M34 28 L28 24' },
    ngo: { hanzi: '馬', sub: 'NGỌ', path: 'M26 62 L32 44 C36 32, 48 24, 62 22 L72 34 L64 40 L58 38 L54 50 L68 62 M44 26 C40 20, 44 16, 48 22 M36 40 C28 42, 22 48, 22 56' },
    mui: { hanzi: '羊', sub: 'MÙI', path: 'M30 58 C30 42, 38 34, 50 34 C62 34, 70 42, 70 58 C62 64, 38 64, 30 58 Z M34 36 C20 30, 22 18, 34 22 C40 24, 38 30, 34 30 M66 36 C80 30, 78 18, 66 22 C60 24, 62 30, 66 30 M46 62 L50 70 L54 62' },
    than: { hanzi: '猴', sub: 'THÂN', path: 'M32 56 C32 38, 40 28, 50 28 C60 28, 68 38, 68 56 C62 64, 38 64, 32 56 Z M30 42 C22 40, 22 52, 30 50 M70 42 C78 40, 78 52, 70 50 M42 42 C46 38, 54 38, 58 42 M42 54 C46 58, 54 58, 58 54 M66 58 C78 60, 82 48, 76 38' },
    dau: { hanzi: '雞', sub: 'DẬU', path: 'M30 62 C30 46, 40 36, 54 36 C64 36, 72 44, 72 56 C64 64, 38 64, 30 62 Z M44 36 C42 26, 48 22, 52 28 C56 22, 62 26, 58 34 M72 44 L80 46 L72 50 M30 52 C20 46, 18 34, 28 32' },
    tuat: { hanzi: '狗', sub: 'TUẤT', path: 'M28 58 C28 42, 36 32, 50 32 C64 32, 72 42, 72 58 C64 64, 36 64, 28 58 Z M32 36 C24 40, 22 50, 28 54 M68 36 C76 40, 78 50, 72 54 M44 48 L56 48 L50 54 Z M50 54 L50 60' },
    hoi: { hanzi: '豬', sub: 'HỢI', path: 'M26 54 C26 38, 36 30, 50 30 C64 30, 74 38, 74 54 C74 64, 26 64, 26 54 Z M32 32 L24 22 L38 28 M68 32 L76 22 L62 28 M42 48 C42 43, 58 43, 58 48 C58 54, 42 54, 42 48 Z' }
  };

  function getZodiacImageSrc(slug) {
    if (typeof window !== 'undefined' && window.ZODIAC_DATA_URIS && window.ZODIAC_DATA_URIS[slug]) {
      return window.ZODIAC_DATA_URIS[slug];
    }
    return `./zodiac/${slug}.png`;
  }

  function renderZodiacAvatar(slug, animalName, size = 'lg') {
    const g = ZODIAC_GLYPHS[slug] || ZODIAC_GLYPHS.than;
    const src = getZodiacImageSrc(slug);
    const isDataUri = src.startsWith('data:');
    const fallbackErr = isDataUri
      ? `this.style.display='none'; this.nextElementSibling.style.display='flex';`
      : `if(!this.dataset.triedAbs){this.dataset.triedAbs='1';this.src='/zodiac/${slug}.png';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}`;
    return `
      <div class="zodiac-medallion size-${size}" title="Con giáp ${animalName} (${g.sub})">
        <img
          src="${src}"
          alt="Tượng sứ ngọc tuổi ${animalName}"
          class="zodiac-img"
          loading="lazy"
          style="${isDataUri ? 'opacity:1;' : ''}"
          onload="this.style.opacity='1'; if(this.nextElementSibling) this.nextElementSibling.style.display='none';"
          onerror="${fallbackErr}"
        />
        <div class="zodiac-svg-fallback" style="${isDataUri ? 'display:none;' : ''}">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="goldRing-${slug}-${size}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f6d365"/>
                <stop offset="50%" stop-color="#d4952a"/>
                <stop offset="100%" stop-color="#9e6415"/>
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="45" stroke="url(#goldRing-${slug}-${size})" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.6"/>
            <path d="${g.path}" stroke="url(#goldRing-${slug}-${size})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="50" y="84" text-anchor="middle" fill="#a16207" font-size="11" font-weight="700" letter-spacing="2">${g.sub}</text>
          </svg>
        </div>
      </div>`;
  }

  // 4. Interactive SVG La Bàn Bát Trạch Renderer
  function renderBatTrachCompassSVG(cungPhi, houseDegree) {
    const cx = 180;
    const cy = 180;
    const rOuter = 162;
    const rMid = 122;
    const rInner = 64;

    const toRad = deg => ((deg - 90) * Math.PI) / 180;
    const polar = (r, deg) => [cx + r * Math.cos(toRad(deg)), cy + r * Math.sin(toRad(deg))];

    // Build 8 sectors
    let sectorsSVG = '';
    cungPhi.directions.forEach((d) => {
      const startDeg = d.angle - 22.5;
      const endDeg = d.angle + 22.5;
      const [x1, y1] = polar(rOuter - 12, startDeg);
      const [x2, y2] = polar(rOuter - 12, endDeg);
      const [x3, y3] = polar(rInner, endDeg);
      const [x4, y4] = polar(rInner, startDeg);

      const fill = d.good
        ? (d.duNien === 'Sinh Khí' ? 'rgba(16, 185, 129, 0.24)' : 'rgba(16, 185, 129, 0.13)')
        : (d.duNien === 'Tuyệt Mệnh' ? 'rgba(224, 90, 90, 0.22)' : 'rgba(224, 90, 90, 0.11)');
      const textColor = d.good ? '#047857' : '#b91c1c';

      const [txDir, tyDir] = polar(128, d.angle);
      const [txStar, tyStar] = polar(105, d.angle);
      const [txTri, tyTri] = polar(80, d.angle);

      sectorsSVG += `
        <g class="compass-sector" data-angle="${d.angle}" style="cursor:pointer;">
          <path d="M ${x1} ${y1} A ${rOuter - 12} ${rOuter - 12} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 0 0 ${x4} ${y4} Z"
                fill="${fill}" stroke="rgba(148,163,184,0.35)" stroke-width="0.9"/>
          <text x="${txDir}" y="${tyDir}" text-anchor="middle" dominant-baseline="middle"
                transform="rotate(${d.angle} ${txDir} ${tyDir})"
                fill="#1e293b" font-size="11.5" font-weight="700">${d.name}</text>
          <text x="${txStar}" y="${tyStar}" text-anchor="middle" dominant-baseline="middle"
                transform="rotate(${d.angle} ${txStar} ${tyStar})"
                fill="${textColor}" font-size="9.5" font-weight="700">${d.duNien}</text>
          <text x="${txTri}" y="${tyTri}" text-anchor="middle" dominant-baseline="middle"
                transform="rotate(${d.angle} ${txTri} ${tyTri})"
                fill="#64748b" font-size="13">${d.symbol}</text>
        </g>`;
    });

    // Degree tick ring (every 5°)
    let ticksSVG = '';
    for (let deg = 0; deg < 360; deg += 5) {
      const isMajor = deg % 45 === 0;
      const isMed = deg % 15 === 0;
      const r1 = rOuter;
      const r2 = isMajor ? rOuter - 11 : isMed ? rOuter - 7 : rOuter - 4;
      const [x1, y1] = polar(r1, deg);
      const [x2, y2] = polar(r2, deg);
      ticksSVG += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
        stroke="${isMajor ? '#b45309' : 'rgba(100,116,139,0.45)'}" stroke-width="${isMajor ? 1.5 : 0.8}"/>`;
    }

    return `
      <svg viewBox="0 0 360 360" class="compass-svg" id="bat-trach-compass-svg" role="img" aria-label="La bàn Phong Thủy Bát Trạch tương tác">
        <defs>
          <radialGradient id="compassCenter" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#e7ecf2"/>
          </radialGradient>
        </defs>
        <!-- Fixed Outer Bezel -->
        <circle cx="${cx}" cy="${cy}" r="172" fill="none" stroke="rgba(180,130,50,0.3)" stroke-width="1.5"/>
        <!-- Fixed Top Alignment Indicator (Hướng Nhà) -->
        <polygon points="${cx},4 ${cx - 7},17 ${cx + 7},17" fill="#c2413b"/>
        <!-- Rotating Dial -->
        <g id="compass-dial" transform="rotate(${-houseDegree} ${cx} ${cy})">
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="rgba(255,255,255,0.45)" stroke="rgba(180,130,50,0.45)" stroke-width="1.5"/>
          ${ticksSVG}
          ${sectorsSVG}
          <circle cx="${cx}" cy="${cy}" r="${rMid}" fill="none" stroke="rgba(180,130,50,0.22)" stroke-width="0.9" stroke-dasharray="2 3"/>
        </g>
        <!-- Center Medallion (User Quái Mệnh) -->
        <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="url(#compassCenter)" stroke="rgba(180,130,50,0.5)" stroke-width="1.8"/>
        <text x="${cx}" y="${cy - 18}" text-anchor="middle" fill="#b45309" font-size="18">${cungPhi.quai.symbol}</text>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="800">Cung ${cungPhi.quai.name}</text>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="#64748b" font-size="10.5" font-weight="600">${cungPhi.quai.group}</text>
        <text x="${cx}" y="${cy + 36}" text-anchor="middle" fill="#c2413b" font-size="12" font-weight="800">${Math.round(houseDegree)}°</text>
      </svg>`;
  }

  // ==========================================================================
  // 5. DAILY FENG SHUI VISUAL WIDGETS (MOON PHASE, GEMSTONE, ARC GAUGE, ICONS)
  // ==========================================================================
  function renderMoonPhaseSVG(lunarDay) {
    const d = Math.max(1, Math.min(30, parseInt(lunarDay, 10) || 15));
    const r = 7.5;
    const cx = 10;
    const cy = 10;
    let litPath = '';
    if (d === 1 || d >= 30) {
      litPath = '';
    } else if (d >= 14 && d <= 16) {
      litPath = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e6b655"/>`;
    } else if (d < 15) {
      // Waxing: right side illuminated
      const phase = (d - 1) / 14; // 0..1
      const rx = Math.abs(Math.cos(phase * Math.PI)) * r;
      const sweepInner = phase < 0.5 ? 0 : 1;
      litPath = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z" fill="#e6b655"/>`;
    } else {
      // Waning: left side illuminated
      const phase = (d - 15) / 15; // 0..1
      const rx = Math.abs(Math.cos(phase * Math.PI)) * r;
      const sweepInner = phase < 0.5 ? 1 : 0;
      litPath = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z" fill="#e6b655"/>`;
    }
    return `
      <svg viewBox="0 0 20 20" class="lt-moon-svg" aria-hidden="true">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(148,163,184,0.28)" stroke="rgba(148,163,184,0.45)" stroke-width="0.9"/>
        ${litPath}
      </svg>`;
  }

  function renderGemstoneSVG(c1, c2, c3) {
    const uid = 'g' + Math.abs((c1 + c2).split('').reduce((a, ch) => ((a << 5) - a + ch.charCodeAt(0)) | 0, 0));
    return `
      <svg viewBox="0 0 38 38" class="lt-gem-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="55%" stop-color="${c2}"/>
            <stop offset="100%" stop-color="${c3}"/>
          </radialGradient>
        </defs>
        <polygon points="19,3 31,10 35,23 26,34 12,34 3,23 7,10" fill="url(#${uid})" stroke="rgba(255,255,255,0.65)" stroke-width="1"/>
        <polygon points="19,9 26,14 27,22 22,28 16,28 11,22 12,14" fill="rgba(255,255,255,0.26)"/>
        <path d="M19 3 L19 9 M31 10 L26 14 M35 23 L27 22 M26 34 L22 28 M12 34 L16 28 M3 23 L11 22 M7 10 L12 14" stroke="rgba(255,255,255,0.48)" stroke-width="0.9"/>
        <circle cx="14.5" cy="13.5" r="2.2" fill="rgba(255,255,255,0.75)"/>
      </svg>`;
  }

  function renderScoreGaugeSVG(pct, status) {
    const clamped = Math.max(0, Math.min(100, pct));
    // 250-degree open bottom arc (from 145 deg to 395 deg)
    const cx = 64, cy = 62, r = 48;
    const startDeg = 145;
    const sweepTotal = 250;
    const toXY = (deg) => {
      const rad = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    };
    const arcPath = (deg1, deg2) => {
      const [x1, y1] = toXY(deg1);
      const [x2, y2] = toXY(deg2);
      const large = (deg2 - deg1) > 180 ? 1 : 0;
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };
    const endDeg = startDeg + (sweepTotal * clamped) / 100;
    const [dotX, dotY] = toXY(endDeg);

    let gradStart = '#28a684', gradEnd = '#e2a327', numColor = '#0f8c6a';
    if (status === 'bad' || clamped < 45) {
      gradStart = '#ef8d52'; gradEnd = '#dc4444'; numColor = '#c23636';
    } else if (status === 'neutral' || clamped < 68) {
      gradStart = '#5698d6'; gradEnd = '#e5a429'; numColor = '#28649b';
    }

    return `
      <svg viewBox="0 0 128 106" class="lt-gauge-svg" role="img" aria-label="Chỉ số ngày tốt ${clamped}%">
        <defs>
          <linearGradient id="ltGaugeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${gradStart}"/>
            <stop offset="100%" stop-color="${gradEnd}"/>
          </linearGradient>
        </defs>
        <path d="${arcPath(startDeg, startDeg + sweepTotal)}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="7.5" stroke-linecap="round"/>
        <path d="${arcPath(startDeg, endDeg)}" fill="none" stroke="url(#ltGaugeGrad)" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${gradEnd}" stroke-width="2.6"/>
        <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="${numColor}" font-size="26" font-weight="800" font-family="inherit">${clamped}<tspan font-size="14" font-weight="700">%</tspan></text>
        <text x="${cx}" y="${cy + 24}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="700" font-family="inherit">Chỉ số ngày tốt</text>
      </svg>`;
  }

  function renderActivityIconSVG(id) {
    const icons = {
      shop: '<svg viewBox="0 0 24 24" fill="none" stroke="#d94646" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
      travel: '<svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" fill="rgba(37,99,235,0.2)"/></svg>',
      sign: '<svg viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 4-4"/></svg>',
      open: '<svg viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l2-5h14l2 5"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/></svg>',
      meeting: '<svg viewBox="0 0 24 24" fill="none" stroke="#0f9d76" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15 14.3c2 .4 3.5 1.8 4 4.7"/></svg>',
      pray: '<svg viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c1.8 2.8 1.8 5.2 0 8-1.8-2.8-1.8-5.2 0-8z"/><path d="M5 15c2.2 0 4.2 1.2 7 4 2.8-2.8 4.8-4 7-4"/><path d="M7 19h10"/></svg>',
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/></svg>',
      clean: '<svg viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
      health: '<svg viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>',
      study: '<svg viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5C4 5.7 4.7 5 5.5 5H11c1 0 1 1 1 2v12c0-1-1-1.5-2-1.5H5.5c-.8 0-1.5-.7-1.5-1.5V6.5z"/><path d="M20 6.5c0-.8-.7-1.5-1.5-1.5H13c-1 0-1 1-1 2v12c0-1 1-1.5 2-1.5h4.5c.8 0 1.5-.7 1.5-1.5V6.5z"/></svg>'
    };
    return icons[id] || icons.pray;
  }

  return {
    getSeasonalCornerSVG,
    createParticleController,
    renderZodiacAvatar,
    renderBatTrachCompassSVG,
    renderMoonPhaseSVG,
    renderGemstoneSVG,
    renderScoreGaugeSVG,
    renderActivityIconSVG
  };
})();
