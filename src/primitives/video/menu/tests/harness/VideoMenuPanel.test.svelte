<script lang="ts">
	import VideoMenuNavProbe from './VideoMenuNavProbe.test.svelte';
	import VideoMenuPanel from '#lib/primitives/video/menu/VideoMenuPanel.svelte';
	import { VideoMenu } from '#lib/primitives/video/menu/index';

	let {
		dir = 'ltr',
		grouped = false,
		edge
	}: { dir?: 'ltr' | 'rtl'; grouped?: boolean; edge?: string } = $props();

	let open = $state(true);
	let closes = $state<boolean[]>([]);
	let flat = $state('a');
	let fine = $state(0.5);
	let zero = $state(1);
	let single = $state(2);
	let loose = $state(3);
	let plain = $state(0);
</script>

<button type="button" onclick={() => (open = !open)}>Toggle panel</button>
<button
	type="button"
	onclick={() => {
		open = true;
		queueMicrotask(() => (open = false));
	}}
>
	Open and close
</button>

<div {dir} role={grouped ? 'group' : undefined} aria-label={grouped ? 'Frame' : undefined}>
	<div
		style:position="relative"
		style:width="400px"
		style:margin-top="520px"
		style:--video-menu-edge={edge}
	>
		<VideoMenuPanel
			id="panel"
			label="Menu"
			{open}
			onclose={(restoreFocus) => {
				closes = [...closes, restoreFocus];
				open = false;
			}}
		>
			<VideoMenu.Item onselect={() => (plain += 1)}>Plain</VideoMenu.Item>
			<VideoMenu.Item disabled>Disabled</VideoMenu.Item>
			<VideoMenu.Group label="Flat" bind:value={flat}>
				<VideoMenu.Option value="a">Option A</VideoMenu.Option>
				<VideoMenu.Option value="b">Option B</VideoMenu.Option>
			</VideoMenu.Group>
			<VideoMenu.Slider
				label="Fine"
				min={0}
				max={1}
				step={0.1}
				marks={[0, 0.5, 1]}
				format={(value) => `${Math.round(value * 100)}%`}
				formatMark={(value) => `m${value}`}
				bind:value={fine}
			/>
			<VideoMenu.Slider label="Zero" min={1} max={1} marks={[1]} bind:value={zero} />
			<VideoMenu.Slider label="Single" stops={[2]} min={0} max={4} bind:value={single} />
			<VideoMenu.Slider label="Loose" stops={[1, 2, 4]} bind:value={loose} />
			<VideoMenu.Sub label="Deep">
				<VideoMenu.Sub label="Deeper">
					<VideoMenu.Item keepOpen>Leaf</VideoMenu.Item>
				</VideoMenu.Sub>
			</VideoMenu.Sub>
			<VideoMenuNavProbe />
		</VideoMenuPanel>
	</div>
</div>

<output data-testid="state">
	{closes.join(',')}|{plain}|{flat}|{fine}|{zero}|{single}|{loose}
</output>
