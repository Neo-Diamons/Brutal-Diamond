import type { Attachment } from 'svelte/attachments';

import { playExit } from './exit';

/** Options of `floating`. */
export type FloatingOptions = {
	/** Whether the panel should be shown; read reactively. */
	open: () => boolean;
	/** Scale the panel shrinks to while it fades out. Defaults to `0.94`. */
	exitScale?: number;
	/** Called each time the browser opens or closes the panel, including Escape and outside clicks. */
	onchange?: (open: boolean, panel: HTMLElement) => void;
};

/**
 * Attachment that drives a native popover panel: it shows and hides it in step with `open`, fades
 * it out on close, and reports the changes the browser makes on its own.
 *
 * @param options - State to follow and callbacks.
 */
export function floating(options: FloatingOptions): Attachment<HTMLElement> {
	const { open, exitScale = 0.94, onchange } = options;

	return (panel) => {
		$effect(() => {
			const isShown = panel.matches(':popover-open');
			const shouldShow = open();
			if (shouldShow && !isShown) panel.showPopover();
			else if (!shouldShow && isShown) panel.hidePopover();
		});

		const animateExit = (event: Event): void => {
			const isClosing = (event as ToggleEvent).newState === 'closed';
			if (isClosing) playExit(panel, { scale: exitScale });
		};
		const report = (event: Event): void => {
			onchange?.((event as ToggleEvent).newState === 'open', panel);
		};

		panel.addEventListener('beforetoggle', animateExit);
		panel.addEventListener('toggle', report);

		return () => {
			panel.removeEventListener('beforetoggle', animateExit);
			panel.removeEventListener('toggle', report);
		};
	};
}
