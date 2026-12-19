import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

type StepHeaderProps = {
  platform: 'ios' | 'android';
  /** 1, 2, 3, or 4 (done) */
  activeStep: number;
  stepTitle: string;
  stepSubtitle: string;
  /** Frame when the current caption changed (for subtle spring pop) */
  captionChangeFrame: number;
};

const AppleIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
  </svg>
);

const AndroidIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.463 11.463 0 00-8.94 0L5.65 5.67c-.19-.29-.54-.38-.83-.22-.31.16-.43.54-.27.85L6.4 9.48A10.78 10.78 0 001 18h22a10.78 10.78 0 00-5.4-8.52zM7 15.25a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5zm10 0a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
  </svg>
);

export const StepHeader: React.FC<StepHeaderProps> = ({
  platform,
  activeStep,
  stepTitle,
  stepSubtitle,
  captionChangeFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isIos = platform === 'ios';
  const accent = isIos ? COLORS.blueLight : COLORS.emeraldMid;
  const accentSoft = isIos
    ? 'rgba(56, 189, 248, 0.16)'
    : 'rgba(16, 185, 129, 0.16)';
  const accentBorder = isIos
    ? 'rgba(56, 189, 248, 0.42)'
    : 'rgba(16, 185, 129, 0.42)';

  const captionPop = spring({
    frame: Math.max(0, frame - captionChangeFrame),
    fps,
    config: { damping: 20, stiffness: 210 },
  });

  const captionY = interpolate(captionPop, [0, 1], [18, 0]);
  const captionOpacity = interpolate(captionPop, [0, 1], [0, 1]);

  return (
    <div
      style={{
        width: '100%',
        padding: '64px 56px 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 20,
      }}
    >
      {/* Top row: Platform pill + 3-step indicator */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 26,
        }}
      >
        {/* Platform Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 24px',
            borderRadius: 999,
            background: accentSoft,
            border: `1.5px solid ${accentBorder}`,
            color: accent,
            fontFamily: FONTS.heading,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.06em',
            boxShadow: `0 0 28px ${accentSoft}`,
          }}
        >
          {isIos ? <AppleIcon /> : <AndroidIcon />}
          <span>{isIos ? 'iPHONE • SAFARI' : 'ANDROID • CHROME'}</span>
        </div>

        {/* Step pills 1-2-3 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {[1, 2, 3].map((stepNum) => {
            const isDone = activeStep > stepNum;
            const isCurrent = activeStep === stepNum;
            return (
              <div
                key={stepNum}
                style={{
                  width: isCurrent ? 58 : 42,
                  height: 42,
                  borderRadius: 999,
                  background: isDone
                    ? COLORS.emeraldMid
                    : isCurrent
                      ? accent
                      : 'rgba(255, 255, 255, 0.08)',
                  border: `1.5px solid ${
                    isDone
                      ? COLORS.emeraldLight
                      : isCurrent
                        ? '#FFFFFF'
                        : 'rgba(255, 255, 255, 0.14)'
                  }`,
                  color: isDone || isCurrent ? '#09111f' : COLORS.textMuted,
                  fontFamily: FONTS.heading,
                  fontSize: 21,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isCurrent ? `0 0 20px ${accent}` : 'none',
                }}
              >
                {isDone ? '✓' : stepNum}
              </div>
            );
          })}
        </div>
      </div>

      {/* Caption Card */}
      <div
        style={{
          width: '100%',
          padding: '26px 34px',
          borderRadius: 28,
          background: 'rgba(15, 25, 42, 0.84)',
          border: `1.5px solid ${accentBorder}`,
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.42)',
          backdropFilter: 'blur(18px)',
          transform: `translateY(${captionY}px)`,
          opacity: captionOpacity,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.heading,
            fontSize: 44,
            fontWeight: 700,
            color: COLORS.textPrimary,
            lineHeight: 1.18,
            letterSpacing: '-0.02em',
          }}
        >
          {stepTitle}
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: FONTS.body,
            fontSize: 25,
            fontWeight: 500,
            color: COLORS.textSecondary,
            lineHeight: 1.32,
          }}
        >
          {stepSubtitle}
        </div>
      </div>
    </div>
  );
};
