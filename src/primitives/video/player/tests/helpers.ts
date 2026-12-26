import { page } from 'vitest/browser';

/** The video element of the player. */
export const video = () => page.getByTestId('video').element() as HTMLVideoElement;
