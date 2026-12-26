import { demo } from '#lib/testing/story/demo';
import preview from '../../../.storybook/preview';
import TypographyScale from '#lib/primitives/typography/stories/TypographyScale.svelte';
import TypographyScaleSource from '#lib/primitives/typography/stories/TypographyScale.svelte?raw';
import TypographyH1 from '#lib/primitives/typography/stories/TypographyH1.svelte';
import TypographyH1Source from '#lib/primitives/typography/stories/TypographyH1.svelte?raw';
import TypographyH2 from '#lib/primitives/typography/stories/TypographyH2.svelte';
import TypographyH2Source from '#lib/primitives/typography/stories/TypographyH2.svelte?raw';
import TypographyH3 from '#lib/primitives/typography/stories/TypographyH3.svelte';
import TypographyH3Source from '#lib/primitives/typography/stories/TypographyH3.svelte?raw';
import TypographyLabel from '#lib/primitives/typography/stories/TypographyLabel.svelte';
import TypographyLabelSource from '#lib/primitives/typography/stories/TypographyLabel.svelte?raw';
import TypographyCaption from '#lib/primitives/typography/stories/TypographyCaption.svelte';
import TypographyCaptionSource from '#lib/primitives/typography/stories/TypographyCaption.svelte?raw';
import TypographyParagraph from '#lib/primitives/typography/stories/TypographyParagraph.svelte';
import TypographyParagraphSource from '#lib/primitives/typography/stories/TypographyParagraph.svelte?raw';

const meta = preview.meta({ title: 'Primitives/Typography/Text' });

export const Scale = meta.story({ ...demo(TypographyScale, TypographyScaleSource) });

export const H1 = meta.story({ name: 'H1', ...demo(TypographyH1, TypographyH1Source) });

export const H2 = meta.story({ name: 'H2', ...demo(TypographyH2, TypographyH2Source) });

export const H3 = meta.story({ name: 'H3', ...demo(TypographyH3, TypographyH3Source) });

export const Label = meta.story({ ...demo(TypographyLabel, TypographyLabelSource) });

export const Caption = meta.story({ ...demo(TypographyCaption, TypographyCaptionSource) });

export const Paragraph = meta.story({ ...demo(TypographyParagraph, TypographyParagraphSource) });
