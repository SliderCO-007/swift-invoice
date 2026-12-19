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
import { IPhoneFrame, ScanGoMobileViewport } from '../components/PhoneFrames';
import { COLORS, FONTS } from '../theme';

const BENEFITS = [
  { key: 'launch', text: '1-Tap Launch from Home Screen', color: '#38BDF8' },
  { key: 'screen', text: 'Full-Screen App Experience', color: '#2DD4BF' },
  { key: 'sync', text: 'Always Up to Date — Zero Downloads', color: '#10B981' },
] as const;

const BenefitIcon: React.FC<{ kind: 'launch' | 'screen' | 'sync'; color: string }> = ({
  kind,
  color,
}) => {
  if (kind === 'launch') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    );
  }
  if (kind === 'screen') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="3" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
    </svg>
  );
};

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerPop = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const phonePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const ctaPop = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const glowPulse = 0.6 + Math.sin(frame / 7) * 0.4;

  return (
    <AbsoluteFill>
      <Background accent="dual" />

      <AbsoluteFill
        style={{
          padding: '74px 60px 84px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Payoff Headline */}
        <div
          style={{
            textAlign: 'center',
            transform: `translateY(${interpolate(headerPop, [0, 1], [-24, 0])}px)`,
            opacity: headerPop,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '10px 26px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1.5px solid rgba(45, 212, 191, 0.45)',
              color: COLORS.emeraldLight,
              fontFamily: FONTS.heading,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: '0.09em',
              marginBottom: 18,
            }}
          >
            FULL-SCREEN STANDALONE APP
          </div>
          <div
            style={{
              fontFamily: FONTS.heading,
              fontSize: 64,
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
            }}
          >
            Invoice Anywhere,
            <br />
            <span
              style={{
                background: 'linear-gradient(95deg, #38BDF8 0%, #2DD4BF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Get Paid Faster.
            </span>
          </div>
        </div>

        {/* Middle Showcase: Scaled Full-Screen Phone + Benefits */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 30,
          }}
        >
          {/* Scaled Phone (0.58 scale = 365x742 visual footprint) */}
          <div
            style={{
              width: 378,
              height: 768,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${interpolate(phonePop, [0, 1], [0.85, 1])})`,
              opacity: phonePop,
            }}
          >
            <div style={{ transform: 'scale(0.6)' }}>
              <IPhoneFrame>
                {/* Standalone mode: NO browser bar, full bottom nav visible! */}
                <ScanGoMobileViewport topPadding={66} bottomPadding={26} fit="contain" />
              </IPhoneFrame>
            </div>
          </div>

          {/* 3 Staggered Benefit Pills */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              width: 820,
            }}
          >
            {BENEFITS.map((item, idx) => {
              const p = spring({
                frame: Math.max(0, frame - (18 + idx * 8)),
                fps,
                config: { damping: 18, stiffness: 170 },
              });
              return (
                <div
                  key={item.text}
                  style={{
                    padding: '18px 28px',
                    borderRadius: 20,
                    background: 'rgba(15, 25, 42, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
                    opacity: p,
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: `1px solid ${item.color}55`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <BenefitIcon kind={item.key} color={item.color} />
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.heading,
                      fontSize: 26,
                      fontWeight: 600,
                      color: '#F1F5F9',
                    }}
                  >
                    {item.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div
          style={{
            width: '100%',
            padding: '34px 40px',
            borderRadius: 34,
            background:
              'linear-gradient(145deg, rgba(17, 29, 47, 0.94), rgba(12, 23, 41, 0.96))',
            border: '1.5px solid rgba(56, 189, 248, 0.38)',
            boxShadow: `0 24px 64px rgba(0, 0, 0, 0.55), 0 0 42px rgba(56, 189, 248, ${glowPulse * 0.22})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            transform: `translateY(${interpolate(ctaPop, [0, 1], [30, 0])}px)`,
            opacity: ctaPop,
          }}
        >
          <Img
            src={staticFile('logo-lockup-dark.svg')}
            style={{ width: 320, height: 'auto' }}
          />
          <div
            style={{
              padding: '16px 46px',
              borderRadius: 999,
              background: 'linear-gradient(95deg, #0284C7 0%, #10B981 100%)',
              color: '#FFFFFF',
              fontFamily: FONTS.heading,
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: '0.01em',
              boxShadow: `0 12px 34px rgba(16, 185, 129, ${0.32 + glowPulse * 0.22})`,
            }}
          >
            scangoinvoice.com
          </div>
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 23,
              fontWeight: 500,
              color: COLORS.textSecondary,
            }}
          >
            Open on your phone &amp; add it to your Home Screen today
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
