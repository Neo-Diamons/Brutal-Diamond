<script lang="ts">
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	let { first = $bindable(true), second = $bindable(true) }: { first?: boolean; second?: boolean } =
		$props();
</script>

<Sheet label="First" bind:open={first}><button type="button">One</button></Sheet>
<Sheet label="Second" bind:open={second}><button type="button">Two</button></Sheet>
<p data-testid="first">{first}</p>
<p data-testid="second">{second}</p>
