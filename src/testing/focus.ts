import { userEvent } from 'vitest/browser';

const TOKENS = {
	'--shadow-focus': '6px 6px 0 rgb(1, 2, 3)',
	'--shadow-focus-destructive': '6px 6px 0 rgb(4, 5, 6)',
	'--outline-hidden': '2px solid transparent',
	'--table-sort-focus-shadow': 'var(--shadow-focus)',
	'--offset-hover': '-2px',
	'--border-width-sm': '2px'
};

/** Pins the focus tokens on `<body>` so assertions don't depend on a theme; returns the undo. */
export function pinFocusTokens(): () => void {
	for (const [name, value] of Object.entries(TOKENS)) document.body.style.setProperty(name, value);
	return () => {
		for (const name of Object.keys(TOKENS)) document.body.style.removeProperty(name);
	};
}

/** Presses Tab until `element` has focus, the way a keyboard user reaches it. */
export async function tabTo(element: Element, limit = 60): Promise<void> {
	for (let i = 0; i < limit && document.activeElement !== element; i++) await userEvent.tab();
	if (document.activeElement !== element) throw new Error('Tab never reached the element');
}

/** Whether `element` currently draws the pinned focus shadow. */
export const hasFocusShadow = (element: Element, destructive = false): boolean =>
	getComputedStyle(element).boxShadow.includes(destructive ? 'rgb(4, 5, 6)' : 'rgb(1, 2, 3)');

/** Whether the browser's default focus ring is hidden (a transparent outline remains for forced colours). */
export function hidesDefaultRing(element: Element): boolean {
	const style = getComputedStyle(element);
	return style.outlineStyle === 'solid' && style.outlineColor === 'rgba(0, 0, 0, 0)';
}
