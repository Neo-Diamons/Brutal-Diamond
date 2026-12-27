<script lang="ts">
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import Kbd from '#lib/primitives/kbd/Kbd.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';

	const shortcuts = [
		{ action: 'Search projects', keys: ['⌘', 'K'] },
		{ action: 'Deploy current branch', keys: ['⌘', '⇧', 'D'] },
		{ action: 'Toggle sidebar', keys: ['⌘', 'B'] }
	];
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Keyboard shortcuts</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				{#each shortcuts as shortcut (shortcut.action)}
					<div class="between">
						<span>{shortcut.action}</span>
						<span>
							{#each shortcut.keys as key (key)}
								<Kbd>{key}</Kbd>
							{/each}
						</span>
					</div>
				{/each}
				<Separator />
				<P>Press <Kbd variant="plain">?</Kbd> anywhere to show this list.</P>
			</div>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
