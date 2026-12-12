# Getting started

## Installation

```sh
npm install brutal-diamond
```

Requires `svelte@^5.29`. The default font, Karla, is an optional peer dependency:

```sh
npm install @fontsource-variable/karla
```

## Usage

Import the base styles once, at your app root:

```ts
import 'brutal-diamond/styles.css';
import 'brutal-diamond/font'; // optional: loads Karla
```

Then use the components:

```svelte
<script lang="ts">
	import { Button, Card, Input } from 'brutal-diamond';
</script>

<Card.Root>
	<Card.Content>
		<Input placeholder="Email" />
		<Button variant="primary">Subscribe</Button>
	</Card.Content>
</Card.Root>
```
