import CardRoot from './CardRoot.svelte';
import CardContent from './CardContent.svelte';
import CardFooter from './CardFooter.svelte';
import CardHeader from './CardHeader.svelte';
import CardMedia from './CardMedia.svelte';

/** Parts of a card: `Card.Root`, `Card.Media`, `Card.Header`, `Card.Content` and `Card.Footer`. */
export const Card = {
	Root: CardRoot,
	Media: CardMedia,
	Header: CardHeader,
	Content: CardContent,
	Footer: CardFooter
};

export type {
	CardRootProps,
	CardElementProps,
	CardLinkProps,
	CardOrientation
} from './CardRoot.svelte';
export type { CardContentProps } from './CardContent.svelte';
export type { CardFooterProps } from './CardFooter.svelte';
export type { CardHeaderProps } from './CardHeader.svelte';
export type { CardMediaProps, CardMediaFit } from './CardMedia.svelte';
