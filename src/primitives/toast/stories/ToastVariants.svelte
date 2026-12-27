<script lang="ts">
	import Toast from '#lib/primitives/toast/Toast.svelte';
</script>

<div class="frozen" style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 24rem">
	<Toast>Changes saved</Toast>
	<Toast variant="error">Failed to save</Toast>
</div>

<style>
	.frozen :global(.timer) {
		animation-play-state: paused;
	}
</style>
