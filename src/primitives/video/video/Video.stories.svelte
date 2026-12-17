<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import ArrowCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowCounterClockwiseIcon';

	import Video from './Video.svelte';
	import VideoControl from '#lib/primitives/video/control/VideoControl.svelte';
	import { VideoMenu } from '#lib/primitives/video/menu';
	import { VideoPlayer } from '#lib/primitives/video/player';
	import sampleVideo from '#lib/primitives/video/testing/sample-clip.webm?url';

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

	const { Story } = defineMeta({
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
</script>

<script lang="ts">
	let looping = $state(false);
	let quality = $state('720p');
	let brightness = $state(1);
	let subtitles = $state('Off');
	let subtitleSize = $state('Medium');

	function resetSettings(): void {
		looping = false;
		quality = '720p';
		subtitles = 'Off';
		subtitleSize = 'Medium';
		brightness = 1;
	}
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible();
		await expect(canvas.getByRole('slider', { name: 'Seek' })).toBeVisible();
	}}
>
	{#snippet template(args)}
		<div class="frame"><Video {...args} /></div>
	{/snippet}
</Story>

<Story name="Square, cropped" args={{ ratio: 1, fit: 'cover' }}>
	{#snippet template(args)}
		<div class="frame narrow"><Video {...args} /></div>
	{/snippet}
</Story>

<Story name="With settings" args={{ showSettings: true }}>
	{#snippet template(args)}
		<div class="frame"><Video {...args} /></div>
	{/snippet}
</Story>

<Story name="Custom speeds" args={{ showSettings: true, speeds: [1, 1.5, 2, 3] }}>
	{#snippet template(args)}
		<div class="frame"><Video {...args} /></div>
	{/snippet}
</Story>

<Story name="Without controls" args={{ showControls: false, loop: true, autoplay: true }}>
	{#snippet template(args)}
		<div class="frame"><Video {...args} /></div>
	{/snippet}
</Story>

<Story name="Custom controls and settings" parameters={{ controls: { disable: true } }}>
	{#snippet template(args)}
		<div class="frame">
			<Video
				src={args.src ?? undefined}
				muted={args.muted}
				loop={looping}
				aria-label="Product demo"
				style={`filter: brightness(${brightness})`}
			>
				{#snippet controls({ video })}
					<VideoControl
						aria-label="Back 5 seconds"
						onclick={() => video && (video.currentTime = Math.max(0, video.currentTime - 5))}
					>
						<ArrowCounterClockwiseIcon aria-hidden="true" />
					</VideoControl>
				{/snippet}
				{#snippet settings({ video })}
					<VideoMenu.Toggle bind:checked={looping}>Loop</VideoMenu.Toggle>
					<VideoMenu.Sub label="Quality" value={quality}>
						<VideoMenu.Group label="Quality" bind:value={quality}>
							<VideoMenu.Option value="Auto">Auto</VideoMenu.Option>
							<VideoMenu.Option value="1080p">1080p</VideoMenu.Option>
							<VideoMenu.Option value="720p">720p</VideoMenu.Option>
							<VideoMenu.Option value="480p">480p</VideoMenu.Option>
						</VideoMenu.Group>
					</VideoMenu.Sub>
					<VideoMenu.Sub label="Subtitles" value={subtitles}>
						<VideoMenu.Group label="Language" bind:value={subtitles}>
							<VideoMenu.Option value="Off">Off</VideoMenu.Option>
							<VideoMenu.Option value="English">English</VideoMenu.Option>
							<VideoMenu.Option value="Français">Français</VideoMenu.Option>
						</VideoMenu.Group>
						<VideoMenu.Sub label="Size" value={subtitleSize}>
							<VideoMenu.Group label="Size" bind:value={subtitleSize}>
								<VideoMenu.Option value="Small">Small</VideoMenu.Option>
								<VideoMenu.Option value="Medium">Medium</VideoMenu.Option>
								<VideoMenu.Option value="Large">Large</VideoMenu.Option>
							</VideoMenu.Group>
						</VideoMenu.Sub>
					</VideoMenu.Sub>
					<VideoMenu.Sub label="Brightness" value={`${Math.round(brightness * 100)}%`}>
						<VideoMenu.Slider
							label="Brightness"
							min={0.5}
							max={1.5}
							step={0.05}
							marks={[0.5, 1, 1.5]}
							format={(value) => `${Math.round(value * 100)}%`}
							bind:value={brightness}
						/>
					</VideoMenu.Sub>
					<VideoMenu.Item onselect={() => video?.requestPictureInPicture()}>
						Picture in picture
					</VideoMenu.Item>
					<VideoMenu.Item keepOpen onselect={resetSettings}>Reset settings</VideoMenu.Item>
				{/snippet}
			</Video>
		</div>
	{/snippet}
</Story>

<Story name="Controls without the video style" parameters={{ controls: { disable: true } }}>
	{#snippet template(args)}
		<div class="frame layout">
			<VideoPlayer.Root aria-label="Lecture" muted={args.muted}>
				{#snippet children(player)}
					<div class="picture">
						<VideoPlayer.Screen src={args.src ?? undefined} ratio="16 / 9" />
						<VideoPlayer.Feedback />
					</div>
					<VideoPlayer.Seek />
					<div class="bar">
						<VideoPlayer.Play />
						<VideoControl
							aria-label="Back 5 seconds"
							onclick={() => (player.currentTime = Math.max(0, player.currentTime - 5))}
						>
							<ArrowCounterClockwiseIcon aria-hidden="true" />
						</VideoControl>
						<VideoPlayer.Time />
						<span class="end"></span>
						<VideoPlayer.Sound />
						<VideoPlayer.Settings />
						<VideoPlayer.Fullscreen />
					</div>
				{/snippet}
			</VideoPlayer.Root>
		</div>
	{/snippet}
</Story>

<style>
	.frame {
		width: min(40rem, 90vw);
	}

	.layout,
	.picture {
		position: relative;
	}

	.layout {
		display: flex;
		flex-direction: column;
		gap: var(--gap-sm);
	}

	.picture {
		overflow: hidden;
		border: var(--border-thin);
		border-radius: var(--radius);
		background-color: var(--bg-canvas);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--gap-xs);
	}

	.end {
		margin-inline-start: auto;
	}

	.narrow {
		width: min(20rem, 90vw);
	}
</style>
