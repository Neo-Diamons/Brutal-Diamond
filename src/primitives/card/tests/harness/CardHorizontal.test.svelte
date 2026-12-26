<script lang="ts">
	import { Card } from '#lib/primitives/card';

	let {
		style,
		dir,
		orientation = 'horizontal',
		media = true,
		header = false,
		content = true,
		footer = true,
		tall = true,
		src = '/missing.jpg',
		ratio,
		mediaWidth,
		width = '40rem'
	}: {
		style?: string;
		dir?: 'rtl';
		orientation?: 'horizontal' | 'vertical';
		media?: boolean;
		header?: boolean;
		content?: boolean;
		footer?: boolean;
		tall?: boolean;
		src?: string;
		ratio?: string;
		mediaWidth?: string;
		width?: string;
	} = $props();
</script>

<div {dir} style:width>
	<Card.Root {orientation} {mediaWidth} data-testid="card" {style}>
		{#if media}<Card.Media {src} alt="Cover" {ratio} />{/if}
		{#if header}<Card.Header>Title</Card.Header>{/if}
		{#if content}
			<Card.Content>
				Body{#if tall}<div style="height: 200dvh; flex-shrink: 0"></div>{/if}
			</Card.Content>
		{/if}
		{#if footer}<Card.Footer>Actions</Card.Footer>{/if}
	</Card.Root>
</div>
