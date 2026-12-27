<script lang="ts">
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

	const messages = Array.from({ length: 5000 }, (_, index) => ({
		id: index,
		lines: 1 + ((index * 7) % 5)
	}));

	function messageHeight(message: { lines: number }): number {
		return 64 + message.lines * 24;
	}
</script>

<div style="width: 34rem; max-width: 100%">
	<VirtualList
		label="Messages"
		viewportHeight="24rem"
		items={messages}
		size={messageHeight}
		key={(message) => message.id}
	>
		{#snippet item(message)}
			<li class="message" style:block-size="{messageHeight(message)}px">
				<strong>Message {message.id + 1}</strong>
				<span>{message.lines} {message.lines === 1 ? 'line' : 'lines'}</span>
			</li>
		{/snippet}
	</VirtualList>
</div>

<style>
	.message {
		display: flex;
		flex-direction: column;
		padding: var(--gap-md);
		overflow: hidden;
		border: var(--border-thin);
		list-style: none;
		box-sizing: border-box;
	}
</style>
