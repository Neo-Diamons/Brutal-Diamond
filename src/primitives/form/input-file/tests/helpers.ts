/** A plain text file. */
export const text = (name: string, content = 'hello') =>
	new File([content], name, { type: 'text/plain' });

/** A valid 1x1 PNG image. */
export const pixel = () =>
	new File(
		[
			Uint8Array.from(
				atob(
					'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
				),
				(c) => c.charCodeAt(0)
			)
		],
		'dot.png',
		{ type: 'image/png' }
	);
