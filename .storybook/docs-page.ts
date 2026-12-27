import { createElement, Fragment, useContext, type ReactElement } from 'react';
import {
	Canvas,
	Controls,
	DocsContext,
	Description,
	Heading,
	Primary,
	Stories,
	Subtitle,
	Title
} from '@storybook/addon-docs/blocks';

/**
 * Docs page of a component: the showcase, then the usage story with its controls, then the other
 * stories, so that no story appears twice.
 */
export function docsPage(): ReactElement {
	const [showcase, usage, ...others] = useContext(DocsContext).componentStories();

	return createElement(
		Fragment,
		null,
		createElement(Title),
		createElement(Subtitle),
		createElement(Description),
		showcase && createElement(Primary),
		usage && createElement(Heading, null, 'Usage'),
		usage && createElement(Canvas, { of: usage.moduleExport }),
		usage && createElement(Controls, { of: usage.moduleExport }),
		others.length > 0 && createElement(Stories, { includePrimary: false })
	);
}
