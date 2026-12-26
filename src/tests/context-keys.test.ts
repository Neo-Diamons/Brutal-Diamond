import { describe, expect, it } from 'vitest';

import { ACCORDION } from '#lib/primitives/accordion/context';
import { RADIO } from '#lib/primitives/form/radio/context';
import { SELECT, SELECT_GROUP } from '#lib/primitives/form/select/context';
import { LAYOUT } from '#lib/primitives/layout/context';
import { LIST } from '#lib/primitives/list/context';
import { TABS } from '#lib/primitives/tabs/context';
import { NARROW } from '#lib/utils/narrow/narrow-context';

describe('context keys', () => {
	it.each([
		['accordion', ACCORDION, 'bd-accordion'],
		['select', SELECT, 'bd-select'],
		['select group', SELECT_GROUP, 'bd-select-group'],
		['radio', RADIO, 'bd-radio'],
		['layout', LAYOUT, 'bd-layout'],
		['list', LIST, 'bd-list'],
		['tabs', TABS, 'bd-tabs'],
		['narrow', NARROW, 'bd-narrow']
	])('is shared across module reloads for %s', (_name, key, name) => {
		expect(Symbol.keyFor(key)).toBe(name);
	});
});
