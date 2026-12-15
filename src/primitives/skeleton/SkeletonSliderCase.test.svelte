<script lang="ts">
	import { Slider } from '#lib/primitives/form';
	import { skeleton } from './Skeleton.svelte';
</script>

<Slider label="Volume" value={60} showValue {@attach skeleton(true)} />
