<script lang="ts">
	import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<InputNumber id="format-fr" label="Prix" locale="fr-FR" decimals={2} value={1234.5} />
	<InputNumber
		id="format-usd"
		label="Budget"
		locale="en-US"
		decimals={2}
		value={1234.5}
		formatOptions={{ style: 'currency', currency: 'USD' }}
	/>
	<InputNumber id="format-year" label="Year" value={2026} formatOptions={{ useGrouping: false }} />
</div>
