<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';

	import Button from '#lib/primitives/button/Button.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import { Card } from '.';

	const { Story } = defineMeta({ title: 'Primitives/Card', component: Card.Root });
</script>

<Story name="Basic">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Header><H3>Card title</H3></Card.Header>
				<Card.Content><P>Cards compose a header, content and footer slot.</P></Card.Content>
				<Card.Footer>
					<Button variant="outline">Cancel</Button>
					<Button>Save</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Flush footer">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Content>
					<P>Buttons share the footer 50/50, flush with the card edges.</P>
				</Card.Content>
				<Card.Footer flush>
					<Button variant="outline">Cancel</Button>
					<Button>Save</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="With media">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Media
					src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='140'><rect width='400' height='140' fill='%23a855f7'/></svg>"
					alt="Preview"
				/>
				<Card.Content><P>Media sits flush at the top of the card.</P></Card.Content>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Media ratios">
	{#snippet template()}
		<div style="column-count: 2; column-gap: 1rem; width: 32rem">
			{#each ['1 / 1', '16 / 9', '4 / 3', '3 / 4'] as ratio (ratio)}
				<Card.Root style="break-inside: avoid; margin-bottom: 1rem">
					<Card.Media
						src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect width='400' height='400' fill='%23a855f7'/></svg>"
						alt="Ratio {ratio}"
						{ratio}
					/>
					<Card.Content><P>{ratio}</P></Card.Content>
				</Card.Root>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="Broken media">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Media src="/missing.jpg" alt="Preview" />
				<Card.Content><P>The image failed to load, so a placeholder is shown.</P></Card.Content>
			</Card.Root>
		</div>
	{/snippet}
</Story>
