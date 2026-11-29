import React from 'react';
import { Composition } from 'remotion';
import { PaperPlaneHeistScene, DURATION_IN_FRAMES, FPS } from './PaperPlaneHeistScene';

export const RemotionRoot: React.FC = () => {
  return (
      <Composition
            id="PaperPlaneHeist"
                  component={PaperPlaneHeistScene}
                        durationInFrames={DURATION_IN_FRAMES}
                              fps={FPS}
                                    width={1080}
                                          height={1920}
                                              />
                                                );
                                                };
                                                