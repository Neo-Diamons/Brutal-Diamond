<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Select } from '#lib/primitives/form/select';
	import { Menu } from '#lib/primitives/menu';
	import Popover from '#lib/primitives/popover/Popover.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import Link from '#lib/primitives/typography/link/Link.svelte';
	import { Card } from '#lib/primitives/card';

	const options = [{ value: 'fr', label: 'France' }];
</script>

<Card.Root overlay style="width: 24rem">
	<Card.Media alt="" />
	<Card.Content data-testid="content">
		<Link href="#primary">Primary link</Link>
		<Link href="#secondary" variant="secondary">Secondary link</Link>
		<Button variant="ghost">Ghost button</Button>
		<Button variant="link">Link button</Button>
		<Input label="Name" value="Ada" />
		<Select.Root label="Country" value="fr" {options} />
		<Checkbox label="Agree" />
		<Menu.Root>
			<Menu.Trigger variant="ghost">Actions</Menu.Trigger>
			<Menu.Content label="Actions">
				<Menu.Item>Edit</Menu.Item>
			</Menu.Content>
		</Menu.Root>
		<Select.Root label="Custom" value="fr">
			<Select.Trigger />
			<Select.Content>
				<Select.Item value="fr" label="France">Option</Select.Item>
			</Select.Content>
		</Select.Root>
		<Popover label="Details">
			{#snippet trigger(attributes)}
				<Button variant="outline" {...attributes}>More</Button>
			{/snippet}
			<P>Popup text</P>
			<Link href="#popup">Popup link</Link>
		</Popover>
	</Card.Content>
</Card.Root>
