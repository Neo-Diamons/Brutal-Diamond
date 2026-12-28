import type { Attachment } from 'svelte/attachments';

/**
 * Reports whether an element is narrower than the length held by a CSS custom property.
 *
 * CSS cannot read a custom property in a container condition, so the length is resolved by a hidden
 * probe element sized by the property, and compared with the width of the element. Both are
 * observed, so the answer follows a change of the element or of the property.
 *
 * The probe is styled through `cssText`: an element can mount while a scroll event is handled,
 * where Firefox reports `top` or `right` set one by one as a scroll-linked positioning effect.
 *
 * @param breakpoint - Name of the custom property holding the width, such as `--card-breakpoint`.
 * @param onchange - Called with the first measure and whenever the answer changes.
 * @param options - With `batched`, the first measure waits for a microtask, still before paint:
 * elements mounted together are all added before the first is read, which costs one layout instead
 * of one each. Meant for elements that repeat many times on a page.
 */
export function trackNarrow(
	breakpoint: string,
	onchange: (narrow: boolean) => void,
	{ batched = false }: { batched?: boolean } = {}
): Attachment<HTMLElement> {
	return (element) => {
		let current: boolean | undefined;

		const probe = document.createElement('span');
		probe.setAttribute('aria-hidden', 'true');
		probe.dataset.probe = '';
		probe.style.cssText = `position: fixed; top: 0; right: 100%; visibility: hidden; pointer-events: none; block-size: 0; inline-size: var(${breakpoint})`;
		element.append(probe);

		const measure = () => {
			if (!element.isConnected) return;

			const narrow = element.getBoundingClientRect().width < probe.getBoundingClientRect().width;
			if (narrow === current) return;

			current = narrow;
			onchange(narrow);
		};

		const observer = new ResizeObserver(measure);
		observer.observe(element);
		observer.observe(probe);
		if (batched) queueMicrotask(measure);
		else measure();

		return () => {
			observer.disconnect();
			probe.remove();
		};
	};
}
