// ============================================================================
// Apple Liquid Glass Theme Presets & Live Theme Engine
// Two-layer discipline:
//   • Content Layer: Calm atmospheric studio canvas + crisp opaque Post-it paper
//   • Functional Layer: Floating Liquid Glass (blur + saturate + specular rim)
// ============================================================================

export const BUILTIN_THEMES = [
  {
    id: 'liquid-aurora',
    name: 'Liquid Daylight',
    subtitle: 'สว่างใส เหมาะกับห้องเรียน & จอโปรเจกเตอร์',
    builtin: true,
    config: {
      bg1: '#e6eef9',
      bg2: '#eff2f8',
      orb1: '#7eb6ff',
      orb2: '#c4b5fd',
      orb3: '#99f6e4',
      pattern: 'dots',
      columnBg: '#ffffff',
      columnAlpha: 0.62,
      accent: '#0066cc',
      tone: 'light'
    }
  },
  {
    id: 'classroom-paper',
    name: 'Lecture Hall Paper',
    subtitle: 'โทนกระดาษอุ่น สบายตา อ่านง่ายทั้งคาบ',
    builtin: true,
    config: {
      bg1: '#f2eee7',
      bg2: '#e9e2d6',
      orb1: '#fcd34d',
      orb2: '#93c5fd',
      orb3: '#fda4af',
      pattern: 'grid',
      columnBg: '#ffffff',
      columnAlpha: 0.68,
      accent: '#1d4ed8',
      tone: 'light'
    }
  },
  {
    id: 'midnight-glass',
    name: 'Lecture Slate',
    subtitle: 'โทนมืดลดแสงสะท้อน เหมาะกับห้องเรียนปิดไฟ',
    builtin: true,
    config: {
      bg1: '#0e131f',
      bg2: '#161d31',
      orb1: '#3b82f6',
      orb2: '#6366f1',
      orb3: '#0ea5e9',
      pattern: 'dots',
      columnBg: '#171f33',
      columnAlpha: 0.66,
      accent: '#38bdf8',
      tone: 'dark'
    }
  },
  {
    id: 'matcha',
    name: 'Botanical Glass',
    subtitle: 'เขียวอ่อนสงบ โฟกัสได้ดีไม่ล้าตา',
    builtin: true,
    config: {
      bg1: '#e7f2ec',
      bg2: '#daeae2',
      orb1: '#6ee7b7',
      orb2: '#7dd3fc',
      orb3: '#bef264',
      pattern: 'lines',
      columnBg: '#ffffff',
      columnAlpha: 0.64,
      accent: '#047857',
      tone: 'light'
    }
  },
  {
    id: 'studio',
    name: 'Warm Atelier',
    subtitle: 'สตูดิโอครีมละมุน พร้อมแสงสะท้อนนุ่มนวล',
    builtin: true,
    config: {
      bg1: '#f5efe6',
      bg2: '#ece2d4',
      orb1: '#fdba74',
      orb2: '#f9a8d4',
      orb3: '#93c5fd',
      pattern: 'none',
      columnBg: '#ffffff',
      columnAlpha: 0.66,
      accent: '#0066cc',
      tone: 'light'
    }
  },
  {
    id: 'sakura',
    name: 'Rose Quartz',
    subtitle: 'กระจกใสโทนชมพูอ่อนละมุน',
    builtin: true,
    config: {
      bg1: '#f9edf3',
      bg2: '#efe0ec',
      orb1: '#f9a8d4',
      orb2: '#c4b5fd',
      orb3: '#fed7aa',
      pattern: 'none',
      columnBg: '#ffffff',
      columnAlpha: 0.64,
      accent: '#be185d',
      tone: 'light'
    }
  },
  {
    id: 'cork',
    name: 'Chalk & Timber',
    subtitle: 'กระดานไม้ก๊อกคลาสสิกคู่แถบกระจกเข้ม',
    builtin: true,
    config: {
      bg1: '#b88f64',
      bg2: '#9f764b',
      orb1: '#f59e0b',
      orb2: '#fde68a',
      orb3: '#78350f',
      pattern: 'cork',
      columnBg: '#23170d',
      columnAlpha: 0.42,
      accent: '#f59e0b',
      tone: 'dark'
    }
  }
];

function hexToRgb(hex) {
  const clean = String(hex || '#ffffff').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildPatternLayers(pattern, tone, bg1, bg2) {
  const isDark = tone === 'dark';
  const grad = `linear-gradient(145deg, ${bg1} 0%, ${bg2 || bg1} 100%)`;

  if (pattern === 'dots') {
    const dot = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(24,32,52,0.10)';
    return {
      image: `radial-gradient(${dot} 1.15px, transparent 1.15px), ${grad}`,
      size: '24px 24px, 100% 100%'
    };
  }
  if (pattern === 'grid') {
    const line = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(24,32,52,0.065)';
    return {
      image: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px), ${grad}`,
      size: '30px 30px, 30px 30px, 100% 100%'
    };
  }
  if (pattern === 'lines') {
    const line = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(24,52,40,0.065)';
    return {
      image: `linear-gradient(${line} 1px, transparent 1px), ${grad}`,
      size: '100% 28px, 100% 100%'
    };
  }
  if (pattern === 'cork') {
    return {
      image: `radial-gradient(rgba(74, 42, 14, 0.20) 1.15px, transparent 1.15px), radial-gradient(rgba(255, 236, 208, 0.18) 1px, transparent 1px), ${grad}`,
      size: '16px 16px, 27px 27px, 100% 100%'
    };
  }
  return { image: grad, size: '100% 100%' };
}

export function applyThemeConfig(config, themeId = 'liquid-aurora') {
  const cfg = config || BUILTIN_THEMES[0].config;
  const root = document.documentElement;
  const isDark = cfg.tone === 'dark';
  const bg1 = cfg.bg1 || '#e6eef9';
  const bg2 = cfg.bg2 || bg1;
  const colBg = cfg.columnBg || (isDark ? '#171f33' : '#ffffff');
  const colAlpha = typeof cfg.columnAlpha === 'number' ? cfg.columnAlpha : 0.62;
  const accent = cfg.accent || '#0066cc';
  const pat = buildPatternLayers(cfg.pattern || 'none', cfg.tone || 'light', bg1, bg2);

  document.body.setAttribute('data-theme', themeId);
  document.body.setAttribute('data-tone', isDark ? 'dark' : 'light');

  root.style.setProperty('--bg-board', bg1);
  root.style.setProperty('--bg-pattern', pat.image);
  root.style.setProperty('--bg-pattern-size', pat.size);
  root.style.setProperty('--orb-1', cfg.orb1 || accent);
  root.style.setProperty('--orb-2', cfg.orb2 || bg2);
  root.style.setProperty('--orb-3', cfg.orb3 || bg1);

  root.style.setProperty('--surface-column', rgba(colBg, colAlpha));
  root.style.setProperty('--surface-column-hover', rgba(colBg, Math.min(0.94, colAlpha + 0.16)));

  if (isDark) {
    root.style.setProperty('--glass-bg', 'rgba(20, 26, 42, 0.66)');
    root.style.setProperty('--glass-bg-strong', 'rgba(20, 26, 42, 0.84)');
    root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.16)');
    root.style.setProperty('--glass-rim', 'rgba(255, 255, 255, 0.24)');
    root.style.setProperty('--glass-shadow', '0 14px 38px rgba(0, 0, 0, 0.44), 0 2px 6px rgba(0, 0, 0, 0.28)');
    root.style.setProperty('--surface-elevated', 'rgba(24, 31, 49, 0.94)');
    root.style.setProperty('--surface-subtle', 'rgba(255, 255, 255, 0.08)');
    root.style.setProperty('--border-soft', 'rgba(255, 255, 255, 0.12)');
    root.style.setProperty('--border-strong', 'rgba(255, 255, 255, 0.24)');
    root.style.setProperty('--text-main', '#f4f7fd');
    root.style.setProperty('--text-muted', 'rgba(232, 239, 252, 0.78)');
    root.style.setProperty('--text-subtle', 'rgba(216, 226, 245, 0.62)');
    root.style.setProperty('--note-shadow', '0 8px 22px rgba(0, 0, 0, 0.34), 0 1px 3px rgba(0, 0, 0, 0.24)');
    root.style.setProperty('--note-shadow-hover', '0 16px 32px rgba(0, 0, 0, 0.48), 0 4px 10px rgba(0, 0, 0, 0.30)');
  } else {
    root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.56)');
    root.style.setProperty('--glass-bg-strong', 'rgba(255, 255, 255, 0.74)');
    root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.78)');
    root.style.setProperty('--glass-rim', 'rgba(255, 255, 255, 0.96)');
    root.style.setProperty('--glass-shadow', '0 12px 34px rgba(18, 28, 48, 0.09), 0 2px 6px rgba(18, 28, 48, 0.05)');
    root.style.setProperty('--surface-elevated', 'rgba(255, 255, 255, 0.95)');
    root.style.setProperty('--surface-subtle', 'rgba(18, 28, 48, 0.055)');
    root.style.setProperty('--border-soft', 'rgba(18, 28, 48, 0.09)');
    root.style.setProperty('--border-strong', 'rgba(18, 28, 48, 0.19)');
    root.style.setProperty('--text-main', '#141824');
    root.style.setProperty('--text-muted', 'rgba(20, 24, 36, 0.74)');
    root.style.setProperty('--text-subtle', 'rgba(20, 24, 36, 0.58)');
    root.style.setProperty('--note-shadow', '0 4px 14px rgba(18, 28, 48, 0.08), 0 1px 2px rgba(18, 28, 48, 0.05)');
    root.style.setProperty('--note-shadow-hover', '0 14px 26px rgba(18, 28, 48, 0.14), 0 3px 8px rgba(18, 28, 48, 0.07)');
  }

  root.style.setProperty('--accent-primary', accent);
  root.style.setProperty('--accent-soft', rgba(accent, isDark ? 0.22 : 0.12));
  root.style.setProperty('--accent-glow', rgba(accent, 0.28));

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', bg1);
}
