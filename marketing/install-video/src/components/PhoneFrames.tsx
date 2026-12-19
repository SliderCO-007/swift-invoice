import React from 'react';
import { Img, staticFile } from 'remotion';
import { COLORS, FONTS } from '../theme';

type PhoneFrameProps = {
  children: React.ReactNode;
  statusBarTheme?: 'dark' | 'light';
  showHomeIndicator?: boolean;
};

export const PHONE_W = 630;
export const PHONE_H = 1280;

/**
 * Realistic iPhone 15 Pro Frame (630 x 1280)
 */
export const IPhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  showHomeIndicator = true,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 74,
        background: 'linear-gradient(145deg, #334155 0%, #1e293b 45%, #0f172a 100%)',
        padding: 15,
        boxShadow:
          '0 42px 96px rgba(0, 0, 0, 0.68), 0 0 0 2px rgba(255, 255, 255, 0.14) inset, 0 0 60px rgba(56, 189, 248, 0.14)',
      }}
    >
      {/* Side hardware buttons */}
      <div
        style={{
          position: 'absolute',
          left: -5,
          top: 210,
          width: 5,
          height: 62,
          borderRadius: '4px 0 0 4px',
          background: '#334155',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -5,
          top: 300,
          width: 5,
          height: 100,
          borderRadius: '4px 0 0 4px',
          background: '#334155',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: 280,
          width: 5,
          height: 132,
          borderRadius: '0 4px 4px 0',
          background: '#334155',
        }}
      />

      {/* Inner screen */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 60,
          overflow: 'hidden',
          background: COLORS.bgNavy,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* iOS Status Bar + Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 68,
            padding: '0 38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 40,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: FONTS.body,
              fontSize: 22,
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            9:41
          </span>

          {/* Dynamic Island */}
          <div
            style={{
              width: 158,
              height: 40,
              borderRadius: 999,
              background: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 14,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #1e3a5f 35%, #070b14 75%)',
              }}
            />
          </div>

          {/* Signal / WiFi / Battery */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="24" height="16" viewBox="0 0 24 16" fill="#FFFFFF">
              <rect x="0" y="10" width="4" height="6" rx="1" />
              <rect x="6" y="7" width="4" height="9" rx="1" />
              <rect x="12" y="4" width="4" height="12" rx="1" />
              <rect x="18" y="0" width="4" height="16" rx="1" />
            </svg>
            <div
              style={{
                width: 34,
                height: 18,
                borderRadius: 5,
                border: '2px solid rgba(255,255,255,0.85)',
                padding: 2,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 2,
                  background: '#FFFFFF',
                }}
              />
            </div>
          </div>
        </div>

        {/* Viewport content */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          {children}
        </div>

        {/* iOS Home Indicator */}
        {showHomeIndicator && (
          <div
            style={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 205,
              height: 7,
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.85)',
              zIndex: 60,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};

/**
 * Realistic Modern Android Frame (630 x 1280)
 */
export const AndroidFrame: React.FC<PhoneFrameProps> = ({
  children,
  showHomeIndicator = true,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 58,
        background: 'linear-gradient(145deg, #334155 0%, #1e293b 48%, #0f172a 100%)',
        padding: 14,
        boxShadow:
          '0 42px 96px rgba(0, 0, 0, 0.68), 0 0 0 2px rgba(255, 255, 255, 0.14) inset, 0 0 60px rgba(16, 185, 129, 0.14)',
      }}
    >
      {/* Side buttons */}
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: 230,
          width: 5,
          height: 82,
          borderRadius: '0 4px 4px 0',
          background: '#334155',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: 340,
          width: 5,
          height: 120,
          borderRadius: '0 4px 4px 0',
          background: '#334155',
        }}
      />

      {/* Inner screen */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 46,
          overflow: 'hidden',
          background: '#111d2f',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Android Status Bar + Punch-hole camera */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 58,
            padding: '0 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 40,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: FONTS.body,
              fontSize: 21,
              fontWeight: 600,
              color: '#FFFFFF',
            }}
          >
            9:41
          </span>

          {/* Punch-hole camera */}
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: '#020617',
              border: '2px solid rgba(255,255,255,0.08)',
            }}
          />

          {/* 5G + Battery */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                fontFamily: FONTS.body,
                fontSize: 17,
                fontWeight: 700,
                color: '#FFFFFF',
              }}
            >
              5G
            </span>
            <div
              style={{
                width: 26,
                height: 16,
                borderRadius: 3,
                border: '2px solid rgba(255,255,255,0.85)',
                padding: 2,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#FFFFFF',
                }}
              />
            </div>
          </div>
        </div>

        {/* Viewport content */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          {children}
        </div>

        {/* Android Gesture Bar */}
        {showHomeIndicator && (
          <div
            style={{
              position: 'absolute',
              bottom: 11,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 175,
              height: 6,
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.72)',
              zIndex: 60,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};

/**
 * Real ScanGo Invoice mobile app dashboard inside the viewport
 */
export const ScanGoMobileViewport: React.FC<{
  topPadding?: number;
  bottomPadding?: number;
  fit?: 'cover' | 'contain';
}> = ({ topPadding = 0, bottomPadding = 0, fit = 'cover' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        paddingTop: topPadding,
        paddingBottom: bottomPadding,
        background: COLORS.bgNavy,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', background: COLORS.bgNavy }}>
        <Img
          src={staticFile('mobile-first-screenshot.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: fit,
            objectPosition: fit === 'contain' ? 'center top' : 'top center',
          }}
        />
      </div>
    </div>
  );
};

type HomeScreenGridProps = {
  platform: 'ios' | 'android';
  iconScale: number;
  iconGlow: number;
  badgeText: string;
  toastText?: string;
};

const DUMMY_APPS = [
  { label: 'Calendar', bg: 'linear-gradient(145deg, #ef4444, #b91c1c)', glyph: '18' },
  { label: 'Photos', bg: 'linear-gradient(145deg, #f59e0b, #d97706)', glyph: '☀' },
  { label: 'Maps', bg: 'linear-gradient(145deg, #22c55e, #15803d)', glyph: '⌖' },
  { label: 'Clock', bg: 'linear-gradient(145deg, #334155, #0f172a)', glyph: '◷' },
  { label: 'Notes', bg: 'linear-gradient(145deg, #eab308, #ca8a04)', glyph: '≡' },
  { label: 'Mail', bg: 'linear-gradient(145deg, #3b82f6, #1d4ed8)', glyph: '✉' },
  { label: 'Files', bg: 'linear-gradient(145deg, #0ea5e9, #0369a1)', glyph: '▤' },
];

export const HomeScreenGrid: React.FC<HomeScreenGridProps> = ({
  platform,
  iconScale,
  iconGlow,
  badgeText,
  toastText,
}) => {
  const isIos = platform === 'ios';
  const appRadius = isIos ? 26 : 30;
  const accent = isIos ? COLORS.blueLight : COLORS.emeraldMid;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: isIos
          ? 'radial-gradient(circle at 25% 20%, #1e3a5f 0%, #0f172a 55%, #070d19 100%)'
          : 'radial-gradient(circle at 75% 22%, #0f3b3a 0%, #0f172a 55%, #070d19 100%)',
        padding: '108px 36px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top wallpaper date widget */}
      <div>
        <div
          style={{
            marginBottom: 42,
            padding: '22px 26px',
            borderRadius: 28,
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            backdropFilter: 'blur(14px)',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 20,
              fontWeight: 600,
              color: accent,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            HOME SCREEN
          </div>
          <div
            style={{
              fontFamily: FONTS.heading,
              fontSize: 34,
              fontWeight: 700,
              color: '#FFFFFF',
              marginTop: 4,
            }}
          >
            Ready in 1 Tap
          </div>
        </div>

        {/* 4-column App Icon Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            rowGap: 36,
            columnGap: 20,
          }}
        >
          {DUMMY_APPS.map((app) => (
            <div
              key={app.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: 0.48,
              }}
            >
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: appRadius,
                  background: app.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.heading,
                  fontSize: 40,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  boxShadow: '0 10px 24px rgba(0, 0, 0, 0.35)',
                }}
              >
                {app.glyph}
              </div>
              <span
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 18,
                  fontWeight: 500,
                  color: '#E2E8F0',
                }}
              >
                {app.label}
              </span>
            </div>
          ))}

          {/* HERO: ScanGo Invoice App Icon! */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              transform: `scale(${iconScale})`,
            }}
          >
            {/* Expanding glow ring */}
            <div
              style={{
                position: 'absolute',
                top: -14,
                left: '50%',
                marginLeft: -66,
                width: 132,
                height: 132,
                borderRadius: appRadius + 10,
                border: `4px solid ${accent}`,
                boxShadow: `0 0 36px ${accent}`,
                opacity: iconGlow,
              }}
            />

            <div
              style={{
                width: 104,
                height: 104,
                borderRadius: appRadius,
                overflow: 'hidden',
                boxShadow: `0 16px 38px rgba(0, 0, 0, 0.55), 0 0 32px ${accent}`,
                border: '2.5px solid rgba(255, 255, 255, 0.45)',
              }}
            >
              <Img
                src={staticFile('apple-touch-icon.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <span
              style={{
                fontFamily: FONTS.heading,
                fontSize: 19,
                fontWeight: 700,
                color: '#FFFFFF',
                textShadow: '0 2px 10px rgba(0,0,0,0.8)',
                whiteSpace: 'nowrap',
              }}
            >
              {isIos ? 'ScanGo' : 'ScanGo'}
            </span>
          </div>
        </div>
      </div>

      {/* Installed Confirmation Badge + Dock */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div
          style={{
            padding: '16px 32px',
            borderRadius: 999,
            background: 'rgba(16, 185, 129, 0.22)',
            border: '2px solid #2DD4BF',
            color: '#FFFFFF',
            fontFamily: FONTS.heading,
            fontSize: 24,
            fontWeight: 700,
            boxShadow: '0 12px 32px rgba(16, 185, 129, 0.3)',
            transform: `scale(${Math.min(1, iconScale)})`,
          }}
        >
          {badgeText}
        </div>

        {toastText && (
          <div
            style={{
              padding: '14px 26px',
              borderRadius: 999,
              background: 'rgba(30, 41, 59, 0.94)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#F8FAFC',
              fontFamily: FONTS.body,
              fontSize: 20,
              fontWeight: 500,
            }}
          >
            {toastText}
          </div>
        )}

        {/* Frosted Bottom Dock */}
        <div
          style={{
            width: '100%',
            height: 112,
            borderRadius: 38,
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '0 20px',
          }}
        >
          {['#22c55e', '#38bdf8', '#10b981', '#f97316'].map((color, idx) => (
            <div
              key={idx}
              style={{
                width: 76,
                height: 76,
                borderRadius: 22,
                background: color,
                opacity: 0.42,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
