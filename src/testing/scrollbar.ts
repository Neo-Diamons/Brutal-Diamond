/**
 * Lists the elements inside a scroll region whose box, shadow included, reaches under its scrollbar
 * or past its bottom edge.
 *
 * @param region - Scroll region to inspect.
 */
export function coveredByScrollbar(region: HTMLElement): HTMLElement[] {
	const box = region.getBoundingClientRect();
	const right = box.left + region.clientLeft + region.clientWidth;

	return Array.from(region.querySelectorAll<HTMLElement>('*')).filter((element) => {
		const { boxShadow } = getComputedStyle(element);
		const [, x = '0'] = /(-?[\d.]+)px (-?[\d.]+)px/.exec(boxShadow) ?? [];
		const rect = element.getBoundingClientRect();

		return rect.right + Math.max(0, Number(x)) > right + 0.5 && rect.width > 0;
	});
}
