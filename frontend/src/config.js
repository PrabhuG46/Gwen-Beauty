// ══════════════════════════════════════════════════════════════════
//  Gwen Beauty — Frontend API Configuration
//  ✏️  Set BACKEND_URL to your deployed backend URL
//     • Vercel: https://YOUR-BACKEND.vercel.app
//     • Render: https://cosmetics-gwen.onrender.com
//  🚫  Do NOT add a trailing slash at the end
// ══════════════════════════════════════════════════════════════════

const BACKEND_URL = "https://cosmetics-e-commerce-329ms3b7t-prabhug46s-projects.vercel.app"; // ← Replace with your Vercel backend URL after deploying

// ── Auto-detect: use origin + /api path for ngrok/proxy ──────────────
const { hostname, port, origin } = window.location;
export const API_URL =
  hostname.includes('ngrok') || port === '3000'
    ? `${origin}/api`
    : (hostname === 'localhost' || hostname === '127.0.0.1')
      ? 'http://localhost:5001/api'
      : `${BACKEND_URL}/api`;

console.log('[Gwen Beauty] API Base detected as:', API_URL);

// Standard headers to bypass ngrok splash screens
export const G_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'ngrok-skip-browser-warning': 'true'
};
