import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Video from '#lib/primitives/video/video/Video.svelte';
import sampleClip from '#lib/primitives/video/testing/sample-clip.webm?url';

/** The video element of the player. */
export const video = () => page.getByTestId('video').element() as HTMLVideoElement;

/** Renders a muted `Video` playing the sample clip. */
export const player = (props: Record<string, unknown> = {}) =>
	render(Video, {
		src: sampleClip,
		muted: true,
		'aria-label': 'Demo',
		'data-testid': 'video',
		...props
	});
