<script lang="ts">
	import Progress from '#lib/primitives/progress/Progress.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 24rem">
	<Progress label="Upload" value={40} showValue />
	<Progress label="Syncing" />
	<Progress label="Install" value={100} showValue />
</div>
