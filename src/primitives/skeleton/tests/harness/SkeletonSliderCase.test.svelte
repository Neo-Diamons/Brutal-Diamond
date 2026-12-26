<script lang="ts">
	import { Slider } from '#lib/primitives/form';
	import { skeleton } from '#lib/primitives/skeleton/Skeleton.svelte';
</script>

<Slider label="Volume" value={60} showValue {@attach skeleton(true)} />
