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
