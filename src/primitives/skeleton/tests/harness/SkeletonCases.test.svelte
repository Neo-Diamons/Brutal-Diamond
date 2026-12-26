<script lang="ts">
	import { Badge } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Input, Textarea } from '#lib/primitives/form';
	import { Notice } from '#lib/primitives/notice';
	import { Caption, H1, H2, H3, Label, Link, P } from '#lib/primitives/typography';
	import { skeleton } from '#lib/primitives/skeleton/Skeleton.svelte';

	let { loading = true }: { loading?: boolean } = $props();
</script>

<div data-case="button-primary"><Button {@attach skeleton(loading)}>Save</Button></div>
<div data-case="button-secondary">
	<Button variant="secondary" {@attach skeleton(loading)}>Save</Button>
</div>
<div data-case="button-pressed">
	<Button variant="secondary" aria-pressed="true" {@attach skeleton(loading)}>Save</Button>
</div>
<div data-case="button-outline">
	<Button variant="outline" {@attach skeleton(loading)}>Save</Button>
</div>
<div data-case="button-destructive">
	<Button variant="destructive" {@attach skeleton(loading)}>Delete</Button>
</div>
<div data-case="badge"><Badge {@attach skeleton(loading)}>New</Badge></div>
<div data-case="link"><Link href="/docs" {@attach skeleton(loading)}>Docs</Link></div>
<div data-case="h1"><H1 {@attach skeleton(loading)}>Title</H1></div>
<div data-case="h2"><H2 {@attach skeleton(loading)}>Title</H2></div>
<div data-case="h3"><H3 {@attach skeleton(loading)}>Title</H3></div>
<div data-case="p"><P {@attach skeleton(loading)}>A short paragraph of text.</P></div>
<div data-case="caption"><Caption {@attach skeleton(loading)}>Caption</Caption></div>
<div data-case="label"><Label {@attach skeleton(loading)}>Label</Label></div>
<div data-case="notice"><Notice {@attach skeleton(loading)}>Heads up</Notice></div>
<div data-case="input"><Input label="Name" {@attach skeleton(loading)} /></div>
<div data-case="textarea"><Textarea label="Notes" {@attach skeleton(loading)} /></div>
<div data-case="card">
	<Card.Root {@attach skeleton(loading)}>
		<Card.Content><P>Profile</P></Card.Content>
	</Card.Root>
</div>
