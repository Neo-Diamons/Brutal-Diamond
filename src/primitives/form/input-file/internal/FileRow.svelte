<script lang="ts">
	import { Button } from '#lib/primitives/button';
	import { extensionOf, formatSize, previewKind } from '#lib/primitives/form/input-file/file-utils';
	import type { defaultMessages } from '#lib/primitives/form/input-file/selection';
	import type { InputFileStatus } from '#lib/primitives/form/input-file/InputFile.svelte';

	let {
		file,
		preview,
		status,
		text,
		disabled,
		onremove
	}: {
		/** File shown by the row. */
		file: File;
		/** Picture or video of the file, once it is ready. */
		preview?: { url: string; kind: 'image' | 'video' };
		/** Upload state of a file. */
		status?: (file: File) => InputFileStatus | undefined;
		/** Texts of the field. */
		text: typeof defaultMessages;
		/** Prevents removing the file. */
		disabled?: boolean | null;
		/** Called to remove the file. */
		onremove: () => void;
	} = $props();

	const state = $derived(status?.(file));
</script>

<li class={['file', { failed: !!state?.error }]}>
	{#if preview?.kind === 'image'}
		<img class="thumb" src={preview.url} alt="" />
	{:else if preview?.kind === 'video'}
		<video
			class="thumb"
			src={`${preview.url}#t=0.1`}
			muted
			preload="metadata"
			aria-hidden="true"
			tabindex="-1"
		></video>
	{:else if previewKind(file) === 'audio'}
		<span class="thumb ext" aria-hidden="true">
			<svg class="note" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<path
					d="M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Zm11-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z"
					stroke-width="2.5"
					stroke-linecap="square"
				/>
			</svg>
		</span>
	{:else}
		<span class="thumb ext" aria-hidden="true">{previewKind(file) ? '' : extensionOf(file)}</span>
	{/if}
	<span class="meta">
		<span class="name">{file.name}</span>
		{#if state?.error}
			<span class="error">
				<svg class="alert" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor">
					<path d="M12 3 2 21h20L12 3Zm0 7v5m0 3v.01" stroke-width="2.5" stroke-linecap="square" />
				</svg>
				{`${state.error}`}
			</span>
		{:else}
			<span class="size">
				{formatSize(file.size)}{#if state?.done}&nbsp;· {`${text.uploaded}`}{/if}
			</span>
		{/if}
		{#if !state?.error && state?.progress !== undefined && !state.done}
			<progress class="progress" max="100" value={state.progress} aria-label={file.name}></progress>
		{/if}
	</span>
	<Button variant="outline" icon {disabled} aria-label={text.remove(file.name)} onclick={onremove}>
		<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor">
			<path d="M6 6l12 12M18 6 6 18" stroke-width="3" stroke-linecap="square" />
		</svg>
	</Button>
</li>

<style>
	@layer bd.components {
		:global(:where(.dropzone).disabled) .size {
			color: inherit;
		}

		.file {
			display: flex;
			align-items: center;
			gap: var(--gap-sm);
			padding: var(--gap-xs) var(--gap-sm);

			font: var(--font-field);
			color: var(--color-ink);
			background-color: var(--bg-main);
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);

			--border-thin: var(--border-sm);
			--border-outline: var(--border-sm);
			--shadow-flat: var(--shadow-none);
			--shadow-hover: var(--shadow-none);
			--shadow-pressed: var(--shadow-none);
			--offset-hover: var(--size-none);
			--offset-press: var(--size-none);

			border: var(--border-width-thin) solid var(--color-line);
			border-radius: var(--radius);
			box-shadow: var(--shadow-control);
		}

		.file.failed {
			border-color: var(--bg-destructive);
		}

		.file :global(.btn) {
			z-index: 1;
			flex-shrink: 0;
			width: fit-content;
			margin-bottom: 0;
		}

		.file :global(.btn svg) {
			width: var(--icon-size-sm);
			height: var(--icon-size-sm);
		}

		.thumb {
			flex-shrink: 0;
			width: var(--input-file-thumb-size);
			height: var(--input-file-thumb-size);
			object-fit: contain;
			background-color: var(--bg-surface-muted);
			border: var(--border-sm);
		}

		.ext {
			display: flex;
			align-items: center;
			justify-content: center;
			font: var(--font-caption);
			text-transform: var(--text-transform);
		}

		.note {
			width: 60%;
			height: 60%;
		}

		.meta {
			display: flex;
			flex: 1;
			flex-direction: column;
			min-width: 0;
			text-align: start;
		}

		.name {
			display: block;
			width: 0;
			min-width: 100%;
			overflow: hidden;
			font-weight: var(--font-weight-bold);
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.size {
			color: var(--color-muted);
		}

		.error {
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
		}

		.alert {
			flex-shrink: 0;
			width: var(--icon-size-sm);
			height: var(--icon-size-sm);
			color: var(--bg-destructive);
		}

		:global(.files:not(.single)) .file {
			position: relative;
		}

		:global(.files:not(.single)) .progress {
			position: absolute;
			inset-inline: 0;
			bottom: 0;
			width: auto;
			height: var(--space-2);
			border-width: var(--border-width-sm) 0 0;
		}

		.progress {
			appearance: none;
			width: 100%;
			height: var(--gap-xs);
			border: var(--border-sm);
			background-color: var(--bg-surface-muted);
		}

		.progress::-webkit-progress-bar {
			background-color: var(--bg-surface-muted);
		}

		.progress::-webkit-progress-value {
			background-color: var(--button-primary-bg);
		}

		.progress::-moz-progress-bar {
			background-color: var(--button-primary-bg);
		}

		:global(:where(.dropzone).filled) .file {
			flex: 1;
			flex-direction: row;
			align-items: center;
			justify-content: center;
			gap: var(--gap-sm);
			min-height: 0;
			padding: 0;
			border: none;
			box-shadow: var(--shadow-none);
			background-color: transparent;
		}

		:global(:where(.dropzone).filled) .meta {
			flex: 0 1 auto;
		}

		:global(:where(.dropzone).filled) .name {
			width: auto;
			max-width: 100%;
			min-width: 0;
		}

		:global(:where(.dropzone).filled) .file :global(.btn) {
			position: absolute;
			top: var(--gap-xs);
			inset-inline-end: var(--gap-xs);
		}

		:global(:where(.dropzone).compact.filled) .file {
			justify-content: flex-start;
			flex: none;
			block-size: 1lh;
		}

		:global(:where(.dropzone).compact.filled) .thumb {
			align-self: center;
			width: var(--input-file-compact-thumb-size);
			height: var(--input-file-compact-thumb-size);
		}

		:global(:where(.dropzone).compact.filled) .meta {
			flex: 1;
			flex-direction: row;
			align-items: center;
			gap: var(--gap-xs);
		}

		:global(:where(.dropzone).compact.filled) .ext {
			display: none;
		}

		:global(:where(.dropzone).compact.filled) .name {
			flex: 0 1 auto;
			width: auto;
			min-width: 0;
		}

		:global(:where(.dropzone).compact.filled) :is(.size, .error) {
			flex: 0 1 auto;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		:global(:where(.dropzone).compact.filled) .progress {
			flex: 0 0 var(--input-file-compact-progress-width);
			width: var(--input-file-compact-progress-width);
		}

		:global(:where(.dropzone).compact.filled) .file :global(.btn) {
			position: static;
			align-self: center;
		}
	}
</style>
