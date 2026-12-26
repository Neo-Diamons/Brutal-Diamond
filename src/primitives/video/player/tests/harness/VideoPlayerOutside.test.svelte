<script lang="ts">
	import { VideoPlayer } from '#lib/primitives/video/player/index';

	let { part }: { part: Exclude<keyof typeof VideoPlayer, 'Root'> } = $props();

	let message = $state('');

	const Part = $derived(VideoPlayer[part] as typeof VideoPlayer.Play);
</script>

<svelte:boundary onerror={(error) => (message = (error as Error).message)}>
	<Part />
	{#snippet failed()}
		<span>Failed</span>
	{/snippet}
</svelte:boundary>

<output data-testid="error">{message}</output>
