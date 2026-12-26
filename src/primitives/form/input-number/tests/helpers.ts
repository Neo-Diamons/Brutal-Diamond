import { page } from 'vitest/browser';

/** Pastes text the way the browser does: a cancelable `beforeinput`, then the insertion and an `input` event. */
export function paste(input: HTMLInputElement, text: string): void {
	const beforeInput = new InputEvent('beforeinput', {
		inputType: 'insertFromPaste',
		data: text,
		cancelable: true,
		bubbles: true
	});
	if (!input.dispatchEvent(beforeInput)) return;

	const start = input.selectionStart ?? input.value.length;
	const end = input.selectionEnd ?? start;
	input.setRangeText(text, start, end, 'end');
	input.dispatchEvent(
		new InputEvent('input', { inputType: 'insertFromPaste', data: text, bubbles: true })
	);
}

/** The input of the spin button with this name. */
export function field(name: string): HTMLInputElement {
	return page.getByRole('spinbutton', { name }).element() as HTMLInputElement;
}
