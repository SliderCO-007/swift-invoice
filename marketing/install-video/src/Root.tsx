import React from 'react';
import { Composition } from 'remotion';
import { InstallTutorialVideo } from './InstallTutorialVideo';
import { TOTAL_DURATION_FRAMES, VIDEO_CONFIG } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ScanGoInstallGuide"
      component={InstallTutorialVideo}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={VIDEO_CONFIG.fps}
      width={VIDEO_CONFIG.width}
      height={VIDEO_CONFIG.height}
    />
  );
};
