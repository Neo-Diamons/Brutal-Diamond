/**
 * Lists the chosen values of a select, whether it holds one or several, without duplicates.
 *
 * @param value - Value bound to the select.
 */
export function toValues(value: string | string[] | undefined): string[] {
	if (value === undefined) return [];
	if (Array.isArray(value)) return [...new Set(value)];

	return [value];
}

/**
 * Adds a value to the chosen ones, or removes it when already chosen.
 *
 * @param values - Values chosen so far.
 * @param target - Value of the item the user picked.
 */
export function toggleValue(values: readonly string[], target: string): string[] {
	if (values.includes(target)) return values.filter((entry) => entry !== target);

	return [...values, target];
}

/**
 * Joins the labels of the chosen items for display in a trigger.
 *
 * @param labels - Labels of the chosen items.
 */
export function joinLabels(labels: readonly string[]): string {
	return labels.join(', ');
}
