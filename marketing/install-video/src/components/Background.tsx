import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme';

type BackgroundProps = {
  accent?: 'blue' | 'emerald' | 'dual';
};

export const Background: React.FC<BackgroundProps> = ({ accent = 'dual' }) => {
  const frame = useCurrentFrame();

  const driftX = Math.sin(frame / 48) * 36;
  const driftY = Math.cos(frame / 60) * 28;

  const topOrbColor =
    accent === 'emerald'
      ? 'rgba(16, 185, 129, 0.24)'
      : 'rgba(56, 189, 248, 0.24)';

  const bottomOrbColor =
    accent === 'blue'
      ? 'rgba(0, 102, 245, 0.22)'
      : 'rgba(45, 212, 191, 0.2)';

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, ${COLORS.bgDeep} 0%, ${COLORS.bgNavy} 52%, #0c1729 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '44px 44px',
          opacity: 0.45,
        }}
      />

      {/* Top ambient orb */}
      <div
        style={{
          position: 'absolute',
          top: -180 + driftY,
          left: -140 + driftX,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${topOrbColor} 0%, rgba(17, 29, 47, 0) 68%)`,
          filter: 'blur(24px)',
        }}
      />

      {/* Bottom ambient orb */}
      <div
        style={{
          position: 'absolute',
          bottom: -220 - driftY,
          right: -160 - driftX,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${bottomOrbColor} 0%, rgba(17, 29, 47, 0) 70%)`,
          filter: 'blur(28px)',
        }}
      />

      {/* Soft vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 58%, rgba(5, 10, 20, 0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
