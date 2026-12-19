import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Background } from '../components/Background';
import { COLORS, FONTS } from '../theme';

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoPop = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  const badgePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 180 },
  });

  const titlePop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 20, stiffness: 150 },
  });

  const subPop = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 22, stiffness: 150 },
  });

  const cardPop = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 15, stiffness: 130 },
  });

  const iconBounce = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 10, stiffness: 180 },
  });

  const pulse = 0.55 + Math.sin(frame / 8) * 0.25;

  return (
    <AbsoluteFill>
      <Background accent="dual" />

      <AbsoluteFill
        style={{
          padding: '110px 68px 120px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Lockup */}
        <div
          style={{
            transform: `translateY(${interpolate(logoPop, [0, 1], [-30, 0])}px) scale(${interpolate(logoPop, [0, 1], [0.9, 1])})`,
            opacity: logoPop,
          }}
        >
          <Img
            src={staticFile('logo-lockup-dark.svg')}
            style={{ width: 420, height: 'auto' }}
          />
        </div>

        {/* Center Hero Headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {/* No App Store pill */}
          <div
            style={{
              padding: '13px 30px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1.5px solid rgba(45, 212, 191, 0.45)',
              color: COLORS.emeraldLight,
              fontFamily: FONTS.heading,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: '0.1em',
              marginBottom: 34,
              transform: `scale(${badgePop})`,
              opacity: badgePop,
            }}
          >
            NO APP STORE REQUIRED
          </div>

          {/* Main Kinetic Headline */}
          <div
            style={{
              fontFamily: FONTS.heading,
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: COLORS.textPrimary,
              transform: `translateY(${interpolate(titlePop, [0, 1], [36, 0])}px)`,
              opacity: titlePop,
            }}
          >
            Install ScanGo
            <br />
            <span
              style={{
                background: 'linear-gradient(95deg, #38BDF8 0%, #2DD4BF 55%, #10B981 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              as a Mobile App
            </span>
          </div>

          <div
            style={{
              marginTop: 28,
              maxWidth: 820,
              fontFamily: FONTS.body,
              fontSize: 32,
              fontWeight: 500,
              lineHeight: 1.4,
              color: COLORS.textSecondary,
              transform: `translateY(${interpolate(subPop, [0, 1], [24, 0])}px)`,
              opacity: subPop,
            }}
          >
            Add ScanGo Invoice to your home screen in{' '}
            <span style={{ color: '#FFFFFF', fontWeight: 700 }}>10 seconds</span>{' '}
            for instant 1-tap access.
          </div>
        </div>

        {/* Bottom Glassmorphic Icon Preview Card */}
        <div
          style={{
            width: '100%',
            padding: '44px 40px',
            borderRadius: 42,
            background: 'rgba(15, 25, 42, 0.78)',
            border: '1.5px solid rgba(255, 255, 255, 0.14)',
            boxShadow:
              '0 32px 80px rgba(0, 0, 0, 0.55), 0 0 60px rgba(56, 189, 248, 0.12)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
            transform: `translateY(${interpolate(cardPop, [0, 1], [60, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.94, 1])})`,
            opacity: cardPop,
          }}
        >
          {/* Floating App Icon with glow */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              transform: `scale(${iconBounce})`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -18,
                left: '50%',
                marginLeft: -98,
                width: 196,
                height: 196,
                borderRadius: 48,
                background:
                  'linear-gradient(135deg, rgba(56,189,248,0.5), rgba(16,185,129,0.5))',
                filter: 'blur(26px)',
                opacity: pulse,
              }}
            />
            <div
              style={{
                position: 'relative',
                width: 164,
                height: 164,
                borderRadius: 38,
                overflow: 'hidden',
                border: '3px solid rgba(255, 255, 255, 0.35)',
                boxShadow: '0 22px 50px rgba(0, 0, 0, 0.55)',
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
                fontSize: 28,
                fontWeight: 700,
                color: '#FFFFFF',
              }}
            >
              ScanGo Invoice
            </span>
          </div>

          {/* Platform chips */}
          <div style={{ display: 'flex', gap: 20 }}>
            <div
              style={{
                padding: '14px 30px',
                borderRadius: 999,
                background: 'rgba(56, 189, 248, 0.14)',
                border: '1.5px solid rgba(56, 189, 248, 0.4)',
                color: '#E0F2FE',
                fontFamily: FONTS.heading,
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              iPhone • Safari
            </div>
            <div
              style={{
                padding: '14px 30px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1.5px solid rgba(16, 185, 129, 0.4)',
                color: '#D1FAE5',
                fontFamily: FONTS.heading,
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              Android • Chrome
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
