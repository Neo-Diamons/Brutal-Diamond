<script lang="ts">
	import { Checkbox } from '#lib/primitives/form/checkbox';
	import { Switch } from '#lib/primitives/form/switch';

	let switched = $state<boolean>();
	let checked = $state<boolean>();
	let indeterminate = $state<boolean>();
</script>

<Switch label="Notifications" bind:checked={switched} />
<Checkbox label="Terms" bind:checked bind:indeterminate />
<p data-testid="state">{String(switched)}/{String(checked)}</p>
