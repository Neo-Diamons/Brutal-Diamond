/** Screen sizes a story can be resized to. */
export const devices = [
	{ title: 'Desktop', width: '', height: '', className: 'bd-device-desktop' },
	{ title: 'Tablet', width: '834px', height: '1112px', className: 'bd-device-tablet' },
	{ title: 'Phone', width: '390px', height: '844px', className: 'bd-device-phone' }
];

const overlayClass = 'bd-device-overlay';
const observers = new WeakMap<HTMLElement, ResizeObserver>();

/**
 * Shows the width a resized story has in a badge on the corner of its frame, compared with the
 * breakpoint it adapts to when there is one.
 *
 * @param canvas - Element of the story, resized by the device buttons.
 * @param fixed - Whether the device sets a width. Otherwise the story fills its frame.
 * @param breakpoint - Width the story adapts to, as a CSS length such as `30rem`.
 */
const showBadge = (canvas: HTMLElement, fixed: boolean, breakpoint?: string) => {
	const frame = canvas.closest<HTMLElement>('.docs-story') ?? canvas;
	frame.querySelector(`.${overlayClass}`)?.remove();
	observers.get(frame)?.disconnect();

	frame.style.position = 'relative';
	const badge = document.createElement('span');
	badge.className = overlayClass;
	badge.setAttribute('aria-hidden', 'true');
	frame.append(badge);

	let limit = 0;
	if (breakpoint) {
		const probe = document.createElement('span');
		probe.style.position = 'absolute';
		probe.style.visibility = 'hidden';
		probe.style.inlineSize = breakpoint;
		frame.append(probe);
		limit = probe.getBoundingClientRect().width;
		probe.remove();
	}

	const measure = () => {
		if (fixed) return canvas.getBoundingClientRect().width;
		const style = getComputedStyle(frame);
		return (
			frame.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd)
		);
	};

	const observer = new ResizeObserver(() => {
		const width = Math.round(measure());
		badge.textContent = breakpoint
			? `${width}px ${width < limit ? '<' : '≥'} ${breakpoint}`
			: `${width}px`;
	});
	observer.observe(frame);
	observer.observe(canvas);
	observers.set(frame, observer);
};

/**
 * Builds the canvas actions of a docs page that resize the story to each device.
 *
 * Pass the result to `parameters.docs.canvas.additionalActions`.
 *
 * @param breakpoint - Width the story adapts to, as a CSS length such as `30rem`. When set, the
 * width badge compares the story with it.
 */
export const deviceActions = (breakpoint?: string) =>
	devices.map(({ title, width, height, className }) => ({
		title,
		className,
		onClick: () => {
			let block = document.activeElement?.parentElement;
			while (block && !block.querySelector('[id^="story--"][id$="-inner"]')) {
				block = block.parentElement;
			}
			const canvas = block?.querySelector<HTMLElement>('[id^="story--"][id$="-inner"]');
			if (!canvas) return;
			canvas.style.width = width;
			canvas.style.setProperty('--shell-story-height', height);
			canvas.style.maxWidth = '100%';
			canvas.style.marginInline = 'auto';
			showBadge(canvas, width !== '', breakpoint);
		}
	}));
