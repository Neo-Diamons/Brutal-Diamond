<script lang="ts">
	import { VideoMenu } from '#lib/primitives/video/menu/index';

	let { part }: { part: keyof typeof VideoMenu } = $props();

	let message = $state('');

	const partProps = { label: 'Part', value: 'x' } as unknown as Record<string, never>;

	const Part = $derived(VideoMenu[part] as typeof VideoMenu.Item);
</script>

<svelte:boundary onerror={(error) => (message = (error as Error).message)}>
	<Part {...partProps} />
	{#snippet failed()}
		<span>Failed</span>
	{/snippet}
</svelte:boundary>

<output data-testid="error">{message}</output>
