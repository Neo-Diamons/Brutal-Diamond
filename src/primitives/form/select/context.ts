import { getContext } from 'svelte';

import type { SelectItemData, SelectItemGroup } from './SelectContent.svelte';

/** Context key under which `Select.Root` shares its state with its parts. */
export const SELECT = Symbol.for('bd-select');

/** Context key under which `Select.Group` lets its items report whether they match the search. */
export const SELECT_GROUP = Symbol.for('bd-select-group');

/** State `Select.Group` shares with its `Select.Item`s. */
export type SelectGroupContext = {
	/** Reports whether an item shows; returns the function that withdraws the report. */
	setVisible: (value: string, visible: boolean) => () => void;
};

/** State `Select.Root` shares with `Select.Trigger`, `Select.Content` and `Select.Item`. */
export type SelectContext = {
	/** Value of the chosen item. The first chosen one when several can be. */
	readonly value: string | undefined;
	/** Values of every chosen item. */
	readonly values: readonly string[];
	/** Whether several items can be chosen. */
	readonly multiple: boolean;
	/** Label of the chosen item, once that item is mounted. */
	readonly selectedLabel: string | undefined;
	/** Labels of the chosen items that are mounted, in the order they were chosen. */
	readonly selectedLabels: readonly { value: string; label: string }[];
	/** Whether the list is shown. */
	readonly open: boolean;
	/** Whether the whole select is disabled. */
	readonly disabled: boolean;
	/** Whether a value is required. */
	readonly required: boolean;
	/** Value of the item the keyboard is on. */
	readonly activeValue: string | undefined;
	/** DOM id of the trigger. */
	readonly triggerId: string;
	/** DOM id of the label, when the select has one. */
	readonly labelId: string | undefined;
	/** DOM id of the list. */
	readonly listboxId: string;
	/** CSS anchor name the list is positioned against. */
	readonly anchorName: string;
	/** What the user typed in the search field. */
	readonly query: string;
	/** Whether at least one mounted item matches the search. */
	readonly hasMatch: boolean;
	/** DOM id of the item with this value. */
	optionId: (value: string) => string;
	/** Registers a mounted item's label; returns the function that unregisters it. */
	register: (value: string, label: string) => () => void;
	/** Gives the data of every item, created or not; returns the function that withdraws it. */
	provide: (items: readonly (SelectItemData | SelectItemGroup)[]) => () => void;
	/** Whether the item with this value is chosen. */
	isSelected: (value: string) => boolean;
	/**
	 * Chooses the item with this value and closes the list. When several items can be chosen, it
	 * toggles the item and keeps the list open.
	 */
	select: (value: string) => void;
	/** Moves the keyboard highlight to the item with this value. */
	setActive: (value: string) => void;
	/** Replaces the search text and moves the highlight to the first match. */
	setQuery: (query: string) => void;
	/** Whether the user typed a character recently enough for a space to belong to the search. */
	readonly isTyping: boolean;
	/** Highlights the item a native select would jump to after this typed character. */
	type: (char: string) => void;
	/** Shows the list. */
	show: () => void;
	/** Hides the list. */
	hide: () => void;
	/** Shows or hides the list. */
	toggle: () => void;
	/** Moves the highlight to the next or previous enabled item. */
	move: (step: 1 | -1) => void;
	/** Moves the highlight to the first or last enabled item. */
	jump: (edge: 'first' | 'last') => void;
	/** Chooses the highlighted item. */
	selectActive: () => void;
};

/**
 * Reads the state of the enclosing `Select.Root`.
 *
 * @param part - Name of the calling component, used in the error message.
 * @param root - Name of the root the caller belongs to, used in the error message.
 * @throws When called outside that root.
 */
export function getSelect(part: string, root = 'Select.Root'): SelectContext {
	const select = getContext<SelectContext | undefined>(SELECT);
	if (!select) throw new Error(`${part} must be used inside ${root}`);
	return select;
}
