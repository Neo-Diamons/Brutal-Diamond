<script lang="ts">
	import Slider from '#lib/primitives/form/slider/Slider.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Slider label="Invalid" aria-invalid="true" />
	<Slider label="Disabled" disabled value={40} showValue />
</div>
