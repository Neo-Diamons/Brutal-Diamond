<script lang="ts">
	import Skeleton from '#lib/primitives/skeleton/Skeleton.svelte';
</script>

<div style="display: grid; gap: 0.5rem; width: 20rem" aria-busy="true">
	<Skeleton width="40%" />
	<Skeleton />
	<Skeleton width="70%" />
</div>
