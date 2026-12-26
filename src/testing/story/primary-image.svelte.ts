/**
 * Builds a placeholder image painted with the primary colour of the current theme, for stories.
 * The URL is rebuilt when the theme or the colour mode changes.
 *
 * @param width - Width of the image.
 * @param height - Height of the image.
 * @returns An object whose `src` is the current image URL.
 */
export function primaryImage(width: number, height: number): { readonly src: string } {
	let color = $state(readPrimary());

	$effect(() => {
		const root = document.documentElement;
		const observer = new MutationObserver(() => (color = readPrimary()));
		observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });

		return () => observer.disconnect();
	});

	return {
		get src() {
			const fill = encodeURIComponent(color);
			return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><rect width='${width}' height='${height}' fill='${fill}'/></svg>`;
		}
	};
}

function readPrimary(): string {
	return getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
}
