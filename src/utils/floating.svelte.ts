import type { Attachment } from 'svelte/attachments';

import { parseCssTime, playExit } from './exit';

/** Options of `floating`. */
export type FloatingOptions = {
	/** Whether the panel should be shown; read reactively. */
	open: () => boolean;
	/** Scale the panel shrinks to while it fades out. Defaults to `0.94`. */
	exitScale?: number;
	/**
	 * Element the panel is anchored to. When given, the panel grows from the point of the anchor it
	 * opens from, even when the browser flips it to another side to stay on screen.
	 */
	anchor?: () => HTMLElement | null | undefined;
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
	const { open, exitScale = 0.94, anchor, onchange } = options;

	return (panel) => {
		$effect(() => {
			const isShown = panel.matches(':popover-open');
			const shouldShow = open();
			if (shouldShow && !isShown) panel.showPopover();
			else if (!shouldShow && isShown) panel.hidePopover();
		});

		const animateExit = (event: Event): void => {
			const isClosing = (event as ToggleEvent).newState === 'closed';
			if (!isClosing) return;
			const styles = getComputedStyle(panel);
			const x = styles.getPropertyValue('--bd-panel-scale-x').trim();
			const y = styles.getPropertyValue('--bd-panel-scale-y').trim();
			playExit(panel, { scale: x && y ? `${x} ${y}` : exitScale });
		};
		const report = (event: Event): void => {
			if ((event as ToggleEvent).newState === 'open') {
				const anchorElement = anchor?.();
				if (anchorElement) growFrom(panel, anchorElement, exitScale);
			}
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

/**
 * Offset, in pixels from the start of the panel, of the point of the anchor the panel opens from
 * along one axis: its start or end edge when it sits beyond the anchor or flush with it, otherwise
 * the centre of the anchor.
 *
 * @param panel - Start and end of the panel on the axis.
 * @param anchor - Start and end of the anchor on the axis.
 */
function originOnAxis(panel: [number, number], anchor: [number, number]): number {
	const [panelStart, panelEnd] = panel;
	const [anchorStart, anchorEnd] = anchor;
	const tolerance = 1;

	if (panelStart >= anchorEnd - tolerance) return 0;
	if (panelEnd <= anchorStart + tolerance) return panelEnd - panelStart;
	if (Math.abs(panelStart - anchorStart) <= tolerance) return 0;
	if (Math.abs(panelEnd - anchorEnd) <= tolerance) return panelEnd - panelStart;

	const centre = (anchorStart + anchorEnd) / 2;
	return Math.min(Math.max(centre, panelStart), panelEnd) - panelStart;
}

/**
 * Whether the panel grows along an axis: when it sits beyond the anchor on it, or when it is
 * larger than the anchor on it. A panel as wide as its trigger then only grows vertically.
 *
 * @param panel - Start and end of the panel on the axis.
 * @param anchor - Start and end of the anchor on the axis.
 */
function growsOnAxis(panel: [number, number], anchor: [number, number]): boolean {
	const tolerance = 1;
	const isBeyond = panel[0] >= anchor[1] - tolerance || panel[1] <= anchor[0] + tolerance;
	const isLarger = Math.abs(panel[1] - panel[0] - (anchor[1] - anchor[0])) > tolerance;

	return isBeyond || isLarger;
}

/**
 * Makes a shown panel grow from the corner or edge nearest its anchor, along the axes where it is
 * larger than or beyond the anchor, measured where the browser actually placed it, so the
 * animation follows a flip to the opposite side.
 *
 * @param panel - The panel that has just been shown.
 * @param anchor - The element the panel is anchored to.
 * @param from - Scale the panel starts from on the axes it grows on.
 */
function growFrom(panel: HTMLElement, anchor: HTMLElement, from: number): void {
	const rect = panel.getBoundingClientRect();
	const scale = new DOMMatrix(getComputedStyle(panel).transform);
	const [originX, originY] = getComputedStyle(panel).transformOrigin.split(' ').map(parseFloat);
	const box = {
		left: rect.left - originX * (1 - scale.a),
		top: rect.top - originY * (1 - scale.d),
		width: panel.offsetWidth,
		height: panel.offsetHeight
	};
	const target = anchor.getBoundingClientRect();
	const horizontal: [number, number] = [box.left, box.left + box.width];
	const vertical: [number, number] = [box.top, box.top + box.height];
	const x = originOnAxis(horizontal, [target.left, target.right]);
	const y = originOnAxis(vertical, [target.top, target.bottom]);
	const scaleX = growsOnAxis(horizontal, [target.left, target.right]) ? from : 1;
	const scaleY = growsOnAxis(vertical, [target.top, target.bottom]) ? from : 1;

	panel.style.transformOrigin = `${x}px ${y}px`;
	panel.style.setProperty('--bd-panel-scale-x', String(scaleX));
	panel.style.setProperty('--bd-panel-scale-y', String(scaleY));

	const styles = getComputedStyle(panel);
	const duration = parseCssTime(styles.getPropertyValue('--duration-overlay'));
	if (duration <= 0) return;

	panel.animate([{ transform: `scale(${scaleX}, ${scaleY})` }, { transform: 'none' }], {
		duration,
		easing: styles.getPropertyValue('--ease-pop').trim() || 'ease'
	});
}
