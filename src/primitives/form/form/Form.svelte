<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLFormAttributes } from 'svelte/elements';

	/**
	 * Props of `Form`, a `<form>` that stacks its fields with consistent spacing. Also accepts any
	 * `<form>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Field, Form, Input } from 'brutal-diamond';
	 *
	 * 	let email = $state('');
	 * 	let submitted = $state(false);
	 * <\/script>
	 *
	 * <Form bind:submitted novalidate onsubmit={(event) => event.preventDefault()}>
	 * 	<Field label="Email" error={submitted && !email.includes('@') ? 'Enter a valid email.' : undefined} required>
	 * 		{#snippet children(control)}
	 * 			<Input type="email" placeholder="you@example.com" bind:value={email} {...control} />
	 * 		{/snippet}
	 * 	</Field>
	 * 	<Button type="submit">Subscribe</Button>
	 * </Form>
	 * ```
	 */
	export type FormProps = Omit<HTMLFormAttributes, 'children'> & {
		/** Whether the form has been submitted since it was created or last reset; bindable. Defaults to `false`. */
		submitted?: boolean;
		/** Fields and actions of the form, given whether it has been submitted. */
		children?: Snippet<[{ submitted: boolean }]>;
	};
</script>

<script lang="ts">
	let {
		submitted = $bindable(false),
		class: className,
		children,
		onsubmit,
		onreset,
		...rest
	}: FormProps = $props();
</script>

<form
	class={['form', className]}
	onsubmit={(event) => {
		submitted = true;
		onsubmit?.(event);
	}}
	onreset={(event) => {
		submitted = false;
		onreset?.(event);
	}}
	{...rest}
>
	{@render children?.({ submitted })}
</form>

<style>
	@layer bd.components {
		.form {
			display: flex;
			flex-direction: column;
			width: 100%;
			gap: var(--gap-form);
		}
	}
</style>
