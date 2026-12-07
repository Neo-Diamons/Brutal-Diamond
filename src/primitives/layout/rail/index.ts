import RailRoot from './RailRoot.svelte';
import RailItem from './RailItem.svelte';
import RailHeader from './RailHeader.svelte';
import RailFooter from './RailFooter.svelte';

/** Parts of a rail: `Rail.Root`, `Rail.Header`, `Rail.Item` and `Rail.Footer`. */
export const Rail = {
	Root: RailRoot,
	Header: RailHeader,
	Item: RailItem,
	Footer: RailFooter
};

export type { RailRootProps } from './RailRoot.svelte';
export type { RailHeaderProps } from './RailHeader.svelte';
export type { RailItemProps } from './RailItem.svelte';
export type { RailFooterProps } from './RailFooter.svelte';
