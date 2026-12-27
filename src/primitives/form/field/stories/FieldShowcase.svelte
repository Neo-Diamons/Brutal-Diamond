<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Field from '#lib/primitives/form/field/Field.svelte';
	import Form from '#lib/primitives/form/form/Form.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import Notice from '#lib/primitives/notice/Notice.svelte';
	import { H3 } from '#lib/primitives/typography';

	const minAbout = 20;

	let submitted = $state(false);

	let saved = $state(false);

	let name = $state('');

	let address = $state('');

	let about = $state('');

	const nameError = $derived(submitted && !name.trim() ? 'Name your workspace.' : undefined);

	const addressError = $derived.by(() => {
		if (address && !/^[a-z-]+$/.test(address)) return 'Only lowercase letters and dashes.';
		return undefined;
	});

	const missing = $derived(minAbout - about.trim().length);

	const aboutError = $derived(
		submitted && about.trim() && missing > 0
			? `Write ${missing} more ${missing === 1 ? 'character' : 'characters'}.`
			: undefined
	);
</script>

<div style="width: 28rem; max-width: 100%">
	<Card.Root>
		<Card.Header>
			<H3>Workspace settings</H3>
		</Card.Header>
		<Card.Content>
			<Form
				aria-label="Workspace settings"
				bind:submitted
				novalidate
				oninput={() => (saved = false)}
				onsubmit={(event) => {
					event.preventDefault();
					saved = !nameError && !addressError && !aboutError;
				}}
			>
				<Field
					label="Workspace name"
					description="Shown to everyone you invite."
					error={nameError}
					required
				>
					{#snippet children(control)}
						<Input placeholder="Analytical Engines" bind:value={name} {...control} />
					{/snippet}
				</Field>
				<Field label="Address" description="Lowercase letters and dashes." error={addressError}>
					{#snippet children(control)}
						<Input placeholder="analytical-engines" bind:value={address} {...control} />
					{/snippet}
				</Field>
				<Field
					label="About"
					description="At least {minAbout} characters, {about.trim().length} so far."
					error={aboutError}
				>
					{#snippet children(control)}
						<Textarea rows={3} placeholder="What do you build?" bind:value={about} {...control} />
					{/snippet}
				</Field>
				{#if saved}
					<Notice>Settings saved.</Notice>
				{/if}
				<Button type="submit">Save changes</Button>
			</Form>
		</Card.Content>
	</Card.Root>
</div>
