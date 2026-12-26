import { demo } from '#lib/testing/demo';
import { expect, within } from 'storybook/test';
import Video from '#lib/primitives/video/video/Video.svelte';
import sampleVideo from '#lib/primitives/video/testing/sample-clip.webm?url';
import preview from '../../../../.storybook/preview';
import VideoDefault from '#lib/primitives/video/video/stories/VideoDefault.svelte';
import VideoDefaultSource from '#lib/primitives/video/video/stories/VideoDefault.svelte?raw';
import VideoSquareCropped from '#lib/primitives/video/video/stories/VideoSquareCropped.svelte';
import VideoSquareCroppedSource from '#lib/primitives/video/video/stories/VideoSquareCropped.svelte?raw';
import VideoCustomControlsAndSettings from '#lib/primitives/video/video/stories/VideoCustomControlsAndSettings.svelte';
import VideoCustomControlsAndSettingsSource from '#lib/primitives/video/video/stories/VideoCustomControlsAndSettings.svelte?raw';
import VideoControlsWithoutTheVideoStyle from '#lib/primitives/video/video/stories/VideoControlsWithoutTheVideoStyle.svelte';
import VideoControlsWithoutTheVideoStyleSource from '#lib/primitives/video/video/stories/VideoControlsWithoutTheVideoStyle.svelte?raw';

const documentedProps = [
	'src',
	'poster',
	'aria-label',
	'ratio',
	'fit',
	'showControls',
	'showSettings',
	'speeds',
	'playbackRate',
	'muted',
	'loop',
	'autoplay',
	'preload',
	'controls',
	'settings'
];

const meta = preview.meta({
	title: 'Primitives/Video',
	component: Video,
	parameters: {
		controls: { include: documentedProps },
		docs: { controls: { include: documentedProps } }
	},
	argTypes: {
		ratio: { control: 'text', description: 'Aspect ratio of the picture, like `16 / 9` or `1`.' },
		fit: {
			control: 'select',
			options: ['contain', 'cover', 'fill', 'none', 'scale-down'],
			description: 'How the video fills the picture.'
		},
		showControls: { control: 'boolean', description: 'Shows the control bar.' },
		showSettings: {
			control: 'boolean',
			description:
				'Shows the settings button and menu. On by default when a `settings` snippet is given.'
		},
		speeds: { control: 'object', description: 'Speeds the playback speed slider snaps to.' },
		playbackRate: { control: 'number', description: 'Current playback speed.' },
		muted: { control: 'boolean' },
		loop: { control: 'boolean' },
		autoplay: { control: 'boolean' }
	},
	args: { src: sampleVideo, 'aria-label': 'Product demo', muted: true }
});

export const Default = meta.story({ ...demo(VideoDefault, VideoDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible();
	await expect(canvas.getByRole('slider', { name: 'Seek' })).toBeVisible();
});

export const SquareCropped = meta.story({
	name: 'Square, cropped',
	...demo(VideoSquareCropped, VideoSquareCroppedSource),
	args: { ratio: 1, fit: 'cover' }
});

export const WithSettings = meta.story({
	name: 'With settings',
	...demo(VideoDefault, VideoDefaultSource),
	args: { showSettings: true }
});

export const CustomSpeeds = meta.story({
	name: 'Custom speeds',
	...demo(VideoDefault, VideoDefaultSource),
	args: { showSettings: true, speeds: [1, 1.5, 2, 3] }
});

export const WithoutControls = meta.story({
	name: 'Without controls',
	...demo(VideoDefault, VideoDefaultSource),
	args: { showControls: false, loop: true, autoplay: true }
});

export const CustomControlsAndSettings = meta.story({
	name: 'Custom controls and settings',
	...demo(VideoCustomControlsAndSettings, VideoCustomControlsAndSettingsSource, {
		controls: { disable: true }
	})
});

export const ControlsWithoutTheVideoStyle = meta.story({
	name: 'Controls without the video style',
	...demo(VideoControlsWithoutTheVideoStyle, VideoControlsWithoutTheVideoStyleSource, {
		controls: { disable: true }
	})
});
