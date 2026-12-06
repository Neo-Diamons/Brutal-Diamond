import AccordionRoot from './AccordionRoot.svelte';
import AccordionItem from './AccordionItem.svelte';

/** Parts of an accordion: `Accordion.Root` and `Accordion.Item`. */
export const Accordion = {
	Root: AccordionRoot,
	Item: AccordionItem
};

export type { AccordionRootProps } from './AccordionRoot.svelte';
export type { AccordionHeadingLevel, AccordionItemProps } from './AccordionItem.svelte';
