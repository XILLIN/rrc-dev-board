// ============================================================================
// Theme Engine & Built-in Presets (supports custom user-created themes!)
// ============================================================================
window.RRC_BUILTIN_THEMES = [
  {
    id: "studio",
    name: "กระดาษสตูดิโอ",
    emoji: "📄",
    builtin: true,
    config: {
      bg1: "#f2ede4",
      bg2: "#ebe3d5",
      pattern: "dots",
      columnBg: "#fffcf6",
      columnAlpha: 0.78,
      accent: "#2563eb",
      tone: "light"
    }
  },
  {
    id: "cork",
    name: "กระดานไม้ก๊อก",
    emoji: "🪵",
    builtin: true,
    config: {
      bg1: "#c89b6c",
      bg2: "#b28150",
      pattern: "cork",
      columnBg: "#2d1e10",
      columnAlpha: 0.30,
      accent: "#f59e0b",
      tone: "dark"
    }
  },
  {
    id: "dark",
    name: "สตูดิโอโหมดมืด",
    emoji: "🌙",
    builtin: true,
    config: {
      bg1: "#14171f",
      bg2: "#1c2230",
      pattern: "dots",
      columnBg: "#1e2430",
      columnAlpha: 0.78,
      accent: "#3b82f6",
      tone: "dark"
    }
  },
  {
    id: "midnight",
    name: "Midnight Neon",
    emoji: "🌌",
    builtin: true,
    config: {
      bg1: "#111028",
      bg2: "#241645",
      pattern: "grid",
      columnBg: "#1b1738",
      columnAlpha: 0.72,
      accent: "#a855f7",
      tone: "dark"
    }
  },
  {
    id: "sakura",
    name: "Sakura Pastel",
    emoji: "🌸",
    builtin: true,
    config: {
      bg1: "#fdf0f4",
      bg2: "#f7dce6",
      pattern: "dots",
      columnBg: "#ffffff",
      columnAlpha: 0.78,
      accent: "#ec4899",
      tone: "light"
    }
  },
  {
    id: "matcha",
    name: "Matcha Desk",
    emoji: "🍵",
    builtin: true,
    config: {
      bg1: "#ebf3eb",
      bg2: "#dae8db",
      pattern: "lines",
      columnBg: "#ffffff",
      columnAlpha: 0.78,
      accent: "#059669",
      tone: "light"
    }
  }
];

window.RRC_THEME_ENGINE = (function () {
  function hexToRgb(hex) {
    const clean = String(hex || "#ffffff").replace("#", "").trim();
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0").slice(0, 6);
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function buildPatternLayers(pattern, tone, bg1, bg2) {
    const isDark = tone === "dark";
    const grad = `linear-gradient(135deg, ${bg1} 0%, ${bg2 || bg1} 100%)`;

    if (pattern === "dots") {
      const dot = isDark ? "rgba(255,255,255,0.09)" : "rgba(70,58,42,0.16)";
      return {
        image: `radial-gradient(${dot} 1.2px, transparent 1.2px), ${grad}`,
        size: "22px 22px, 100% 100%"
      };
    }
    if (pattern === "grid") {
      const line = isDark ? "rgba(255,255,255,0.07)" : "rgba(60,55,50,0.09)";
      return {
        image: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px), ${grad}`,
        size: "28px 28px, 28px 28px, 100% 100%"
      };
    }
    if (pattern === "lines") {
      const line = isDark ? "rgba(255,255,255,0.06)" : "rgba(50,70,55,0.08)";
      return {
        image: `linear-gradient(${line} 1px, transparent 1px), ${grad}`,
        size: "100% 26px, 100% 100%"
      };
    }
    if (pattern === "cork") {
      return {
        image: `radial-gradient(rgba(90, 52, 18, 0.22) 1.2px, transparent 1.2px), radial-gradient(rgba(255, 232, 198, 0.22) 1px, transparent 1px), ${grad}`,
        size: "16px 16px, 27px 27px, 100% 100%"
      };
    }
    return {
      image: grad,
      size: "100% 100%"
    };
  }

  function applyThemeConfig(config, themeId) {
    const cfg = config || window.RRC_BUILTIN_THEMES[0].config;
    const root = document.documentElement;
    const isDark = cfg.tone === "dark";
    const bg1 = cfg.bg1 || "#f2ede4";
    const bg2 = cfg.bg2 || bg1;
    const colBg = cfg.columnBg || (isDark ? "#1e2430" : "#ffffff");
    const colAlpha = typeof cfg.columnAlpha === "number" ? cfg.columnAlpha : 0.78;
    const accent = cfg.accent || "#2563eb";
    const pat = buildPatternLayers(cfg.pattern || "dots", cfg.tone || "light", bg1, bg2);

    document.body.setAttribute("data-theme", themeId || "custom");
    document.body.setAttribute("data-tone", isDark ? "dark" : "light");

    root.style.setProperty("--bg-board", bg1);
    root.style.setProperty("--bg-pattern", pat.image);
    root.style.setProperty("--bg-pattern-size", pat.size);

    root.style.setProperty("--surface-column", rgba(colBg, colAlpha));
    root.style.setProperty("--surface-column-hover", rgba(colBg, Math.min(1, colAlpha + 0.14)));

    if (isDark) {
      root.style.setProperty("--surface-header", "rgba(18, 22, 32, 0.86)");
      root.style.setProperty("--surface-sidebar", "rgba(15, 19, 28, 0.94)");
      root.style.setProperty("--surface-filter", "rgba(18, 22, 32, 0.76)");
      root.style.setProperty("--surface-elevated", "#1e2432");
      root.style.setProperty("--border-soft", "rgba(255, 255, 255, 0.11)");
      root.style.setProperty("--border-strong", "rgba(255, 255, 255, 0.22)");
      root.style.setProperty("--text-main", "#f4f6fb");
      root.style.setProperty("--text-muted", "#b5bfd3");
      root.style.setProperty("--text-subtle", "#8592aa");
      root.style.setProperty("--note-shadow", "0 8px 18px rgba(0, 0, 0, 0.38), 0 2px 4px rgba(0, 0, 0, 0.24)");
      root.style.setProperty("--note-shadow-hover", "0 18px 32px rgba(0, 0, 0, 0.52), 0 6px 12px rgba(0, 0, 0, 0.30)");
    } else {
      root.style.setProperty("--surface-header", "rgba(255, 253, 249, 0.88)");
      root.style.setProperty("--surface-sidebar", "rgba(255, 253, 249, 0.95)");
      root.style.setProperty("--surface-filter", "rgba(250, 247, 241, 0.84)");
      root.style.setProperty("--surface-elevated", "#ffffff");
      root.style.setProperty("--border-soft", "rgba(94, 78, 56, 0.14)");
      root.style.setProperty("--border-strong", "rgba(94, 78, 56, 0.25)");
      root.style.setProperty("--text-main", "#231f1a");
      root.style.setProperty("--text-muted", "#6c6358");
      root.style.setProperty("--text-subtle", "#8c8275");
      root.style.setProperty("--note-shadow", "0 4px 10px rgba(45, 34, 18, 0.11), 0 1px 2px rgba(45, 34, 18, 0.08)");
      root.style.setProperty("--note-shadow-hover", "0 14px 24px rgba(45, 34, 18, 0.17), 0 4px 8px rgba(45, 34, 18, 0.09)");
    }

    root.style.setProperty("--accent-primary", accent);
    root.style.setProperty("--accent-primary-hover", accent);
  }

  return { applyThemeConfig, rgba };
})();
