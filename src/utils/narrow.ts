import type { Attachment } from 'svelte/attachments';

/**
 * Reports whether an element is narrower than the length held by a CSS custom property.
 *
 * CSS cannot read a custom property in a container condition, so the length is resolved by a hidden
 * probe element sized by the property, and compared with the width of the element. Both are
 * observed, so the answer follows a change of the element or of the property.
 *
 * @param breakpoint - Name of the custom property holding the width, such as `--card-breakpoint`.
 * @param onchange - Called with the first measure and whenever the answer changes.
 */
export function trackNarrow(
	breakpoint: string,
	onchange: (narrow: boolean) => void
): Attachment<HTMLElement> {
	return (element) => {
		let current: boolean | undefined;

		const probe = document.createElement('span');
		probe.setAttribute('aria-hidden', 'true');
		probe.dataset.probe = '';
		probe.style.position = 'fixed';
		probe.style.top = '0';
		probe.style.right = '100%';
		probe.style.visibility = 'hidden';
		probe.style.pointerEvents = 'none';
		probe.style.blockSize = '0';
		probe.style.inlineSize = `var(${breakpoint})`;
		element.append(probe);

		const measure = () => {
			const narrow = element.getBoundingClientRect().width < probe.getBoundingClientRect().width;
			if (narrow === current) return;

			current = narrow;
			onchange(narrow);
		};

		const observer = new ResizeObserver(measure);
		observer.observe(element);
		observer.observe(probe);
		measure();

		return () => {
			observer.disconnect();
			probe.remove();
		};
	};
}
