import { describe, expect, it } from 'vitest';

import { ACCORDION } from './accordion/context';
import { RADIO } from './form/radio/context';
import { SELECT, SELECT_GROUP } from './form/select/context';
import { LAYOUT } from './layout/context';
import { LIST } from './list/context';
import { TABS } from './tabs/context';
import { NARROW } from '#lib/utils/narrow-context';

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
