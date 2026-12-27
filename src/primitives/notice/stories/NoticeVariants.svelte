<script lang="ts">
	import Notice from '#lib/primitives/notice/Notice.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 24rem">
	<Notice>Your changes are saved.</Notice>
	<Notice variant="error">The deployment failed.</Notice>
</div>
