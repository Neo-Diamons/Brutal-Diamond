import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

addons.setConfig({
	theme: create({
		base: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
		brandTitle: 'Brutal Diamond',
		brandUrl: 'https://github.com/Neo-Diamons/Brutal-Diamond',
		brandTarget: '_blank'
	})
});
