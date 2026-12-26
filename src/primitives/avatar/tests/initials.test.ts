import { describe, expect, it } from 'vitest';

import { getInitials } from '#lib/primitives/avatar/initials';

describe('getInitials', () => {
	it.each([
		['Ada Lovelace', 'AL'],
		['grace hopper', 'GH'],
		['Madonna', 'M'],
		['  Jean   Claude  Van Damme ', 'JD'],
		['édith piaf', 'ÉP'],
		['', ''],
		['   ', '']
	])('turns %j into %j', (name, expected) => {
		expect(getInitials(name)).toBe(expected);
	});
});
