<script lang="ts">
	import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';

	import { Card } from '#lib/primitives/card';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import { H3 } from '#lib/primitives/typography';
	import Button from '#lib/primitives/button/Button.svelte';
	import Kbd from '#lib/primitives/kbd/Kbd.svelte';

	import LinkIcon from 'phosphor-svelte/lib/LinkIcon';
	import TextBIcon from 'phosphor-svelte/lib/TextBIcon';
	import TextItalicIcon from 'phosphor-svelte/lib/TextItalicIcon';

	const tools = [
		{ label: 'Bold', keys: '⌘B', icon: TextBIcon },
		{ label: 'Italic', keys: '⌘I', icon: TextItalicIcon },
		{ label: 'Add link', keys: '⌘K', icon: LinkIcon }
	];

	let active = $state<string[]>(['Bold']);

	function toggle(label: string): void {
		active = active.includes(label)
			? active.filter((other) => other !== label)
			: [...active, label];
	}
</script>

<div class="editor">
	<Card.Root>
		<Card.Header>
			<div class="header">
				<H3>Release notes</H3>
				<div class="row" role="toolbar" aria-label="Formatting">
					{#each tools as tool (tool.label)}
						<Tooltip placement="top">
							{#snippet trigger({ describedby })}
								<Button
									icon
									variant="outline"
									aria-label={tool.label}
									aria-describedby={describedby}
									aria-pressed={active.includes(tool.label)}
									onclick={() => toggle(tool.label)}
								>
									<tool.icon weight="bold" aria-hidden="true" />
								</Button>
							{/snippet}
							{tool.label}
							<Kbd>{tool.keys}</Kbd>
						</Tooltip>
					{/each}
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<div
				class={[
					'notes',
					{
						bold: active.includes('Bold'),
						italic: active.includes('Italic'),
						linked: active.includes('Add link')
					}
				]}
			>
				<Textarea
					aria-label="Notes"
					rows={5}
					value="Builds now reuse cached layers between branches."
				/>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline">Save draft</Button>
			<Button>Publish</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.editor {
		inline-size: min(30rem, 90vw);
	}

	.bold :global(textarea) {
		font-weight: var(--font-weight-black);
	}

	.italic :global(textarea) {
		font-style: italic;
	}

	.linked :global(textarea) {
		text-decoration: underline;
	}

	.header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}
</style>
