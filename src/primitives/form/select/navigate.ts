import type { SelectContext } from './context';

/**
 * Runs the select action bound to a navigation key.
 *
 * @param select - State of the enclosing `Select.Root`.
 * @param event - Key press received by the trigger or the search field.
 * @param keys - Keys to handle; the others are left to the browser.
 * @returns Whether the key was handled.
 */
export function navigate(
	select: SelectContext,
	event: KeyboardEvent,
	keys: readonly string[]
): boolean {
	const toggleOrChoose = () => (select.open ? select.selectActive() : select.show());
	const actions: Record<string, () => void> = {
		ArrowDown: () => select.move(1),
		ArrowUp: () => select.move(-1),
		Home: () => select.jump('first'),
		End: () => select.jump('last'),
		Escape: select.hide,
		Tab: select.hide,
		Enter: toggleOrChoose,
		' ': toggleOrChoose
	};
	const action = actions[event.key];
	if (!action || !keys.includes(event.key)) return false;

	if (event.key !== 'Tab') event.preventDefault();
	action();
	return true;
}

/**
 * Lists the values of the options the user can reach, in the order they are shown.
 *
 * @param control - Element holding the options.
 */
export function enabledValues(control: HTMLElement): string[] {
	const selector = '[role="option"]:not([aria-disabled="true"], [hidden])';
	const options = control.querySelectorAll<HTMLElement>(selector);
	return Array.from(options, (option) => option.dataset.value as string);
}

/**
 * Picks the value next to the active one, stopping at both ends.
 *
 * @param values - Values in the order they are shown.
 * @param active - Value currently highlighted.
 * @param step - `1` for the next one, `-1` for the previous one.
 */
export function stepped(
	values: string[],
	active: string | undefined,
	step: 1 | -1
): string | undefined {
	const current = active === undefined ? -1 : values.indexOf(active);
	return values[Math.min(Math.max(current + step, 0), values.length - 1)];
}
