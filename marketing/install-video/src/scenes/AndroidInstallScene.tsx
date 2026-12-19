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
import {
  AndroidFrame,
  HomeScreenGrid,
  ScanGoMobileViewport,
} from '../components/PhoneFrames';
import { StepHeader } from '../components/StepHeader';
import { TouchCursor } from '../components/TouchCursor';
import { FONTS } from '../theme';

// Local frame timeline inside AndroidInstallScene (total = 405 frames = 13.5s)
export const ANDROID_TIMING = {
  tapMenu: 68,
  menuOpen: 102,
  tapAddHome: 188,
  installDialogOpen: 226,
  tapInstallConfirm: 288,
  homeScreenShow: 322,
};

const InstallPhoneSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M12 7v6" />
    <path d="M9.5 10.5L12 13l2.5-2.5" />
    <path d="M10 18h4" />
  </svg>
);

export const AndroidInstallScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneEnter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 130 },
  });
  const phoneY = interpolate(phoneEnter, [0, 1], [90, 0]);

  let activeStep = 1;
  let stepTitle = '1. Tap the ⋮ Menu in Chrome';
  let stepSubtitle = 'Open scangoinvoice.com in Chrome, then tap ⋮ top right';
  let captionChangeFrame = 0;

  if (frame >= ANDROID_TIMING.homeScreenShow) {
    activeStep = 4;
    stepTitle = 'Installed on Android!';
    stepSubtitle = 'ScanGo sits right on your Home Screen for 1-tap launch';
    captionChangeFrame = ANDROID_TIMING.homeScreenShow;
  } else if (frame >= ANDROID_TIMING.installDialogOpen) {
    activeStep = 3;
    stepTitle = '3. Tap "Install" to Confirm';
    stepSubtitle = 'Confirm the quick install prompt — takes 1 second';
    captionChangeFrame = ANDROID_TIMING.installDialogOpen;
  } else if (frame >= ANDROID_TIMING.menuOpen) {
    activeStep = 2;
    stepTitle = '2. Tap "Add to Home screen"';
    stepSubtitle = 'Select Add to Home screen (or Install app) in the menu';
    captionChangeFrame = ANDROID_TIMING.menuOpen;
  }

  // Chrome 3-dot dropdown animation
  const menuSpring = spring({
    frame: Math.max(0, frame - ANDROID_TIMING.menuOpen),
    fps,
    config: { damping: 18, stiffness: 210 },
  });
  const menuVisible =
    frame >= ANDROID_TIMING.menuOpen && frame < ANDROID_TIMING.installDialogOpen + 6;

  // Material You Install Dialog animation
  const dialogSpring = spring({
    frame: Math.max(0, frame - ANDROID_TIMING.installDialogOpen),
    fps,
    config: { damping: 18, stiffness: 200 },
  });
  const dialogVisible =
    frame >= ANDROID_TIMING.installDialogOpen &&
    frame < ANDROID_TIMING.homeScreenShow + 8;

  // Home Screen Payoff
  const homeFade = interpolate(
    frame,
    [ANDROID_TIMING.homeScreenShow, ANDROID_TIMING.homeScreenShow + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const homeIconScale = spring({
    frame: Math.max(0, frame - (ANDROID_TIMING.homeScreenShow + 8)),
    fps,
    config: { damping: 9, stiffness: 180 },
  });
  const homeIconGlow = 0.55 + Math.sin(frame / 6) * 0.35;

  const pulse = 0.6 + Math.sin(frame / 5) * 0.4;

  const dialogDim =
    frame >= ANDROID_TIMING.installDialogOpen && frame < ANDROID_TIMING.homeScreenShow
      ? interpolate(
          frame,
          [ANDROID_TIMING.installDialogOpen, ANDROID_TIMING.installDialogOpen + 12],
          [0, 0.62],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  return (
    <AbsoluteFill>
      <Background accent="emerald" />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 62,
        }}
      >
        <StepHeader
          platform="android"
          activeStep={activeStep}
          stepTitle={stepTitle}
          stepSubtitle={stepSubtitle}
          captionChangeFrame={captionChangeFrame}
        />

        <div
          style={{
            transform: `translateY(${phoneY}px) scale(1.06)`,
            transformOrigin: 'center bottom',
            opacity: phoneEnter,
          }}
        >
          <AndroidFrame>
            {/* Chrome Top Address Bar (y = 58..146) */}
            <div
              style={{
                position: 'absolute',
                top: 58,
                left: 0,
                right: 0,
                height: 88,
                background: '#1e2430',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '0 14px 0 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                zIndex: 18,
              }}
            >
              {/* URL Pill */}
              <div
                style={{
                  flex: 1,
                  height: 56,
                  borderRadius: 999,
                  background: '#2b3242',
                  padding: '0 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="#10B981">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z" />
                </svg>
                <span
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 22,
                    fontWeight: 500,
                    color: '#F8FAFC',
                  }}
                >
                  scangoinvoice.com
                </span>
              </div>

              {/* Tab Counter */}
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  border: '2.5px solid #94A3B8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.body,
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#CBD5E1',
                }}
              >
                1
              </div>

              {/* TARGET: Three-dot menu ⋮ (centered at x=562, y=102) */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background:
                    frame < ANDROID_TIMING.menuOpen
                      ? 'rgba(16, 185, 129, 0.24)'
                      : 'transparent',
                  border:
                    frame < ANDROID_TIMING.menuOpen
                      ? `2.5px solid rgba(45, 212, 191, ${pulse})`
                      : '2.5px solid transparent',
                  boxShadow:
                    frame < ANDROID_TIMING.menuOpen
                      ? `0 0 28px rgba(16, 185, 129, ${pulse * 0.9})`
                      : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                {[0, 1, 2].map((dot) => (
                  <div
                    key={dot}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background:
                        frame < ANDROID_TIMING.menuOpen ? '#2DD4BF' : '#E2E8F0',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Real ScanGo Mobile Dashboard below Chrome bar */}
            <ScanGoMobileViewport topPadding={146} bottomPadding={0} />

            {/* STEP 2: Authentic Chrome Dropdown Menu */}
            {menuVisible && (
              <div
                style={{
                  position: 'absolute',
                  top: 72,
                  right: 18,
                  width: 422,
                  borderRadius: 24,
                  background: '#222834',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  boxShadow: '0 26px 64px rgba(0, 0, 0, 0.72)',
                  transformOrigin: 'top right',
                  transform: `scale(${interpolate(menuSpring, [0, 1], [0.75, 1])})`,
                  opacity: menuSpring,
                  zIndex: 26,
                  overflow: 'hidden',
                }}
              >
                {/* Top quick-action icons row */}
                <div
                  style={{
                    height: 76,
                    padding: '0 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#94A3B8',
                    fontSize: 26,
                  }}
                >
                  <span>→</span>
                  <span>☆</span>
                  <span>↓</span>
                  <span>ⓘ</span>
                  <span>↻</span>
                </div>

                {/* Standard menu rows above */}
                {['New tab', 'Share...', 'Find in page'].map((item) => (
                  <div
                    key={item}
                    style={{
                      height: 72,
                      padding: '0 26px',
                      display: 'flex',
                      alignItems: 'center',
                      fontFamily: FONTS.body,
                      fontSize: 23,
                      fontWeight: 500,
                      color: '#CBD5E1',
                      opacity: 0.76,
                    }}
                  >
                    {item}
                  </div>
                ))}

                {/* HIGHLIGHTED TARGET: Add to Home screen / Install app */}
                <div
                  style={{
                    margin: '6px 12px',
                    height: 92,
                    padding: '0 18px',
                    borderRadius: 18,
                    background:
                      'linear-gradient(90deg, rgba(16, 185, 129, 0.26), rgba(56, 189, 248, 0.18))',
                    border: `3px solid rgba(45, 212, 191, ${0.65 + pulse * 0.35})`,
                    boxShadow: `0 0 30px rgba(16, 185, 129, ${pulse * 0.55})`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <InstallPhoneSvg color="#2DD4BF" />
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.heading,
                        fontSize: 24,
                        fontWeight: 700,
                        color: '#FFFFFF',
                        lineHeight: 1.2,
                      }}
                    >
                      Add to Home screen
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: 17,
                        color: '#A7F3D0',
                        marginTop: 2,
                      }}
                    >
                      or &ldquo;Install app&rdquo;
                    </div>
                  </div>
                </div>

                {/* Standard menu rows below */}
                {['Desktop site', 'Settings'].map((item) => (
                  <div
                    key={item}
                    style={{
                      height: 70,
                      padding: '0 26px',
                      display: 'flex',
                      alignItems: 'center',
                      fontFamily: FONTS.body,
                      fontSize: 23,
                      fontWeight: 500,
                      color: '#94A3B8',
                      opacity: 0.68,
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            )}

            {/* Backdrop Dim for Install Modal */}
            {dialogDim > 0 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `rgba(2, 6, 23, ${dialogDim})`,
                  zIndex: 28,
                }}
              />
            )}

            {/* STEP 3: Authentic Material You "Install app" Dialog */}
            {dialogVisible && (
              <div
                style={{
                  position: 'absolute',
                  left: 46,
                  right: 46,
                  top: 430,
                  height: 368,
                  borderRadius: 34,
                  background: '#232a38',
                  border: '1.5px solid rgba(255, 255, 255, 0.16)',
                  boxShadow: '0 32px 84px rgba(0, 0, 0, 0.78)',
                  padding: '34px 32px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transform: `scale(${interpolate(dialogSpring, [0, 1], [0.85, 1])})`,
                  opacity: dialogSpring,
                  zIndex: 32,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.heading,
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  Install app
                </div>

                {/* App Identity Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 22,
                    padding: '18px 20px',
                    borderRadius: 22,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <Img
                    src={staticFile('apple-touch-icon.png')}
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: 20,
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.heading,
                        fontSize: 26,
                        fontWeight: 700,
                        color: '#FFFFFF',
                      }}
                    >
                      ScanGo Invoice
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: 20,
                        color: '#94A3B8',
                        marginTop: 4,
                      }}
                    >
                      scangoinvoice.com
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: 24,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.heading,
                      fontSize: 23,
                      fontWeight: 600,
                      color: '#94A3B8',
                      padding: '12px 18px',
                    }}
                  >
                    Cancel
                  </span>

                  {/* TARGET: Install Pill Button (centered at x=454, y=738) */}
                  <div
                    style={{
                      width: 152,
                      height: 60,
                      borderRadius: 999,
                      background: 'linear-gradient(135deg, #2DD4BF, #10B981)',
                      color: '#052e23',
                      fontFamily: FONTS.heading,
                      fontSize: 25,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 0 32px rgba(16, 185, 129, ${0.55 + pulse * 0.45})`,
                      border: '2px solid #FFFFFF',
                    }}
                  >
                    Install
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 PAYOFF: Android Home Screen */}
            {frame >= ANDROID_TIMING.homeScreenShow && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: homeFade,
                  zIndex: 36,
                }}
              >
                <HomeScreenGrid
                  platform="android"
                  iconScale={homeIconScale}
                  iconGlow={homeIconGlow}
                  badgeText="✓ Installed on Android!"
                  toastText="Added ScanGo to Home screen"
                />
              </div>
            )}

            {/* Animated Touch Cursors */}
            {/* Tap 1: Chrome 3-dot menu top right */}
            <TouchCursor
              enterFrame={30}
              tapFrame={ANDROID_TIMING.tapMenu}
              exitFrame={98}
              fromX={370}
              fromY={350}
              toX={560}
              toY={102}
              accentColor="#2DD4BF"
            />

            {/* Tap 2: Add to Home screen in Chrome menu */}
            <TouchCursor
              enterFrame={148}
              tapFrame={ANDROID_TIMING.tapAddHome}
              exitFrame={222}
              fromX={520}
              fromY={180}
              toX={494}
              toY={416}
              accentColor="#2DD4BF"
            />

            {/* Tap 3: Material You "Install" button */}
            <TouchCursor
              enterFrame={252}
              tapFrame={ANDROID_TIMING.tapInstallConfirm}
              exitFrame={320}
              fromX={280}
              fromY={560}
              toX={448}
              toY={740}
              accentColor="#2DD4BF"
            />
          </AndroidFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
