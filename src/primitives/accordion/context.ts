import { getContext, setContext } from 'svelte';

/** Context key under which `Accordion.Root` shares its state with its items. */
export const ACCORDION = Symbol.for('bd-accordion');

/** Shared state of an `Accordion`, read by its items. */
export type AccordionContext = {
	/** Native group name; items sharing it open one at a time. Undefined when several can be open. */
	name: string | undefined;
};

export const setAccordionContext = (context: AccordionContext) => setContext(ACCORDION, context);

export const getAccordionContext = (): AccordionContext | undefined =>
	getContext<AccordionContext | undefined>(ACCORDION);
