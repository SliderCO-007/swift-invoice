import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

export const FONTS = {
  heading: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

export const COLORS = {
  bgDeep: '#09111f',
  bgNavy: '#111d2f',
  bgCard: 'rgba(255, 255, 255, 0.05)',
  bgCardStrong: 'rgba(17, 29, 47, 0.88)',
  borderGlass: 'rgba(255, 255, 255, 0.12)',
  blueLight: '#38BDF8',
  blueMid: '#0284C7',
  blueDeep: '#0066F5',
  emeraldLight: '#2DD4BF',
  emeraldMid: '#10B981',
  emeraldDeep: '#059669',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
};

export const VIDEO_CONFIG = {
  fps: 30,
  width: 1080,
  height: 1920,
  transitionFrames: 15,
  scenes: {
    intro: 120,     // 4.0s
    ios: 435,       // 14.5s
    android: 405,   // 13.5s
    outro: 165,     // 5.5s
  },
};

// Total = 120 + 435 + 405 + 165 - (15 * 3) = 1080 frames = 36.0s
export const TOTAL_DURATION_FRAMES =
  VIDEO_CONFIG.scenes.intro +
  VIDEO_CONFIG.scenes.ios +
  VIDEO_CONFIG.scenes.android +
  VIDEO_CONFIG.scenes.outro -
  VIDEO_CONFIG.transitionFrames * 3;
