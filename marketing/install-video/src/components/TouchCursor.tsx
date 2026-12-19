import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

type TouchCursorProps = {
  /** Frame when cursor starts gliding in */
  enterFrame: number;
  /** Frame when tap occurs */
  tapFrame: number;
  /** Frame when cursor fades out */
  exitFrame: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  accentColor?: string;
};

export const TouchCursor: React.FC<TouchCursorProps> = ({
  enterFrame,
  tapFrame,
  exitFrame,
  fromX,
  fromY,
  toX,
  toY,
  accentColor = '#38BDF8',
}) => {
  const frame = useCurrentFrame();

  if (frame < enterFrame || frame > exitFrame) {
    return null;
  }

  const moveEnd = tapFrame - 6;
  const moveProgress = interpolate(frame, [enterFrame, moveEnd], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const x = interpolate(moveProgress, [0, 1], [fromX, toX]);
  const y = interpolate(moveProgress, [0, 1], [fromY, toY]);

  const fadeIn = interpolate(frame, [enterFrame, enterFrame + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [exitFrame - 8, exitFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);

  // Press squash right on tapFrame
  const pressScale =
    frame >= tapFrame - 2 && frame <= tapFrame + 10
      ? interpolate(
          frame,
          [tapFrame - 2, tapFrame + 2, tapFrame + 10],
          [1, 0.78, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 1;

  // Expanding ripple rings after tapFrame
  const rippleProgress = interpolate(frame, [tapFrame, tapFrame + 20], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rippleScale = interpolate(rippleProgress, [0, 1], [0.55, 2.35]);
  const rippleOpacity = interpolate(rippleProgress, [0, 0.2, 1], [0, 0.9, 0]);

  const ripple2Progress = interpolate(frame, [tapFrame + 4, tapFrame + 24], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ripple2Scale = interpolate(ripple2Progress, [0, 1], [0.55, 2.8]);
  const ripple2Opacity = interpolate(ripple2Progress, [0, 0.2, 1], [0, 0.55, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 90,
        opacity,
      }}
    >
      {/* Primary ripple */}
      {frame >= tapFrame && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 72,
            height: 72,
            marginLeft: -36,
            marginTop: -36,
            borderRadius: '50%',
            border: `4px solid ${accentColor}`,
            boxShadow: `0 0 22px ${accentColor}`,
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
          }}
        />
      )}

      {/* Secondary ripple */}
      {frame >= tapFrame + 4 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 72,
            height: 72,
            marginLeft: -36,
            marginTop: -36,
            borderRadius: '50%',
            border: `3px solid #FFFFFF`,
            transform: `scale(${ripple2Scale})`,
            opacity: ripple2Opacity,
          }}
        />
      )}

      {/* Tactile fingertip circle */}
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.28)',
          border: `3.5px solid #FFFFFF`,
          boxShadow: `0 8px 26px rgba(0, 0, 0, 0.45), 0 0 24px ${accentColor}`,
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${pressScale})`,
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: '#FFFFFF',
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
      </div>
    </div>
  );
};
