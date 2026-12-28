import { SvelteMap } from 'svelte/reactivity';

import { enabledValues } from '#lib/primitives/form/select/navigate';
import { matchesQuery } from '#lib/primitives/form/select/search';
import type {
	SelectItemData,
	SelectItemGroup
} from '#lib/primitives/form/select/SelectContent.svelte';
import { createLabels } from './labels.svelte';

/**
 * Tells what a select offers: from the data given to its content, whose items may not be created
 * yet, or else from the mounted items. Call it while the component initialises.
 *
 * @returns The labels by value, the two ways items make themselves known, and `reachable`, which
 * lists the values the keyboard can land on.
 */
export function createCatalog() {
	const mounted = createLabels();
	let given = $state.raw<readonly (SelectItemData | SelectItemGroup)[]>();
	const data = $derived(given?.flatMap((entry) => ('items' in entry ? entry.items : [entry])));
	const labels: ReadonlyMap<string, string> = $derived(
		data ? new SvelteMap(data.map((entry) => [entry.value, entry.label])) : mounted.labels
	);

	return {
		get labels() {
			return labels;
		},
		register: mounted.register,
		provide(items: readonly (SelectItemData | SelectItemGroup)[]): () => void {
			given = items;
			return () => (given = undefined);
		},
		reachable(control: HTMLElement, query: string): string[] {
			if (!data) return enabledValues(control);

			const shown = data.filter((entry) => !entry.disabled && matchesQuery(entry.label, query));
			return shown.map((entry) => entry.value);
		}
	};
}
