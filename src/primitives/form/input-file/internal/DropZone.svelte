<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	import { dragStateOf, type DragState } from '#lib/primitives/form/input-file/drop';
	import { formatSize } from '#lib/primitives/form/input-file/file-utils';
	import type {
		InputFileMessages,
		InputFileVariant
	} from '#lib/primitives/form/input-file/InputFile.svelte';

	let {
		input = $bindable(),
		attributes,
		id,
		variant,
		multiple,
		accept,
		maxSize,
		disabled,
		required,
		flagged,
		single,
		row,
		text,
		describedby,
		onchange,
		onpaste
	}: {
		/** The native file input. Bindable. */
		input?: HTMLInputElement;
		/** Other attributes of the native input. */
		attributes: HTMLInputAttributes;
		/** DOM id of the input. */
		id: string;
		/** Layout of the zone. */
		variant: InputFileVariant;
		/** Accepts several files. */
		multiple: boolean | null;
		/** Accepted types, as in the `accept` attribute. */
		accept?: string | null;
		/** Largest accepted file, in bytes. */
		maxSize?: number;
		/** Prevents choosing files. */
		disabled?: boolean | null;
		/** Marks the input as required. */
		required?: boolean | null;
		/** Marks the field as invalid. */
		flagged: boolean;
		/** Shows the only chosen file inside the zone. */
		single: boolean;
		/** Row of the only chosen file. */
		row: Snippet;
		/** Texts of the field. */
		text: InputFileMessages;
		/** Ids of the elements describing the input. */
		describedby?: string;
		/** Called when files are picked. */
		onchange: (event: Event & { currentTarget: HTMLInputElement }) => void;
		/** Called on a paste. */
		onpaste: (event: ClipboardEvent) => void;
	} = $props();

	let drag = $state<DragState>('idle');

	const hint = $derived(
		[accept && text.accepted(accept), maxSize !== undefined && text.maxSize(formatSize(maxSize))]
			.filter(Boolean)
			.join(' · ')
	);
	const prompt = $derived.by(() => {
		if (drag === 'valid') return text.dropToAdd;
		if (drag === 'invalid') return text.dropRejected;
		if (text.prompt) return text.prompt;
		if (variant === 'compact') return multiple ? text.chooseFiles : text.chooseFile;
		return multiple ? text.dropFiles : text.dropFile;
	});

	function handleDragEnter(event: DragEvent): void {
		drag = dragStateOf(event, accept) ?? drag;
	}
</script>

<div
	data-part="dropzone"
	class={[
		'dropzone',
		{
			compact: variant === 'compact',
			dragging: drag !== 'idle',
			invalid: drag === 'invalid',
			flagged,
			disabled,
			filled: single
		}
	]}
>
	<input
		{...attributes}
		bind:this={input}
		{id}
		type="file"
		class="native"
		{required}
		{multiple}
		{accept}
		{disabled}
		aria-invalid={flagged ? 'true' : undefined}
		aria-describedby={describedby}
		{onchange}
		{onpaste}
		ondragenter={handleDragEnter}
		ondragleave={() => (drag = 'idle')}
		ondrop={() => (drag = 'idle')}
	/>
	{#if single}
		{@render row()}
		<span class="hint caption">{text.replace}</span>
	{:else}
		<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor">
			<path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4" stroke-width="2.5" stroke-linecap="square" />
		</svg>
		<span class="prompt">{prompt}</span>
		{#if hint}
			<span class="hint">{hint}</span>
		{/if}
	{/if}
</div>

<style>
	@layer bd.components {
		.dropzone {
			position: relative;
			contain: layout;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: var(--gap-xs);
			width: 100%;
			height: var(--input-file-height);
			margin-bottom: calc(var(--shadow-offset) * 1.5);
			padding: var(--gap-lg) var(--gap-md);
			text-align: center;

			font: var(--font-field);
			color: var(--color-ink);
			background-color: var(--bg-main);
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);

			border: var(--dropzone-border, var(--border-width-thin) dashed var(--color-line));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--shadow-flat);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease,
				background-color var(--duration-press) ease;
		}

		.dropzone:not(.disabled):hover,
		.dropzone.dragging {
			background-color: var(--bg-surface-muted);
		}

		.dropzone:not(.disabled):hover {
			transform: translate(var(--offset-hover), var(--offset-hover));
		}

		.dropzone:not(.disabled, .invalid):hover {
			box-shadow: var(--shadow-hover);
		}

		.dropzone.dragging,
		.dropzone:focus-within {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.dropzone:not(.disabled):active {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.dropzone.invalid {
			border-color: var(--bg-destructive);
			box-shadow: var(--dropzone-invalid-shadow, var(--shadow-focus-destructive));
		}

		.dropzone.disabled,
		.dropzone.disabled:focus-within {
			background-color: var(--bg-disabled);
			border-color: var(--color-border-disabled);
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.native {
			position: absolute;
			inset: calc(-1 * var(--border-width-thin));
			width: auto;
			height: auto;
			opacity: 0;
			cursor: pointer;
		}

		.native:disabled {
			cursor: not-allowed;
		}

		.icon {
			flex-shrink: 0;
			width: var(--button-icon-size);
			height: var(--button-icon-size);
		}

		.prompt {
			font: var(--font-action);
		}

		.hint {
			color: var(--color-muted);
		}

		.caption {
			position: absolute;
			inset-inline: 0;
			bottom: var(--gap-xs);
			font-size: var(--font-size-xs);
			text-align: center;
		}

		.disabled .hint {
			color: inherit;
		}

		.dropzone.filled {
			align-items: stretch;
			padding: var(--gap-sm);
		}

		.dropzone.compact {
			flex-direction: row;
			justify-content: flex-start;
			gap: var(--gap-sm);
			height: auto;
			padding: var(--padding-control);
			text-align: start;
			border: var(--field-border, var(--border-thin));
			box-shadow: var(--shadow-flat);
		}

		.dropzone.compact:is(.dragging, :focus-within) {
			box-shadow: var(--shadow-focus);
		}

		.dropzone.compact.invalid {
			border-color: var(--bg-destructive);
			box-shadow: var(--dropzone-invalid-shadow, var(--shadow-focus-destructive));
		}

		.dropzone.flagged:not(.disabled),
		.dropzone.compact.flagged:not(.disabled) {
			border-color: var(--color-border-invalid);
		}

		.dropzone.flagged:not(.disabled):focus-within,
		.dropzone.compact.flagged:not(.disabled):focus-within {
			box-shadow: var(--dropzone-invalid-shadow, var(--shadow-focus-destructive));
		}

		.dropzone.compact.disabled,
		.dropzone.compact.disabled:focus-within {
			border-color: var(--color-muted);
			box-shadow: var(--shadow-none);
		}

		.compact .icon {
			width: var(--icon-size-sm);
			height: var(--icon-size-sm);
		}

		.compact :is(.prompt, .hint) {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.compact .prompt {
			flex: 0 0 auto;
			font: var(--font-field);
			font-weight: var(--font-weight-bold);
		}

		.compact .hint {
			flex: 0 1 auto;
			min-width: 0;
			margin-inline-start: auto;
		}

		.compact .caption {
			display: none;
		}
	}
</style>
