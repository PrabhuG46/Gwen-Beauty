// Icons.jsx — Centralized premium thin-line SVG icon library
// All icons use stroke-based rendering at 1.5px for a refined luxury aesthetic

const defaults = { fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' };

// ── Skincare / Routine ─────────────────────────────────

export function IconBubbles({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <circle cx="7" cy="14" r="3" />
      <circle cx="14" cy="10" r="4" />
      <circle cx="18" cy="17" r="2" />
    </svg>
  );
}

export function IconDrop({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  );
}

export function IconLotion({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M8 3h8v3H8z" />
      <rect x="6" y="6" width="12" height="15" rx="2" />
      <path d="M10 12h4M12 10v4" />
    </svg>
  );
}

export function IconSun({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

export function IconLeaf({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function IconMoon({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function IconFlower({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M12 7.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zM12 21.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zM4.5 14a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zM19.5 14a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// ── Dashboard / UI ───────────────────────────────────

export function IconSparkle({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
    </svg>
  );
}

export function IconUser({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function IconCamera({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

export function IconRefresh({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

export function IconBox({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}

export function IconHeart({ size = 20, color = 'currentColor', filled = false, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? color : 'none'} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export function IconMicroscope({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M6 18h8" /><path d="M3 22h18" /><path d="M14 22a7 7 0 1 0 0-14h-1" />
      <path d="M9 14h2" /><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2z" />
      <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
    </svg>
  );
}

export function IconCloud({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </svg>
  );
}

export function IconStar({ size = 16, color = 'currentColor', filled = false, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? '#f5a623' : 'none'} stroke={filled ? '#f5a623' : color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function IconCheck({ size = 16, color = '#2e7d32', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function IconCalendar({ size = 16, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function IconMessage({ size = 16, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function IconShoppingBag({ size = 20, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M4 9C4 7.89543 4.89543 7 6 7H18C19.1046 7 20 7.89543 20 9V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V9Z" />
    </svg>
  );
}

export function IconPin({ size = 16, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function IconCircle({ size = 10, color = '#e65100', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={color} stroke="none" style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

export function IconLightbulb({ size = 16, color = 'currentColor', ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...defaults} stroke={color} style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }} {...props}>
      <line x1="9" y1="18" x2="15" y2="18" />
      <line x1="10" y1="22" x2="14" y2="22" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}
