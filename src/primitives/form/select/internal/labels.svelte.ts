import { SvelteMap } from 'svelte/reactivity';

/**
 * Keeps the label of every mounted item of a select. Items register from their own effects, and the
 * changes are applied together by one later effect of the same flush: writing the map from each of
 * them makes mounting a long list cost the square of its length. Call it while the component
 * initialises.
 *
 * @returns The labels by value, and `register`, which returns the function removing that label.
 */
export function createLabels() {
	const labels = new SvelteMap<string, string>();
	const queued: [value: string, label: string | undefined][] = [];
	let stale = $state(false);

	function queue(value: string, label: string | undefined): void {
		queued.push([value, label]);
		stale = true;
	}

	$effect(() => {
		if (!stale) return;

		for (const [value, label] of queued.splice(0)) {
			if (label === undefined) labels.delete(value);
			else labels.set(value, label);
		}
		stale = false;
	});

	return {
		labels,
		register(value: string, label: string): () => void {
			queue(value, label);
			return () => queue(value, undefined);
		}
	};
}
