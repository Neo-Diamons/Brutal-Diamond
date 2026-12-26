<script lang="ts">
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';

	let channels = $state({ email: true, sms: false });

	const allChannels = $derived(channels.email && channels.sms);

	const someChannels = $derived((channels.email || channels.sms) && !allChannels);

	function toggleChannels(): void {
		const next = !allChannels;
		channels = { email: next, sms: next };
	}
</script>

<div style="display: flex; flex-direction: column; gap: 8px">
	<Checkbox
		label="All channels"
		checked={allChannels}
		indeterminate={someChannels}
		onchange={toggleChannels}
	/>
	<Checkbox label="Email" bind:checked={channels.email} />
	<Checkbox label="SMS" bind:checked={channels.sms} />
</div>
