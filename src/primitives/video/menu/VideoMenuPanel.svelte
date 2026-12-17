<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** Props of `VideoMenuPanel`, the panel that holds the settings menu of `Video`. */
	export type VideoMenuPanelProps = {
		/** Id of the panel, for the button that opens it. */
		id: string;
		/** Accessible name of the panel. */
		label: string;
		/** Whether the panel is shown. */
		open: boolean;
		/** Called when the panel asks to close, with whether focus should return to its button. */
		onclose: (restoreFocus: boolean) => void;
		/** The lines of the first page. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext, tick } from 'svelte';

	import {
		ROOT_PAGE,
		VIDEO_MENU,
		VIDEO_MENU_PAGE,
		type VideoMenuContext,
		type VideoMenuPageContext
	} from './context';

	let { id, label, open, onclose, children }: VideoMenuPanelProps = $props();

	let panel = $state<HTMLDivElement>();
	let path = $state<string[]>([ROOT_PAGE]);

	const current = $derived(path[path.length - 1]);

	setContext<VideoMenuContext>(VIDEO_MENU, {
		get path() {
			return path;
		},
		get current() {
			return current;
		},
		push(next) {
			path = [...path, next];
			void focusFirstRow();
		},
		back() {
			void goBack();
		},
		close() {
			onclose(true);
		}
	});

	setContext<VideoMenuPageContext>(VIDEO_MENU_PAGE, {
		id: ROOT_PAGE,
		get active() {
			return current === ROOT_PAGE;
		}
	});

	$effect(() => {
		if (!open) return;

		path = [ROOT_PAGE];
		void tick().then(place);
		void focusFirstRow();
	});

	function rows(): HTMLElement[] {
		if (!panel) return [];

		const all = panel.querySelectorAll<HTMLElement>('[data-row]');

		return [...all].filter((row) => !row.matches(':disabled'));
	}

	async function focusFirstRow(): Promise<void> {
		await tick();
		rows()[0]?.focus();
	}

	function place(): void {
		if (!panel) return;

		panel.style.setProperty('translate', 'none');

		const frame = panel.closest<HTMLElement>('[role="group"]');
		const anchor = panel.parentElement;
		if (!frame || !anchor) return;

		const edge = parseFloat(getComputedStyle(panel).marginLeft) || 0;
		const bounds = frame.getBoundingClientRect();
		const box = panel.getBoundingClientRect();
		const target = anchor.getBoundingClientRect();

		const centered = target.left + target.width / 2 - box.width / 2;
		const lowest = bounds.left + edge;
		const highest = Math.max(lowest, bounds.right - edge - box.width);
		const left = Math.min(Math.max(centered, lowest), highest);

		panel.style.setProperty('translate', `${left - box.left}px 0`);
	}

	async function goBack(): Promise<void> {
		if (path.length < 2) return;

		const leaving = current;
		path = path.slice(0, -1);

		await tick();
		const opener = panel?.querySelector<HTMLElement>(`[data-page-row="${leaving}"]`);
		(opener ?? rows()[0])?.focus();
	}

	function moveFocus(step: number, target: HTMLElement): void {
		const all = rows();
		const index = all.indexOf(target);
		const next = index === -1 ? 0 : (index + step + all.length) % all.length;

		all[next]?.focus();
	}

	function handleKeydown(event: KeyboardEvent): void {
		const target = event.target as HTMLElement;
		const isRange = target.matches('input[type="range"]');
		const isRtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
		const forward = isRtl ? 'ArrowLeft' : 'ArrowRight';
		const backward = isRtl ? 'ArrowRight' : 'ArrowLeft';

		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();

			if (path.length > 1) void goBack();
			else onclose(true);

			return;
		}

		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			moveFocus(event.key === 'ArrowDown' ? 1 : -1, target);
			return;
		}

		if (event.key === 'Home' && !isRange) {
			event.preventDefault();
			rows()[0]?.focus();
			return;
		}

		if (event.key === 'End' && !isRange) {
			event.preventDefault();
			rows().at(-1)?.focus();
			return;
		}

		if (isRange) return;

		if (event.key === forward && target.matches('[data-page-row]')) {
			event.preventDefault();
			target.click();
			return;
		}

		if (event.key === backward && path.length > 1) {
			event.preventDefault();
			void goBack();
		}
	}
</script>

<svelte:window onresize={open ? place : undefined} />

{#if open}
	<div
		bind:this={panel}
		{id}
		class="panel"
		role="dialog"
		tabindex="-1"
		aria-label={label}
		data-video-menu=""
		onkeydown={handleKeydown}
	>
		{@render children?.()}
	</div>
{/if}

<style>
	@layer bd.components {
		.panel {
			position: absolute;
			inset-block-end: calc(100% + var(--video-controls-gap));
			inset-inline-start: 50%;
			box-sizing: border-box;
			margin-inline: var(--video-menu-edge);
			overflow-y: auto;
			width: var(--video-menu-width);
			max-width: 90vw;
			max-height: var(--video-menu-max-height);
			padding: var(--video-menu-padding);
			border-radius: var(--radius);
			background-color: var(--video-menu-bg);
			color: var(--video-controls-fg);
			pointer-events: auto;
		}
	}
</style>
