<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/** Layout of an `InputFile`: a tall drop zone, or a single compact row. */
	export type InputFileVariant = 'dropzone' | 'compact';

	/** Why a file was refused: its type is not accepted, it is too large, or the list is full. */
	export type FileRejectionReason = 'type' | 'size' | 'count';

	/** A refused file and the reason it was refused. */
	export type FileRejection = {
		/** The refused file. */
		file: File;
		/** Why it was refused. */
		reason: FileRejectionReason;
	};

	/** Upload state of a file, shown in its row. Every field is optional. */
	export type InputFileStatus = {
		/** Upload progress from `0` to `100`. Shown as a progress bar. */
		progress?: number;
		/** Error message shown under the file name. */
		error?: string;
		/** Marks the upload as finished. */
		done?: boolean;
	};

	/** Every text of an `InputFile`, to translate or reword. Missing entries keep their English text. */
	export type InputFileMessages = {
		/** Prompt of the empty drop zone. Defaults to a text that depends on `multiple`. */
		prompt?: string;
		/** Prompt while files are dragged over the zone. */
		dropToAdd: string;
		/** Prompt while dragged files cannot be accepted. */
		dropRejected: string;
		/** Prompt of the compact layout for one file. */
		chooseFile: string;
		/** Prompt of the compact layout for several files. */
		chooseFiles: string;
		/** Prompt of the drop zone for one file. */
		dropFile: string;
		/** Prompt of the drop zone for several files. */
		dropFiles: string;
		/** Caption of a single chosen file. */
		replace: string;
		/** Suffix of the size of an uploaded file. */
		uploaded: string;
		/** Hint listing the accepted types. */
		accepted: (accept: string) => string;
		/** Hint giving the size limit. */
		maxSize: (size: string) => string;
		/** Error for a file whose type is not accepted. */
		rejectedType: (name: string) => string;
		/** Error for a file above the size limit. */
		rejectedSize: (name: string, max: string) => string;
		/** Error for a file beyond the file limit. */
		rejectedCount: (name: string, max: number) => string;
		/** Accessible name of the button removing a file. */
		remove: (name: string) => string;
		/** Accessible name of the list of chosen files. */
		selected: string;
		/** Announcement after files were added. */
		added: (count: number) => string;
		/** Announcement after a file was removed. */
		removed: (name: string) => string;
	};

	/**
	 * Props of `InputFile`, a labelled drop zone with a previewed list of the chosen files. Also
	 * accepts any `<input>` attribute except `type`, `value` and `files`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { InputFile, type InputFileStatus } from 'brutal-diamond';
	 *
	 * 	let files = $state<File[]>([]);
	 * 	const uploads = new Map<File, InputFileStatus>();
	 * <\/script>
	 *
	 * <InputFile
	 * 	label="Attachments"
	 * 	multiple
	 * 	accept="image/*,.pdf"
	 * 	maxSize={5 * 1024 * 1024}
	 * 	maxFiles={3}
	 * 	bind:files
	 * 	onreject={(rejections) => console.warn(rejections)}
	 * 	status={(file) => uploads.get(file)}
	 * />
	 * ```
	 */
	export type InputFileProps = Omit<HTMLInputAttributes, 'type' | 'value' | 'files'> & {
		/** Text of the label shown above the drop zone. */
		label?: string;
		/** Chosen files. Bind it to read or reset the selection. Defaults to `[]`. */
		files?: File[];
		/** Layout of the field. Defaults to `'dropzone'`. */
		variant?: InputFileVariant;
		/** Largest accepted file, in bytes. Larger files are refused with an error message. */
		maxSize?: number;
		/** Most files that can be kept at once. Only used with `multiple`. */
		maxFiles?: number;
		/** Called with the files refused by `accept`, `maxSize` or `maxFiles`. */
		onreject?: (rejections: FileRejection[]) => void;
		/** Upload state of a file. Read while rendering, so reading reactive state keeps it live. */
		status?: (file: File) => InputFileStatus | undefined;
		/** Texts of the field, to translate or reword. */
		messages?: Partial<InputFileMessages>;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import { tick, untrack } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';

	import { Notice } from '#lib/primitives/notice';
	import { Label } from '#lib/primitives/typography';
	import { pastedFiles } from './drop';
	import { createThumbnail, previewKind } from './file-utils';
	import { defaultMessages, rejectionMessage, selectFiles } from './selection';
	import DropZone from './internal/DropZone.svelte';
	import FileRow from './internal/FileRow.svelte';

	let {
		label,
		id,
		required,
		disabled,
		multiple = false,
		accept,
		variant = 'dropzone',
		maxSize,
		maxFiles,
		onreject,
		status,
		messages,
		files = $bindable([]),
		onchange,
		class: className,
		'aria-describedby': describedby,
		'aria-invalid': ariaInvalid,
		...rest
	}: InputFileProps = $props();

	type Preview = { url: string; kind: 'image' | 'video' };

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
	const errorId = $derived(`${inputId}-errors`);
	const text = $derived(resolveMessages<InputFileMessages>('inputFile', defaultMessages, messages));
	const single = $derived(!multiple && files.length > 0);
	let root = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();
	let errors = $state<string[]>([]);
	const flagged = $derived(errors.length > 0 || ariaInvalid === true || ariaInvalid === 'true');
	let announcement = $state('');
	let announcementId = $state(0);

	const previews = new SvelteMap<File, Preview>();
	const loading = new SvelteSet<File>();

	/** Puts the chosen files back in the native input, so a plain form submit sends them. */
	function syncInput(): void {
		const transfer = new DataTransfer();
		for (const file of files) transfer.items.add(file);
		(input as HTMLInputElement).files = transfer.files;
	}

	$effect(() => {
		void files;
		syncInput();
	});

	$effect(() => {
		const form = input?.form;
		if (!form) return;
		const reset = () => {
			files = [];
			errors = [];
		};
		form.addEventListener('reset', reset);
		return () => form.removeEventListener('reset', reset);
	});

	/** Makes the preview of a file, unless the file left the list meanwhile. */
	async function loadPreview(file: File, kind: Preview['kind']): Promise<void> {
		const url = kind === 'image' ? await createThumbnail(file) : URL.createObjectURL(file);
		loading.delete(file);
		if (files.includes(file)) previews.set(file, { url, kind });
		else URL.revokeObjectURL(url);
	}

	$effect(() => {
		const current = files;
		untrack(() => {
			for (const file of current) {
				const kind = previewKind(file);
				if ((kind !== 'image' && kind !== 'video') || previews.has(file) || loading.has(file))
					continue;
				loading.add(file);
				void loadPreview(file, kind);
			}
			for (const [file, preview] of previews) {
				if (current.includes(file)) continue;
				URL.revokeObjectURL(preview.url);
				previews.delete(file);
			}
		});
	});

	$effect(() => () => {
		for (const preview of previews.values()) URL.revokeObjectURL(preview.url);
	});

	function announce(message: string): void {
		announcement = message;
		announcementId++;
	}

	/** Validates files, then replaces or extends the selection with the valid ones. */
	function addFiles(picked: File[]): void {
		const limits = { accept, maxSize, maxFiles };
		const next = selectFiles(picked, multiple ? files : [], limits);

		errors = next.rejections.map((rejection) => rejectionMessage(rejection, text, limits));
		if (next.rejections.length) onreject?.(next.rejections);
		if (next.added) {
			files = next.files;
			announce(text.added(next.added));
		}
	}

	function handleChange(event: Event & { currentTarget: HTMLInputElement }): void {
		addFiles(Array.from(event.currentTarget.files as FileList));
		syncInput();
		onchange?.(event);
	}

	function handlePaste(event: ClipboardEvent): void {
		const pasted = pastedFiles(event);
		if (disabled || !pasted.length) return;
		event.preventDefault();
		addFiles(pasted);
		syncInput();
	}

	async function remove(index: number): Promise<void> {
		const removed = files[index];
		files = files.filter((_, position) => position !== index);
		errors = [];
		announce(text.removed(removed.name));

		await tick();
		const buttons = (root as HTMLElement).querySelectorAll<HTMLButtonElement>('.file button');
		(buttons[Math.min(index, buttons.length - 1)] ?? input)?.focus();
	}
</script>

{#snippet fileRow(file: File, index: number)}
	<FileRow
		{file}
		preview={previews.get(file)}
		{status}
		{text}
		{disabled}
		onremove={() => remove(index)}
	/>
{/snippet}

{#snippet singleRow()}
	<ul class="files single" aria-label={text.selected}>
		{@render fileRow(files[0], 0)}
	</ul>
{/snippet}

<div bind:this={root} class={['field-group', className]}>
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}

	<DropZone
		bind:input
		attributes={rest}
		id={inputId}
		{variant}
		{multiple}
		{accept}
		{maxSize}
		{disabled}
		required={required && files.length === 0}
		{flagged}
		{single}
		row={singleRow}
		{text}
		describedby={[describedby, errors.length ? errorId : undefined].filter(Boolean).join(' ') ||
			undefined}
		onchange={handleChange}
		onpaste={handlePaste}
	/>

	{#if errors.length}
		<Notice variant="error" id={errorId}>
			{#each errors as message (message)}
				<div>{message}</div>
			{/each}
		</Notice>
	{/if}

	{#if multiple && files.length}
		<ul class="files" aria-label={text.selected}>
			{#each files as file, index (file)}
				{@render fileRow(file, index)}
			{/each}
		</ul>
	{/if}

	<span class="sr-only" role="status" aria-live="polite">
		{#key announcementId}{announcement}{/key}
	</span>
</div>

<style>
	@layer bd.components {
		.field-group {
			display: flex;
			flex-direction: column;
			width: 100%;
			min-width: min(var(--input-file-min-width), 100vw);
			contain: inline-size;
			gap: var(--gap-xs);
			margin-bottom: var(--margin-field);
		}

		.files {
			display: flex;
			flex-direction: column;
			gap: var(--gap-sm);
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.single {
			display: flex;
			flex: 1;
			min-width: 0;
			min-height: 0;
		}

		.sr-only {
			position: absolute;
			width: var(--size-hidden);
			height: var(--size-hidden);
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
