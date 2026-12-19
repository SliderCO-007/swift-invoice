import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Background } from '../components/Background';
import {
  HomeScreenGrid,
  IPhoneFrame,
  ScanGoMobileViewport,
} from '../components/PhoneFrames';
import { StepHeader } from '../components/StepHeader';
import { TouchCursor } from '../components/TouchCursor';
import { COLORS, FONTS } from '../theme';

// Local frame timeline inside IosInstallScene (total = 435 frames = 14.5s)
export const IOS_TIMING = {
  tapShare: 72,
  shareSheetOpen: 108,
  tapAddToHome: 212,
  confirmDialogOpen: 252,
  tapAddConfirm: 318,
  homeScreenShow: 352,
};

const ShareIconSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12" />
    <path d="M8 7l4-4 4 4" />
    <path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
  </svg>
);

const PlusSquareSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M12 8v8" />
    <path d="M8 12h8" />
  </svg>
);

export const IosInstallScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phone entrance
  const phoneEnter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 130 },
  });
  const phoneY = interpolate(phoneEnter, [0, 1], [90, 0]);

  // Determine current step caption
  let activeStep = 1;
  let stepTitle = '1. Tap the Share Button';
  let stepSubtitle = 'Open scangoinvoice.com in Safari, then tap Share below';
  let captionChangeFrame = 0;

  if (frame >= IOS_TIMING.homeScreenShow) {
    activeStep = 4;
    stepTitle = 'Installed on Your iPhone!';
    stepSubtitle = 'Launch ScanGo Invoice anytime in 1 tap from your Home Screen';
    captionChangeFrame = IOS_TIMING.homeScreenShow;
  } else if (frame >= IOS_TIMING.confirmDialogOpen) {
    activeStep = 3;
    stepTitle = '3. Tap "Add" to Confirm';
    stepSubtitle = 'Confirm the app name and tap Add in the top right';
    captionChangeFrame = IOS_TIMING.confirmDialogOpen;
  } else if (frame >= IOS_TIMING.shareSheetOpen) {
    activeStep = 2;
    stepTitle = '2. Tap "Add to Home Screen"';
    stepSubtitle = 'Scroll down the Safari share sheet and select Add to Home Screen';
    captionChangeFrame = IOS_TIMING.shareSheetOpen;
  }

  // Share sheet animation (frames 108 -> 252)
  const shareSheetSlide = spring({
    frame: Math.max(0, frame - IOS_TIMING.shareSheetOpen),
    fps,
    config: { damping: 22, stiffness: 170 },
  });
  const shareSheetVisible =
    frame >= IOS_TIMING.shareSheetOpen && frame < IOS_TIMING.confirmDialogOpen + 10;
  const shareSheetY = interpolate(shareSheetSlide, [0, 1], [960, 0]);

  // Smooth scroll inside Share Sheet so "Add to Home Screen" glides into prime focus
  const sheetScrollY = interpolate(
    frame,
    [IOS_TIMING.shareSheetOpen + 26, IOS_TIMING.shareSheetOpen + 62],
    [0, -68],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // Confirm Dialog animation (frames 252 -> 352)
  const confirmSlide = spring({
    frame: Math.max(0, frame - IOS_TIMING.confirmDialogOpen),
    fps,
    config: { damping: 22, stiffness: 180 },
  });
  const confirmVisible =
    frame >= IOS_TIMING.confirmDialogOpen && frame < IOS_TIMING.homeScreenShow + 8;
  const confirmY = interpolate(confirmSlide, [0, 1], [1080, 0]);

  // Home Screen payoff (frames 352 -> 435)
  const homeFade = interpolate(
    frame,
    [IOS_TIMING.homeScreenShow, IOS_TIMING.homeScreenShow + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const homeIconScale = spring({
    frame: Math.max(0, frame - (IOS_TIMING.homeScreenShow + 8)),
    fps,
    config: { damping: 9, stiffness: 180 },
  });
  const homeIconGlow = 0.55 + Math.sin(frame / 6) * 0.35;

  // Focus pulse for interactive targets
  const pulse = 0.6 + Math.sin(frame / 5) * 0.4;

  // Subtle backdrop dim when sheets are open
  const backdropDim =
    frame >= IOS_TIMING.shareSheetOpen && frame < IOS_TIMING.homeScreenShow
      ? interpolate(
          frame,
          [IOS_TIMING.shareSheetOpen, IOS_TIMING.shareSheetOpen + 14],
          [0, 0.52],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  return (
    <AbsoluteFill>
      <Background accent="blue" />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 62,
        }}
      >
        {/* Top Step Header + Caption */}
        <StepHeader
          platform="ios"
          activeStep={activeStep}
          stepTitle={stepTitle}
          stepSubtitle={stepSubtitle}
          captionChangeFrame={captionChangeFrame}
        />

        {/* Center iPhone Mockup */}
        <div
          style={{
            transform: `translateY(${phoneY}px) scale(1.06)`,
            transformOrigin: 'center bottom',
            opacity: phoneEnter,
          }}
        >
          <IPhoneFrame>
            {/* Base Layer: Real ScanGo Invoice Mobile Dashboard inside Safari */}
            <ScanGoMobileViewport topPadding={66} bottomPadding={168} />

            {/* Safari Bottom Chrome (URL Bar + Action Toolbar) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 168,
                background: 'rgba(18, 24, 38, 0.96)',
                borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                padding: '12px 24px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                zIndex: 15,
              }}
            >
              {/* URL Pill */}
              <div
                style={{
                  height: 54,
                  borderRadius: 16,
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '0 20px',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#94A3B8">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z" />
                </svg>
                <span
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 22,
                    fontWeight: 600,
                    color: '#F8FAFC',
                  }}
                >
                  scangoinvoice.com
                </span>
              </div>

              {/* Safari Action Toolbar (5 equal columns so Share is dead-center at x=300) */}
              <div
                style={{
                  height: 62,
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ color: '#64748B', fontSize: 32, fontWeight: 300 }}>‹</span>
                </div>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ color: '#475569', fontSize: 32, fontWeight: 300 }}>›</span>
                </div>

                {/* Target: Share Button (exact center x=300, y=1194) */}
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <div
                    style={{
                      position: 'relative',
                      width: 68,
                      height: 58,
                      borderRadius: 16,
                      background:
                        frame < IOS_TIMING.shareSheetOpen
                          ? 'rgba(56, 189, 248, 0.22)'
                          : 'transparent',
                      border:
                        frame < IOS_TIMING.shareSheetOpen
                          ? `2.5px solid rgba(56, 189, 248, ${pulse})`
                          : '2.5px solid transparent',
                      boxShadow:
                        frame < IOS_TIMING.shareSheetOpen
                          ? `0 0 28px rgba(56, 189, 248, ${pulse * 0.85})`
                          : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ShareIconSvg color="#38BDF8" />
                  </div>
                </div>

                {/* Bookmarks icon */}
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.9">
                    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                  </svg>
                </div>

                {/* Tabs icon */}
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.9">
                    <rect x="4" y="4" width="12" height="12" rx="2" />
                    <path d="M8 20h10a2 2 0 002-2V8" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Dimmed Backdrop */}
            {backdropDim > 0 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `rgba(2, 6, 23, ${backdropDim})`,
                  zIndex: 20,
                }}
              />
            )}

            {/* STEP 2: Authentic iOS Dark Share Sheet */}
            {shareSheetVisible && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 920,
                  borderRadius: '38px 38px 0 0',
                  background: '#1c1f26',
                  borderTop: '1px solid rgba(255, 255, 255, 0.14)',
                  boxShadow: '0 -24px 64px rgba(0, 0, 0, 0.65)',
                  transform: `translateY(${shareSheetY}px)`,
                  zIndex: 25,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Grabber */}
                <div
                  style={{
                    width: 66,
                    height: 7,
                    borderRadius: 999,
                    background: 'rgba(255, 255, 255, 0.28)',
                    margin: '14px auto 10px',
                    flexShrink: 0,
                  }}
                />

                {/* Sheet Header */}
                <div
                  style={{
                    padding: '8px 26px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Img
                      src={staticFile('apple-touch-icon.png')}
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 15,
                        border: '1px solid rgba(255,255,255,0.16)',
                      }}
                    />
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.heading,
                          fontSize: 24,
                          fontWeight: 700,
                          color: '#FFFFFF',
                        }}
                      >
                        ScanGo Invoice
                      </div>
                      <div
                        style={{
                          fontFamily: FONTS.body,
                          fontSize: 19,
                          color: '#94A3B8',
                        }}
                      >
                        scangoinvoice.com
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.12)',
                      color: '#CBD5E1',
                      fontSize: 24,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ×
                  </div>
                </div>

                {/* Scrollable Body */}
                <div
                  style={{
                    flex: 1,
                    overflow: 'hidden',
                    padding: '22px 24px',
                  }}
                >
                  <div style={{ transform: `translateY(${sheetScrollY}px)` }}>
                    {/* Quick Share Apps Row */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 26,
                        padding: '0 8px',
                      }}
                    >
                      {[
                        { label: 'AirDrop', bg: '#0ea5e9', icon: '◎' },
                        { label: 'Messages', bg: '#22c55e', icon: '💬' },
                        { label: 'Mail', bg: '#3b82f6', icon: '✉' },
                        { label: 'Notes', bg: '#eab308', icon: '≡' },
                      ].map((item) => (
                        <div
                          key={item.label}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                            opacity: 0.72,
                          }}
                        >
                          <div
                            style={{
                              width: 82,
                              height: 82,
                              borderRadius: 20,
                              background: item.bg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 34,
                              color: '#FFFFFF',
                            }}
                          >
                            {item.icon}
                          </div>
                          <span
                            style={{
                              fontFamily: FONTS.body,
                              fontSize: 17,
                              color: '#CBD5E1',
                            }}
                          >
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Action List Group */}
                    <div
                      style={{
                        borderRadius: 22,
                        background: '#2a2e39',
                        overflow: 'hidden',
                      }}
                    >
                      {['Copy Link', 'Add to Reading List', 'Add Bookmark'].map(
                        (action, i) => (
                          <div
                            key={action}
                            style={{
                              height: 76,
                              padding: '0 24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderBottom:
                                i < 2 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                              color: '#CBD5E1',
                              fontFamily: FONTS.body,
                              fontSize: 24,
                              fontWeight: 500,
                              opacity: 0.72,
                            }}
                          >
                            <span>{action}</span>
                            <span style={{ fontSize: 24, color: '#94A3B8' }}>
                              {i === 0 ? '❐' : i === 1 ? '👓' : '☆'}
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* HIGHLIGHTED TARGET: Add to Home Screen */}
                    <div
                      style={{
                        marginTop: 18,
                        height: 92,
                        padding: '0 24px',
                        borderRadius: 22,
                        background:
                          'linear-gradient(90deg, rgba(56, 189, 248, 0.24), rgba(16, 185, 129, 0.2))',
                        border: `3px solid rgba(56, 189, 248, ${0.65 + pulse * 0.35})`,
                        boxShadow: `0 0 34px rgba(56, 189, 248, ${pulse * 0.55})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONTS.heading,
                          fontSize: 27,
                          fontWeight: 700,
                          color: '#FFFFFF',
                        }}
                      >
                        Add to Home Screen
                      </span>
                      <PlusSquareSvg color="#38BDF8" />
                    </div>

                    {/* Secondary item below */}
                    <div
                      style={{
                        marginTop: 16,
                        height: 76,
                        padding: '0 24px',
                        borderRadius: 22,
                        background: '#2a2e39',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        color: '#94A3B8',
                        fontFamily: FONTS.body,
                        fontSize: 23,
                        opacity: 0.65,
                      }}
                    >
                      <span>Add to Favorites</span>
                      <span>★</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Authentic iOS "Add to Home Screen" Confirmation Modal */}
            {confirmVisible && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 175,
                  bottom: 0,
                  borderRadius: '38px 38px 0 0',
                  background: '#1a1e26',
                  borderTop: '1px solid rgba(255, 255, 255, 0.16)',
                  boxShadow: '0 -24px 70px rgba(0, 0, 0, 0.72)',
                  transform: `translateY(${confirmY}px)`,
                  zIndex: 30,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Modal Header Bar */}
                <div
                  style={{
                    height: 96,
                    padding: '0 26px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.body,
                      fontSize: 23,
                      fontWeight: 500,
                      color: '#94A3B8',
                    }}
                  >
                    Cancel
                  </span>

                  <span
                    style={{
                      fontFamily: FONTS.heading,
                      fontSize: 24,
                      fontWeight: 700,
                      color: '#FFFFFF',
                    }}
                  >
                    Add to Home Screen
                  </span>

                  {/* TARGET: Top-Right "Add" Button (centered at x=530, y=223) */}
                  <div
                    style={{
                      padding: '10px 24px',
                      borderRadius: 999,
                      background: 'linear-gradient(135deg, #38BDF8, #0284C7)',
                      color: '#FFFFFF',
                      fontFamily: FONTS.heading,
                      fontSize: 24,
                      fontWeight: 700,
                      boxShadow: `0 0 30px rgba(56, 189, 248, ${0.55 + pulse * 0.45})`,
                      border: '2px solid #FFFFFF',
                    }}
                  >
                    Add
                  </div>
                </div>

                {/* App Preview Card */}
                <div style={{ padding: '36px 26px' }}>
                  <div
                    style={{
                      padding: '26px',
                      borderRadius: 24,
                      background: '#272c38',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 22,
                    }}
                  >
                    <Img
                      src={staticFile('apple-touch-icon.png')}
                      style={{
                        width: 96,
                        height: 96,
                        borderRadius: 22,
                        border: '2px solid rgba(255, 255, 255, 0.22)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontFamily: FONTS.heading,
                          fontSize: 28,
                          fontWeight: 700,
                          color: '#FFFFFF',
                          paddingBottom: 10,
                          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
                        }}
                      >
                        ScanGo Invoice
                      </div>
                      <div
                        style={{
                          marginTop: 10,
                          fontFamily: FONTS.body,
                          fontSize: 20,
                          color: '#94A3B8',
                        }}
                      >
                        https://scangoinvoice.com
                      </div>
                    </div>
                  </div>

                  {/* Open as Web App Toggle */}
                  <div
                    style={{
                      marginTop: 26,
                      padding: '22px 26px',
                      borderRadius: 22,
                      background: '#272c38',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: 23,
                        fontWeight: 500,
                        color: '#F1F5F9',
                      }}
                    >
                      Open as Web App
                    </span>
                    <div
                      style={{
                        width: 72,
                        height: 42,
                        borderRadius: 999,
                        background: '#10B981',
                        padding: 4,
                        display: 'flex',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                        }}
                      />
                    </div>
                  </div>

                  <p
                    style={{
                      marginTop: 20,
                      padding: '0 8px',
                      fontFamily: FONTS.body,
                      fontSize: 19,
                      lineHeight: 1.45,
                      color: '#94A3B8',
                    }}
                  >
                    An icon will be added to your Home Screen so you can quickly access
                    ScanGo Invoice like any native app.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 4 PAYOFF: iOS Home Screen */}
            {frame >= IOS_TIMING.homeScreenShow && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: homeFade,
                  zIndex: 35,
                }}
              >
                <HomeScreenGrid
                  platform="ios"
                  iconScale={homeIconScale}
                  iconGlow={homeIconGlow}
                  badgeText="✓ Added to iPhone Home Screen!"
                />
              </div>
            )}

            {/* Animated Touch Cursors */}
            {/* Tap 1: Safari Share Button */}
            <TouchCursor
              enterFrame={34}
              tapFrame={IOS_TIMING.tapShare}
              exitFrame={104}
              fromX={450}
              fromY={980}
              toX={300}
              toY={1196}
              accentColor="#38BDF8"
            />

            {/* Tap 2: Add to Home Screen row inside Share Sheet */}
            <TouchCursor
              enterFrame={172}
              tapFrame={IOS_TIMING.tapAddToHome}
              exitFrame={248}
              fromX={480}
              fromY={1040}
              toX={422}
              toY={840}
              accentColor="#38BDF8"
            />

            {/* Tap 3: Top-right "Add" confirmation button */}
            <TouchCursor
              enterFrame={280}
              tapFrame={IOS_TIMING.tapAddConfirm}
              exitFrame={350}
              fromX={330}
              fromY={520}
              toX={526}
              toY={223}
              accentColor="#2DD4BF"
            />
          </IPhoneFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
