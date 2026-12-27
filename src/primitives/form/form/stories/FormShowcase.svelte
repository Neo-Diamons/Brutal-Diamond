<script lang="ts">
	import { Card } from '#lib/primitives/card';
	import { H3, P } from '#lib/primitives/typography';
	import type { ComponentProps } from 'svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Field from '#lib/primitives/form/field/Field.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import Form from '#lib/primitives/form/form/Form.svelte';
	import type { FormProps } from '#lib/primitives/form/form/Form.svelte';

	let { onsubmit }: ComponentProps<typeof Form> = $props();

	let submitted = $state(false);

	let name = $state('');

	let email = $state('');

	let message = $state('');

	const nameError = $derived(submitted && !name.trim() ? 'Tell us your name.' : undefined);

	const emailError = $derived(
		submitted && !email.includes('@') ? 'Enter a valid email.' : undefined
	);

	const messageError = $derived(
		submitted && message.trim() && message.trim().length < 10
			? 'Write at least 10 characters.'
			: undefined
	);
</script>

{#snippet contact(onsubmit: FormProps['onsubmit'], reserve: boolean)}
	<div class="frame">
		<Card.Root>
			<Card.Header>
				<H3>Talk to our team</H3>
				<P>We answer within one working day.</P>
			</Card.Header>
			<Card.Content>
				<Form
					aria-label="Contact"
					bind:submitted
					novalidate
					onsubmit={(event) => {
						event.preventDefault();
						if (!nameError && !emailError && !messageError) onsubmit?.(event);
					}}
				>
					<div class="row">
						<Field
							label="Name"
							description="As on your invoice."
							error={nameError}
							{reserve}
							required
						>
							{#snippet children(control)}
								<Input placeholder="Ada Lovelace" bind:value={name} {...control} />
							{/snippet}
						</Field>
						<Field label="Email" error={emailError} {reserve} required>
							{#snippet children(control)}
								<Input type="email" placeholder="you@example.com" bind:value={email} {...control} />
							{/snippet}
						</Field>
					</div>
					<Field label="Message" error={messageError} {reserve}>
						{#snippet children(control)}
							<Textarea placeholder="How can we help?" rows={4} bind:value={message} {...control} />
						{/snippet}
					</Field>
					<div class="actions">
						<Button type="submit">Send message</Button>
					</div>
				</Form>
			</Card.Content>
		</Card.Root>
	</div>
{/snippet}

{@render contact(onsubmit, false)}

<style>
	.frame {
		width: min(100vw - 2rem, 40rem);
	}

	.row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--form-gap);
	}

	.actions {
		width: fit-content;
		margin-inline-start: auto;
	}
</style>
