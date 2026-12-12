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
		/** Value of the chosen item. Bindable. */
		value?: string;
		/** Marks the select and its label as required. */
		required?: boolean;
		/** Prevents choosing a value. */
		disabled?: boolean;
		/** Called after the user chooses a different value. */
		onchange?: (value: string) => void;
		/** Extra class on the select. */
		class?: string;
	};

	/**
	 * Props of `Select.Root` given `options`: it renders the browser's native `<select>`. Also
	 * accepts any `<select>` attribute but `children`.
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
		Omit<HTMLSelectAttributes, keyof CommonProps | 'children'> & {
			/** Choices offered by the native select, optionally grouped. */
			options: (SelectOption | SelectOptionGroup)[];
			children?: never;
		};

	/**
	 * Props of `Select.Root` without `options`: a labelled select whose trigger and items are yours
	 * to compose.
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
	export type SelectRootCustomProps = CommonProps & {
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
	import { Label } from '../../typography';
	import SelectNative from './SelectNative.svelte';
	import { SELECT, type SelectContext } from './context';
	import { matchesQuery } from './search';
	import { findTypeaheadMatch } from './typeahead';

	let {
		label,
		id,
		name,
		value = $bindable(),
		required = false,
		disabled = false,
		onchange,
		options,
		class: className,
		children,
		...rest
	}: SelectRootProps = $props();

	const TYPEAHEAD_DELAY = 500;
	const generatedId = $props.id();
	const triggerId = $derived(id?.trim() || generatedId);
	const listboxId = $derived(`${triggerId}-listbox`);
	const anchorName = `--bd-select-${generatedId}`;
	const labelId = $derived(label ? `${triggerId}-label` : undefined);

	const labels = new SvelteMap<string, string>();
	let open = $state(false);
	let activeValue = $state<string>();
	let query = $state('');
	let typed = '';
	let typedMatched = false;
	let lastTypedAt = 0;
	let control = $state() as HTMLElement;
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

		const values = enabledValues();
		const hasValue = value !== undefined && values.includes(value);
		activeValue = hasValue ? value : values[0];
		query = '';
		open = true;
	}

	function type(char: string): void {
		if (disabled) return;

		const now = Date.now();
		const isFresh = now - lastTypedAt > TYPEAHEAD_DELAY;
		if (isFresh) typedMatched = false;
		typed = (isFresh ? '' : typed) + char;
		lastTypedAt = now;

		const entries = enabledValues().map((entryValue) => ({
			value: entryValue,
			label: labels.get(entryValue) as string
		}));
		const current = open ? activeValue : value;
		let match = findTypeaheadMatch(entries, typed, current);
		const hasBrokenMatch = match === undefined && typedMatched && typed !== char;
		if (hasBrokenMatch) {
			typed = char;
			match = findTypeaheadMatch(entries, typed, current);
		}
		typedMatched = match !== undefined;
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
		const hasChanged = next !== value;
		value = next;
		hide();

		if (hasChanged) onchange?.(next);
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
		onchange?.(event.currentTarget.value);
	}

	function handleFocusout(event: FocusEvent): void {
		const next = event.relatedTarget as Node | null;
		if (next && control.contains(next)) return;

		open = false;
		query = '';
	}

	setContext<SelectContext>(SELECT, {
		get value() {
			return value;
		},
		get selectedLabel() {
			return value === undefined ? undefined : labels.get(value);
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
			return typed !== '' && Date.now() - lastTypedAt <= TYPEAHEAD_DELAY;
		},
		get hasMatch() {
			return hasMatch;
		},
		optionId: (itemValue) => `${triggerId}-option-${encodeURIComponent(itemValue)}`,
		register,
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
			<input
				class="proxy"
				{name}
				{required}
				{disabled}
				value={value ?? ''}
				tabindex="-1"
				aria-hidden="true"
			/>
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
