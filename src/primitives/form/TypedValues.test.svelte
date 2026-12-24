<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';
	import { Select } from '#lib/primitives/form/select';
	import { Menu } from '#lib/primitives/menu';

	type Status = 'all' | 'reading' | 'done';

	let status = $state<Status>('all');
	let statuses = $state<Status[]>([]);
	let optional = $state<Status>();
	let comboStatus = $state<Status>();
	let comboStatuses = $state<Status[]>([]);
	let layout = $state<'list' | 'grid'>('list');
	let heard = $state('');
</script>

<Select.Root
	label="Status"
	bind:value={status}
	onchange={(next: Status) => (heard = `select:${next}`)}
>
	<Select.Trigger />
	<Select.Content>
		<Select.Item value="all">All</Select.Item>
		<Select.Item value="reading">Reading</Select.Item>
		<Select.Item value="done">Done</Select.Item>
	</Select.Content>
</Select.Root>

<Select.Root
	label="Statuses"
	multiple
	bind:value={statuses}
	onchange={(next: Status[]) => (heard = `many:${next.join('+')}`)}
>
	<Select.Trigger />
	<Select.Content>
		<Select.Item value="all">All</Select.Item>
		<Select.Item value="reading">Reading</Select.Item>
	</Select.Content>
</Select.Root>

<Select.Root label="Optional" bind:value={optional}>
	<Select.Trigger />
	<Select.Content>
		<Select.Item value="done">Done</Select.Item>
	</Select.Content>
</Select.Root>

<Combobox.Root
	label="Search status"
	bind:value={comboStatus}
	onchange={(next: Status) => (heard = `combo:${next}`)}
>
	<Combobox.Input />
	<Combobox.Content>
		<Combobox.Item value="all">All</Combobox.Item>
		<Combobox.Item value="reading">Reading</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>

<Combobox.Root label="Search statuses" multiple bind:value={comboStatuses}>
	<Combobox.Input />
	<Combobox.Content>
		<Combobox.Item value="all">All</Combobox.Item>
		<Combobox.Item value="done">Done</Combobox.Item>
	</Combobox.Content>
</Combobox.Root>

<Menu.Root>
	<Menu.Trigger>Layout</Menu.Trigger>
	<Menu.Content label="Layout">
		<Menu.RadioGroup label="Show as" bind:value={layout}>
			<Menu.RadioItem value="list">List</Menu.RadioItem>
			<Menu.RadioItem value="grid">Grid</Menu.RadioItem>
		</Menu.RadioGroup>
	</Menu.Content>
</Menu.Root>

<p data-testid="status">{status}</p>
<p data-testid="statuses">{statuses.join(',')}</p>
<p data-testid="optional">{optional ?? 'none'}</p>
<p data-testid="combo">{comboStatus ?? 'none'}</p>
<p data-testid="combos">{comboStatuses.join(',')}</p>
<p data-testid="layout">{layout}</p>
<p data-testid="heard">{heard}</p>
