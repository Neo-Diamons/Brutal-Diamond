<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Attributes to spread on the control placed inside a `Field`. */
	export type FieldControlProps = {
		/** Id that the label points to. */
		id: string;
		/** Ids of the description and error message that describe the control. */
		'aria-describedby'?: string;
		/** Set to `true` while the field shows an error. */
		'aria-invalid'?: true;
		/** Set to `true` when the field is required. */
		required?: true;
	};

	/**
	 * Props of `Field`, which adds a label, a description and an error message to any control. Also
	 * accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Field, Input } from 'brutal-diamond';
	 *
	 * 	let email = $state('');
	 * <\/script>
	 *
	 * <Field
	 * 	label="Email"
	 * 	description="We never share it."
	 * 	error={email.includes('@') ? undefined : 'Enter a valid email.'}
	 * 	required
	 * >
	 * 	{#snippet children(control)}
	 * 		<Input type="email" placeholder="you@example.com" bind:value={email} {...control} />
	 * 	{/snippet}
	 * </Field>
	 * ```
	 */
	export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/** Text of the label shown above the control. Leave it out to name the control yourself, for example with `aria-label`. */
		label?: string;
		/** Hint shown below the control. */
		description?: string;
		/** Error message shown below the control and announced when it appears; replaces the description unless `keepDescription` is set, and marks the control as invalid. */
		error?: string;
		/** Keeps the description visible below the error instead of being replaced by it. Defaults to `false`. */
		keepDescription?: boolean;
		/** Marks the control as required. Defaults to `false`. */
		required?: boolean;
		/** Keeps one line free below the control, after the description, so an error never moves the content after it; a long error is truncated with an ellipsis. Defaults to `false`. */
		reserve?: boolean;
		/** Id of the control. Defaults to a generated one. */
		controlId?: string;
		/** Control to render, given the attributes to spread on it; it must not render a label of its own, and a custom `Select.Root` or `Combobox.Root` takes the `id` on the root and the other attributes on its `Select.Trigger` or `Combobox.Input`. */
		children: Snippet<[FieldControlProps]>;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		description,
		error,
		keepDescription = false,
		required = false,
		reserve = false,
		controlId,
		class: className,
		children,
		...rest
	}: FieldProps = $props();

	const generatedId = $props.id();
	const id = $derived(controlId?.trim() || generatedId);
	const descriptionId = $derived(`${id}-description`);
	const errorId = $derived(`${id}-error`);

	const showDescription = $derived(!!description && (!error || keepDescription));
	const showSlot = $derived(!!error || (reserve && (!description || keepDescription)));

	const describedBy = $derived(
		[error ? errorId : undefined, showDescription ? descriptionId : undefined]
			.filter(Boolean)
			.join(' ') || undefined
	);

	const control: FieldControlProps = $derived({
		id,
		'aria-describedby': describedBy,
		'aria-invalid': error ? true : undefined,
		required: required ? true : undefined
	});
</script>

<div class={['field', className]} {...rest}>
	{#if label}
		<Label for={id} {required}>{label}</Label>
	{/if}
	{@render children(control)}
	{#if showDescription}
		<p id={descriptionId} class="description">{description}</p>
	{/if}
	{#if showSlot}
		<div class={['slot', reserve && 'reserve']}>
			{#if error}
				<p id={errorId} class="error" role="alert" title={reserve ? error : undefined}>{error}</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	@layer bd.components {
		.field {
			display: flex;
			flex-direction: column;
			width: 100%;
			gap: var(--gap-xs);
		}

		.reserve {
			min-height: 1lh;
			font: var(--font-label);
		}

		.reserve .error {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.description,
		.error {
			margin: 0;
			font: var(--font-label);
		}

		.description {
			color: var(--color-muted);
		}

		.error {
			color: var(--color-required);
		}
	}
</style>
