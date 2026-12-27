import { demo } from '#lib/testing/story/demo';
import { expect, within } from 'storybook/test';
import Video from '#lib/primitives/video/Video.svelte';
import sampleVideo from '#lib/testing/story/sample-clip.webm?url';
import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
import { VideoMenu } from '#lib/primitives/video/menu';
import { VideoPlayer } from '#lib/primitives/video/player';
import preview from '../../../.storybook/preview';
import VideoUsage from '#lib/primitives/video/stories/VideoUsage.svelte';
import VideoUsageSource from '#lib/primitives/video/stories/VideoUsage.svelte?raw';
import VideoSquareCropped from '#lib/primitives/video/stories/VideoSquareCropped.svelte';
import VideoSquareCroppedSource from '#lib/primitives/video/stories/VideoSquareCropped.svelte?raw';
import VideoControlsWithoutTheVideoStyle from '#lib/primitives/video/stories/VideoControlsWithoutTheVideoStyle.svelte';
import VideoControlsWithoutTheVideoStyleSource from '#lib/primitives/video/stories/VideoControlsWithoutTheVideoStyle.svelte?raw';
import VideoShowcase from '#lib/primitives/video/stories/VideoShowcase.svelte';
import VideoShowcaseSource from '#lib/primitives/video/stories/VideoShowcase.svelte?raw';
import VideoCustomControlsAndSettings from '#lib/primitives/video/stories/VideoCustomControlsAndSettings.svelte';
import VideoCustomControlsAndSettingsSource from '#lib/primitives/video/stories/VideoCustomControlsAndSettings.svelte?raw';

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

const documentedPartProps = [
	'label',
	'value',
	'checked',
	'disabled',
	'onselect',
	'keepOpen',
	'min',
	'max',
	'step',
	'format',
	'stops',
	'marks',
	'formatMark',
	'shortcuts',
	'player',
	'messages',
	'togglesOnClick',
	'ref',
	'children'
];

const includedProps = [...documentedProps, ...documentedPartProps];

const meta = preview.meta({
	title: 'Primitives/Video',
	subcomponents: {
		VideoControl,
		'VideoMenu.Item': VideoMenu.Item,
		'VideoMenu.Sub': VideoMenu.Sub,
		'VideoMenu.Group': VideoMenu.Group,
		'VideoMenu.Option': VideoMenu.Option,
		'VideoMenu.Toggle': VideoMenu.Toggle,
		'VideoMenu.Slider': VideoMenu.Slider,
		'VideoPlayer.Root': VideoPlayer.Root,
		'VideoPlayer.Screen': VideoPlayer.Screen,
		'VideoPlayer.Play': VideoPlayer.Play,
		'VideoPlayer.Time': VideoPlayer.Time,
		'VideoPlayer.Seek': VideoPlayer.Seek,
		'VideoPlayer.Sound': VideoPlayer.Sound,
		'VideoPlayer.Settings': VideoPlayer.Settings,
		'VideoPlayer.Fullscreen': VideoPlayer.Fullscreen,
		'VideoPlayer.Feedback': VideoPlayer.Feedback
	},
	component: Video,
	parameters: {
		controls: { include: includedProps },
		docs: { controls: { include: includedProps } }
	},
	argTypes: {
		src: { description: 'URL of the video file.' },
		'aria-label': { description: 'Accessible name of the video.' },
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
		loop: {
			control: 'boolean',
			description: 'Starts over when the video ends. Defaults to `false`.'
		},
		autoplay: {
			control: 'boolean',
			description:
				'Plays as soon as it can. Browsers only allow it when muted. Defaults to `false`.'
		}
	},
	args: { src: sampleVideo, 'aria-label': 'Product demo', muted: true }
});

export const Showcase = meta.story({
	...demo(VideoShowcase, VideoShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(VideoUsage, VideoUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible();
	await expect(canvas.getByRole('slider', { name: 'Seek' })).toBeVisible();
});

export const WithSettings = meta.story({
	name: 'With settings',
	...demo(VideoUsage, VideoUsageSource),
	args: { showSettings: true }
});

export const CustomSpeeds = meta.story({
	name: 'Custom speeds',
	...demo(VideoUsage, VideoUsageSource),
	args: { showSettings: true, speeds: [1, 1.5, 2, 3] }
});

export const WithoutControls = meta.story({
	name: 'Without controls',
	...demo(VideoUsage, VideoUsageSource),
	args: { showControls: false, loop: true, autoplay: true }
});

export const SquareCropped = meta.story({
	name: 'Square, cropped',
	...demo(VideoSquareCropped, VideoSquareCroppedSource),
	args: { ratio: 1, fit: 'cover' }
});

export const ControlsWithoutTheVideoStyle = meta.story({
	name: 'Controls without the video style',
	...demo(VideoControlsWithoutTheVideoStyle, VideoControlsWithoutTheVideoStyleSource, {
		controls: { disable: true }
	})
});

export const CustomControlsAndSettings = meta.story({
	name: 'Custom controls and settings',
	...demo(VideoCustomControlsAndSettings, VideoCustomControlsAndSettingsSource, {
		controls: { disable: true }
	})
});
