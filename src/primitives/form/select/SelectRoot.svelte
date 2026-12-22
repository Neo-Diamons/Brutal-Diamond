<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import type { SelectOption, SelectOptionGroup } from './SelectNative.svelte';

	type CommonProps = {
		/** Text of the label shown above the select. */
		label?: string;
		/** DOM id of the select. Generated when omitted. */
		id?: string;
		/** Name under which the value is submitted with a form. */
		name?: string;
		/** Marks the select and its label as required. */
		required?: boolean;
		/** Prevents choosing a value. */
		disabled?: boolean;
		/** Extra class on the select. */
		class?: string;
	};

	type SingleProps = {
		/** Lets the user choose several items. Defaults to `false`. */
		multiple?: false;
		/** Value of the chosen item. Bindable. */
		value?: string;
		/** Called after the user chooses a different value. */
		onchange?: (value: string) => void;
	};

	type MultipleProps = {
		/** Lets the user choose several items. Defaults to `false`. */
		multiple: true;
		/** Values of the chosen items. Bindable. */
		value?: string[];
		/** Called after the user chooses or unchooses an item. */
		onchange?: (value: string[]) => void;
	};

	/**
	 * Props of `Select.Root` given `options`: it renders the browser's native `<select>`. Set
	 * `disabled` to prevent choosing a value, or `disabled` on an option to disable only that one.
	 * Also accepts any `<select>` attribute but `children`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Select } from 'brutal-diamond';
	 *
	 * 	let country = $state('fr');
	 * <\/script>
	 *
	 * <Select.Root
	 * 	label="Country"
	 * 	bind:value={country}
	 * 	options={[
	 * 		{ value: 'fr', label: 'France' },
	 * 		{ value: 'be', label: 'Belgium', disabled: true }
	 * 	]}
	 * />
	 * ```
	 */
	export type SelectRootNativeProps = CommonProps &
		Omit<SingleProps, 'multiple'> &
		Omit<HTMLSelectAttributes, keyof CommonProps | keyof SingleProps | 'children'> & {
			/** Choices offered by the native select, optionally grouped. */
			options: (SelectOption | SelectOptionGroup)[];
			multiple?: never;
			children?: never;
		};

	/**
	 * Props of `Select.Root` without `options`: a labelled select whose trigger and items are yours
	 * to compose. With `multiple`, `value` is an array and the list stays open while the user picks.
	 * Set `disabled` to disable the whole select, or `disabled` on a `Select.Item` to disable only
	 * that item.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Badge, Select } from 'brutal-diamond';
	 *
	 * 	let status = $state('all');
	 * <\/script>
	 *
	 * <Select.Root label="Status" bind:value={status}>
	 * 	<Select.Trigger />
	 * 	<Select.Content>
	 * 		<Select.Item value="all" label="All">
	 * 			<Badge>221</Badge> All
	 * 		</Select.Item>
	 * 		<Select.Item value="reading" label="Reading">
	 * 			<Badge>175</Badge> Reading
	 * 		</Select.Item>
	 * 	</Select.Content>
	 * </Select.Root>
	 * ```
	 */
	export type SelectRootCustomProps = CommonProps &
		(SingleProps | MultipleProps) & {
			options?: undefined;
			/** A `Select.Trigger` and a `Select.Content`. */
			children?: Snippet;
		};

	/** Props of `Select.Root`: native with `options`, composed from parts without. */
	export type SelectRootProps = SelectRootNativeProps | SelectRootCustomProps;
</script>

<script lang="ts">
	import { setContext, tick } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { Label } from '#lib/primitives/typography';
	import SelectNative from './SelectNative.svelte';
	import { SELECT, type SelectContext } from './context';
	import { createTypeahead } from '#lib/primitives/utils/typeahead';
	import { matchesQuery } from './search';
	import { toValues, toggleValue } from './selection';

	let {
		label,
		id,
		name,
		value = $bindable(),
		multiple = false,
		required = false,
		disabled = false,
		onchange,
		options,
		class: className,
		children,
		...rest
	}: SelectRootProps = $props();

	const generatedId = $props.id();
	const triggerId = $derived(id?.trim() || generatedId);
	const listboxId = $derived(`${triggerId}-listbox`);
	const anchorName = `--bd-select-${generatedId}`;
	const labelId = $derived(label ? `${triggerId}-label` : undefined);

	const labels = new SvelteMap<string, string>();
	let open = $state(false);
	let activeValue = $state<string>();
	let query = $state('');
	const typeahead = createTypeahead();
	let control = $state() as HTMLElement;
	const values = $derived(toValues(value));
	const selectedLabels = $derived(
		values.flatMap((entry) => {
			const entryLabel = labels.get(entry);
			return entryLabel === undefined ? [] : [{ value: entry, label: entryLabel }];
		})
	);
	const hasMatch = $derived(
		Array.from(labels.values()).some((itemLabel) => matchesQuery(itemLabel, query))
	);

	function enabledValues(): string[] {
		const selector = '[role="option"]:not([aria-disabled="true"], [hidden])';
		const options = control.querySelectorAll<HTMLElement>(selector);
		return Array.from(options, (option) => option.dataset.value as string);
	}

	function show(): void {
		if (disabled) return;

		const enabled = enabledValues();
		const chosen = enabled.find((entry) => values.includes(entry));
		activeValue = chosen ?? enabled[0];
		query = '';
		open = true;
	}

	function type(char: string): void {
		if (disabled) return;

		const entries = enabledValues().map((entryValue) => ({
			value: entryValue,
			label: labels.get(entryValue) as string
		}));
		const match = typeahead.type(char, entries, open ? activeValue : values[0]);
		if (match === undefined) return;

		if (!open) show();
		activeValue = match;
	}

	function hide(): void {
		const hadFocusInside = control.contains(document.activeElement);
		const isOnTrigger = document.activeElement?.id === triggerId;
		open = false;
		query = '';

		if (hadFocusInside && !isOnTrigger) document.getElementById(triggerId)?.focus();
	}

	async function setQuery(next: string): Promise<void> {
		query = next;

		await tick();
		activeValue = enabledValues()[0];
	}

	function toggle(): void {
		if (open) hide();
		else show();
	}

	function select(next: string): void {
		if (multiple) {
			selectMany(next);
			return;
		}

		const hasChanged = next !== value;
		value = next;
		hide();

		if (hasChanged) (onchange as ((value: string) => void) | undefined)?.(next);
	}

	function selectMany(next: string): void {
		const chosen = toggleValue(values, next);
		value = chosen;
		query = '';

		(onchange as ((value: string[]) => void) | undefined)?.(chosen);
	}

	function selectActive(): void {
		if (activeValue === undefined) return;

		select(activeValue);
	}

	function setActive(next: string): void {
		activeValue = next;
	}

	function move(step: 1 | -1): void {
		if (!open) {
			show();
			return;
		}

		const values = enabledValues();
		const current = activeValue === undefined ? -1 : values.indexOf(activeValue);
		const target = Math.min(Math.max(current + step, 0), values.length - 1);
		activeValue = values[target];
	}

	function jump(edge: 'first' | 'last'): void {
		if (!open) {
			show();
			return;
		}

		const values = enabledValues();
		activeValue = edge === 'first' ? values[0] : values[values.length - 1];
	}

	function register(itemValue: string, itemLabel: string): () => void {
		labels.set(itemValue, itemLabel);
		return () => labels.delete(itemValue);
	}

	function handleNativeChange(event: Event & { currentTarget: HTMLSelectElement }): void {
		(onchange as ((value: string) => void) | undefined)?.(event.currentTarget.value);
	}

	function handleFocusout(event: FocusEvent): void {
		const next = event.relatedTarget as Node | null;
		if (next && control.contains(next)) return;

		open = false;
		query = '';
	}

	setContext<SelectContext>(SELECT, {
		get value() {
			return values[0];
		},
		get values() {
			return values;
		},
		get multiple() {
			return multiple;
		},
		get selectedLabel() {
			return selectedLabels[0]?.label;
		},
		get selectedLabels() {
			return selectedLabels;
		},
		get open() {
			return open;
		},
		get disabled() {
			return disabled;
		},
		get required() {
			return required;
		},
		get activeValue() {
			return activeValue;
		},
		get triggerId() {
			return triggerId;
		},
		get labelId() {
			return labelId;
		},
		get listboxId() {
			return listboxId;
		},
		anchorName,
		get query() {
			return query;
		},
		get isTyping() {
			return typeahead.isTyping;
		},
		get hasMatch() {
			return hasMatch;
		},
		optionId: (itemValue) => `${triggerId}-option-${encodeURIComponent(itemValue)}`,
		register,
		isSelected: (itemValue) => values.includes(itemValue),
		select,
		setActive,
		setQuery,
		type,
		show,
		hide,
		toggle,
		move,
		jump,
		selectActive
	});
</script>

{#if options}
	<SelectNative
		{...rest}
		{label}
		{options}
		id={triggerId}
		{name}
		{required}
		{disabled}
		class={className}
		bind:value
		onchange={handleNativeChange}
	/>
{:else}
	<div class="field-group">
		{#if label}
			<Label id={labelId} for={triggerId} {required}>{label}</Label>
		{/if}
		<div
			class={['control', className]}
			style:anchor-name={anchorName}
			bind:this={control}
			onfocusout={handleFocusout}
		>
			{#if multiple}
				{#each values as chosen (chosen)}
					<input class="proxy" {name} {disabled} value={chosen} tabindex="-1" aria-hidden="true" />
				{/each}
				{#if required && values.length === 0}
					<input class="proxy" required {disabled} value="" tabindex="-1" aria-hidden="true" />
				{/if}
			{:else}
				<input
					class="proxy"
					{name}
					{required}
					{disabled}
					value={value ?? ''}
					tabindex="-1"
					aria-hidden="true"
				/>
			{/if}
			{@render children?.()}
		</div>
	</div>
{/if}

<style>
	@layer bd.components {
		.field-group {
			display: flex;
			flex-direction: column;
			width: 100%;
			max-inline-size: var(--select-max-width);
			gap: var(--gap-xs);
		}

		.proxy {
			position: absolute;
			inset: 0;
			width: 100%;
			height: 100%;
			opacity: 0;
			pointer-events: none;
		}

		.control {
			position: relative;
			display: flex;
			flex-direction: column;
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			margin-bottom: var(--margin-field);
		}
	}
</style>
