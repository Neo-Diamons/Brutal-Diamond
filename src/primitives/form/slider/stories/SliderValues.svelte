<script lang="ts">
	import Slider from '#lib/primitives/form/slider/Slider.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Slider label="With value" showValue value={30} />
	<Slider label="Stepped" min={0} max={1} step={0.1} value={0.5} showValue />
</div>
