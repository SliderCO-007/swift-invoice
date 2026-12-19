import React from 'react';
import { Audio } from '@remotion/media';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ANDROID_TIMING,
  AndroidInstallScene,
} from './scenes/AndroidInstallScene';
import { IntroScene } from './scenes/IntroScene';
import { IOS_TIMING, IosInstallScene } from './scenes/IosInstallScene';
import { OutroScene } from './scenes/OutroScene';
import { VIDEO_CONFIG } from './theme';

export const InstallTutorialVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const { intro, ios, android, outro } = VIDEO_CONFIG.scenes;
  const t = VIDEO_CONFIG.transitionFrames;

  // Absolute start frames of each scene (accounting for TransitionSeries overlap)
  const iosStart = intro - t;
  const androidStart = iosStart + ios - t;
  const outroStart = androidStart + android - t;

  const progressPct = Math.min(100, Math.max(0, (frame / durationInFrames) * 100));

  return (
    <AbsoluteFill style={{ backgroundColor: '#09111f' }}>
      {/* Visual Scenes */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={intro}>
          <IntroScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: t })}
        />

        <TransitionSeries.Sequence durationInFrames={ios}>
          <IosInstallScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: t })}
        />

        <TransitionSeries.Sequence durationInFrames={android}>
          <AndroidInstallScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: t })}
        />

        <TransitionSeries.Sequence durationInFrames={outro}>
          <OutroScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Global Bottom Progress Bar (Tutorial Visual Vocabulary) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 10,
          background: 'rgba(255, 255, 255, 0.08)',
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #38BDF8 0%, #2DD4BF 55%, #10B981 100%)',
            boxShadow: '0 0 18px rgba(56, 189, 248, 0.75)',
          }}
        />
      </div>

      {/* Synchronized Procedural UI Sound Effects */}
      {/* Intro pop */}
      <Sequence from={10} durationInFrames={20}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={52} durationInFrames={20}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.55} />
      </Sequence>

      {/* Transition Intro -> iOS */}
      <Sequence from={iosStart} durationInFrames={20}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      </Sequence>

      {/* iOS Step Taps & Chimes */}
      <Sequence from={iosStart + IOS_TIMING.tapShare} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={iosStart + IOS_TIMING.shareSheetOpen} durationInFrames={20}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.4} />
      </Sequence>
      <Sequence from={iosStart + IOS_TIMING.tapAddToHome} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={iosStart + IOS_TIMING.confirmDialogOpen} durationInFrames={15}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={iosStart + IOS_TIMING.tapAddConfirm} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={iosStart + IOS_TIMING.homeScreenShow + 4} durationInFrames={30}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.65} />
      </Sequence>

      {/* Transition iOS -> Android */}
      <Sequence from={androidStart} durationInFrames={20}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      </Sequence>

      {/* Android Step Taps & Chimes */}
      <Sequence from={androidStart + ANDROID_TIMING.tapMenu} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={androidStart + ANDROID_TIMING.menuOpen} durationInFrames={15}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={androidStart + ANDROID_TIMING.tapAddHome} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={androidStart + ANDROID_TIMING.installDialogOpen} durationInFrames={15}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={androidStart + ANDROID_TIMING.tapInstallConfirm} durationInFrames={15}>
        <Audio src={staticFile('sfx/tap.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={androidStart + ANDROID_TIMING.homeScreenShow + 4} durationInFrames={30}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.65} />
      </Sequence>

      {/* Outro celebratory chord */}
      <Sequence from={outroStart + 8} durationInFrames={45}>
        <Audio src={staticFile('sfx/outro.wav')} volume={0.65} />
      </Sequence>
    </AbsoluteFill>
  );
};
