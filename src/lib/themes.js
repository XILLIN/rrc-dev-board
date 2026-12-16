// ============================================================================
// Apple Liquid Glass Theme Presets & Live Theme Engine
// Two-layer discipline:
//   • Content Layer: Rich ambient backdrop + crisp opaque Post-it paper notes
//   • Functional Layer: Floating Liquid Glass (blur + saturate + specular rim)
// ============================================================================

export const BUILTIN_THEMES = [
  {
    id: 'liquid-aurora',
    name: 'Liquid Aurora',
    emoji: '💧',
    builtin: true,
    config: {
      bg1: '#dce8ff',
      bg2: '#f3e4ff',
      orb1: '#60a5fa',
      orb2: '#f472b6',
      orb3: '#34d399',
      pattern: 'none',
      columnBg: '#ffffff',
      columnAlpha: 0.54,
      accent: '#007aff',
      tone: 'light'
    }
  },
  {
    id: 'midnight-glass',
    name: 'Tahoe Midnight',
    emoji: '🌌',
    builtin: true,
    config: {
      bg1: '#0b1020',
      bg2: '#1a1438',
      orb1: '#3b82f6',
      orb2: '#a855f7',
      orb3: '#06b6d4',
      pattern: 'dots',
      columnBg: '#161b2e',
      columnAlpha: 0.56,
      accent: '#38bdf8',
      tone: 'dark'
    }
  },
  {
    id: 'studio',
    name: 'Warm Studio Paper',
    emoji: '📄',
    builtin: true,
    config: {
      bg1: '#f3ede3',
      bg2: '#e9dfd0',
      orb1: '#fbbf24',
      orb2: '#fb7185',
      orb3: '#60a5fa',
      pattern: 'dots',
      columnBg: '#ffffff',
      columnAlpha: 0.62,
      accent: '#007aff',
      tone: 'light'
    }
  },
  {
    id: 'cork',
    name: 'Studio Corkboard',
    emoji: '🪵',
    builtin: true,
    config: {
      bg1: '#c6996a',
      bg2: '#ae7d4c',
      orb1: '#f59e0b',
      orb2: '#fde68a',
      orb3: '#92400e',
      pattern: 'cork',
      columnBg: '#2b1c0e',
      columnAlpha: 0.34,
      accent: '#f59e0b',
      tone: 'dark'
    }
  },
  {
    id: 'sakura',
    name: 'Sakura Glass',
    emoji: '🌸',
    builtin: true,
    config: {
      bg1: '#fdeef4',
      bg2: '#f4d9ea',
      orb1: '#f472b6',
      orb2: '#c084fc',
      orb3: '#fda4af',
      pattern: 'none',
      columnBg: '#ffffff',
      columnAlpha: 0.58,
      accent: '#ec4899',
      tone: 'light'
    }
  },
  {
    id: 'matcha',
    name: 'Matcha Mist',
    emoji: '🍵',
    builtin: true,
    config: {
      bg1: '#e6f3ec',
      bg2: '#d3eadf',
      orb1: '#34d399',
      orb2: '#38bdf8',
      orb3: '#a3e635',
      pattern: 'lines',
      columnBg: '#ffffff',
      columnAlpha: 0.58,
      accent: '#059669',
      tone: 'light'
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
  const grad = `linear-gradient(135deg, ${bg1} 0%, ${bg2 || bg1} 100%)`;

  if (pattern === 'dots') {
    const dot = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(60,55,70,0.13)';
    return {
      image: `radial-gradient(${dot} 1.2px, transparent 1.2px), ${grad}`,
      size: '22px 22px, 100% 100%'
    };
  }
  if (pattern === 'grid') {
    const line = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(50,55,70,0.08)';
    return {
      image: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px), ${grad}`,
      size: '28px 28px, 28px 28px, 100% 100%'
    };
  }
  if (pattern === 'lines') {
    const line = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(40,65,55,0.08)';
    return {
      image: `linear-gradient(${line} 1px, transparent 1px), ${grad}`,
      size: '100% 26px, 100% 100%'
    };
  }
  if (pattern === 'cork') {
    return {
      image: `radial-gradient(rgba(90, 52, 18, 0.22) 1.2px, transparent 1.2px), radial-gradient(rgba(255, 232, 198, 0.22) 1px, transparent 1px), ${grad}`,
      size: '16px 16px, 27px 27px, 100% 100%'
    };
  }
  return { image: grad, size: '100% 100%' };
}

export function applyThemeConfig(config, themeId = 'liquid-aurora') {
  const cfg = config || BUILTIN_THEMES[0].config;
  const root = document.documentElement;
  const isDark = cfg.tone === 'dark';
  const bg1 = cfg.bg1 || '#dce8ff';
  const bg2 = cfg.bg2 || bg1;
  const colBg = cfg.columnBg || (isDark ? '#161b2e' : '#ffffff');
  const colAlpha = typeof cfg.columnAlpha === 'number' ? cfg.columnAlpha : 0.56;
  const accent = cfg.accent || '#007aff';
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
  root.style.setProperty('--surface-column-hover', rgba(colBg, Math.min(0.92, colAlpha + 0.16)));

  if (isDark) {
    root.style.setProperty('--glass-bg', 'rgba(22, 27, 44, 0.58)');
    root.style.setProperty('--glass-bg-strong', 'rgba(22, 27, 44, 0.78)');
    root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.18)');
    root.style.setProperty('--glass-rim', 'rgba(255, 255, 255, 0.28)');
    root.style.setProperty('--glass-shadow', '0 14px 40px rgba(0, 0, 0, 0.42), 0 2px 8px rgba(0, 0, 0, 0.26)');
    root.style.setProperty('--surface-elevated', 'rgba(22, 27, 44, 0.88)');
    root.style.setProperty('--border-soft', 'rgba(255, 255, 255, 0.13)');
    root.style.setProperty('--border-strong', 'rgba(255, 255, 255, 0.24)');
    root.style.setProperty('--text-main', '#f5f7ff');
    root.style.setProperty('--text-muted', 'rgba(235, 240, 255, 0.72)');
    root.style.setProperty('--text-subtle', 'rgba(220, 228, 255, 0.52)');
    root.style.setProperty('--note-shadow', '0 10px 24px rgba(0, 0, 0, 0.36), 0 2px 5px rgba(0, 0, 0, 0.22)');
    root.style.setProperty('--note-shadow-hover', '0 18px 34px rgba(0, 0, 0, 0.50), 0 6px 12px rgba(0, 0, 0, 0.28)');
  } else {
    root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.54)');
    root.style.setProperty('--glass-bg-strong', 'rgba(255, 255, 255, 0.76)');
    root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.68)');
    root.style.setProperty('--glass-rim', 'rgba(255, 255, 255, 0.92)');
    root.style.setProperty('--glass-shadow', '0 12px 36px rgba(31, 41, 68, 0.11), 0 2px 6px rgba(31, 41, 68, 0.06)');
    root.style.setProperty('--surface-elevated', 'rgba(255, 255, 255, 0.86)');
    root.style.setProperty('--border-soft', 'rgba(30, 36, 54, 0.10)');
    root.style.setProperty('--border-strong', 'rgba(30, 36, 54, 0.20)');
    root.style.setProperty('--text-main', '#161925');
    root.style.setProperty('--text-muted', 'rgba(22, 25, 37, 0.66)');
    root.style.setProperty('--text-subtle', 'rgba(22, 25, 37, 0.46)');
    root.style.setProperty('--note-shadow', '0 6px 16px rgba(31, 41, 68, 0.10), 0 1px 3px rgba(31, 41, 68, 0.06)');
    root.style.setProperty('--note-shadow-hover', '0 16px 28px rgba(31, 41, 68, 0.16), 0 4px 10px rgba(31, 41, 68, 0.08)');
  }

  root.style.setProperty('--accent-primary', accent);
  root.style.setProperty('--accent-glow', rgba(accent, 0.32));

  // Keep iOS/Android PWA status bar color seamlessly matched to active theme
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', bg1);
}
