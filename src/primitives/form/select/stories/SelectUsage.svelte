<script lang="ts">
	import { Select } from '#lib/primitives/form/select';

	import { Badge } from '#lib/primitives/badge';

	import BookOpenIcon from 'phosphor-svelte/lib/BookOpenIcon';
	import ListBulletsIcon from 'phosphor-svelte/lib/ListBulletsIcon';
	import PauseIcon from 'phosphor-svelte/lib/PauseIcon';
</script>

<div style="width: 20rem">
	<Select.Root label="Status" value="reading">
		<Select.Trigger>
			{#snippet children({ value, label })}
				{#if value === 'all'}
					<ListBulletsIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				{:else if value === 'reading'}
					<BookOpenIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				{:else if value === 'paused'}
					<PauseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				{/if}
				{label}
			{/snippet}
		</Select.Trigger>
		<Select.Content>
			<Select.Item value="all" label="All">
				<ListBulletsIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				All
				<span style="display: flex; margin-inline-start: auto"><Badge>221</Badge></span>
			</Select.Item>
			<Select.Item value="reading" label="Reading">
				<BookOpenIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				Reading
				<span style="display: flex; margin-inline-start: auto"><Badge>175</Badge></span>
			</Select.Item>
			<Select.Item value="paused" label="Paused" disabled>
				<PauseIcon weight="bold" aria-hidden="true" style="flex-shrink: 0" />
				Paused
				<span style="display: flex; margin-inline-start: auto"><Badge>0</Badge></span>
			</Select.Item>
		</Select.Content>
	</Select.Root>
</div>
