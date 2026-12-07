import { getContext } from 'svelte';

/** Context key under which `Radio.Root` shares its state with its items. */
export const RADIO = Symbol.for('bd-radio');

/** State `Radio.Root` shares with each `Radio.Item`. */
export type RadioContext = {
	/** Value of the selected item. */
	readonly value: string | undefined;
	/** Name shared by every radio of the group. */
	readonly name: string;
	/** Whether the whole group is disabled. */
	readonly disabled: boolean;
	/** Whether a choice is required. */
	readonly required: boolean;
	/** Selects the item with this value. */
	select: (value: string) => void;
};

/**
 * Reads the state of the enclosing `Radio.Root`.
 *
 * @param part - Name of the calling component, used in the error message.
 * @throws When called outside a `Radio.Root`.
 */
export function getRadio(part: string): RadioContext {
	const radio = getContext<RadioContext | undefined>(RADIO);
	if (!radio) throw new Error(`${part} must be used inside Radio.Root`);
	return radio;
}
