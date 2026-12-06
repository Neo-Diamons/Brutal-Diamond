import RadioRoot from './RadioRoot.svelte';
import RadioItem from './RadioItem.svelte';

/** Parts of a radio group: `Radio.Root` and `Radio.Item`. */
export const Radio = {
	Root: RadioRoot,
	Item: RadioItem
};

export type { RadioRootProps } from './RadioRoot.svelte';
export type { RadioItemProps } from './RadioItem.svelte';
