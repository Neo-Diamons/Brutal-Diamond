<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import Caption from '#lib/primitives/typography/caption/Caption.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import { deviceActions } from '#lib/testing/devices';
	import { Table, type TableSort } from '.';

	const { Story } = defineMeta({
		title: 'Primitives/Table',
		component: Table.Root,
		parameters: { layout: 'padded' }
	});

	const people = [
		{
			name: 'Ada Lovelace',
			email: 'ada@example.com',
			role: 'Engineer',
			team: 'Analytical',
			hours: 42,
			tasks: 18
		},
		{
			name: 'Grace Hopper',
			email: 'grace@example.com',
			role: 'Admiral',
			team: 'Compilers',
			hours: 37,
			tasks: 14
		},
		{
			name: 'Linus Torvalds',
			email: 'linus@example.com',
			role: 'Maintainer',
			team: 'Kernel',
			hours: 51,
			tasks: 26
		},
		{
			name: 'Margaret Hamilton',
			email: 'margaret@example.com',
			role: 'Director',
			team: 'Apollo',
			hours: 45,
			tasks: 21
		},
		{
			name: 'Alan Turing',
			email: 'alan@example.com',
			role: 'Researcher',
			team: 'Enigma',
			hours: 39,
			tasks: 12
		},
		{
			name: 'Barbara Liskov',
			email: 'barbara@example.com',
			role: 'Professor',
			team: 'Substitution',
			hours: 33,
			tasks: 9
		},
		{
			name: 'Dennis Ritchie',
			email: 'dennis@example.com',
			role: 'Engineer',
			team: 'Unix',
			hours: 48,
			tasks: 23
		},
		{
			name: 'Katherine Johnson',
			email: 'katherine@example.com',
			role: 'Analyst',
			team: 'Orbits',
			hours: 40,
			tasks: 17
		}
	];

	const bodyRows = (canvas: ReturnType<typeof within>): HTMLElement[] =>
		within(canvas.getAllByRole('rowgroup')[1]).getAllByRole('row');

	const sortAndCheck = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const name = canvas.getByRole('columnheader', { name: /Name/ });
		const hours = canvas.getByRole('columnheader', { name: /Hours/ });
		await expect(name).toHaveAttribute('aria-sort', 'ascending');
		await expect(bodyRows(canvas)[0]).toHaveTextContent('Ada Lovelace');

		await userEvent.click(within(name).getByRole('button'));
		await expect(name).toHaveAttribute('aria-sort', 'descending');
		await expect(bodyRows(canvas)[0]).toHaveTextContent('Margaret Hamilton');

		await userEvent.click(within(hours).getByRole('button'));
		await expect(hours).toHaveAttribute('aria-sort', 'ascending');
		await expect(name).toHaveAttribute('aria-sort', 'none');
		await expect(bodyRows(canvas)[0]).toHaveTextContent('Barbara Liskov');
	};

	const selectAndCheck = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const all = canvas.getByRole('checkbox', { name: 'Select all' });
		await expect(all).toHaveAttribute('aria-checked', 'mixed');
		await expect(canvas.getByRole('row', { name: /Grace Hopper/ })).toHaveAttribute(
			'aria-selected',
			'true'
		);

		await userEvent.click(all);
		await expect(all).toBeChecked();
		await waitFor(() =>
			expect(bodyRows(canvas).every((row) => row.ariaSelected === 'true')).toBe(true)
		);

		await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Ada Lovelace' }));
		await expect(all).toHaveAttribute('aria-checked', 'mixed');
		await expect(canvas.getByRole('row', { name: /Ada Lovelace/ })).not.toHaveAttribute(
			'aria-selected'
		);

		await userEvent.click(all);
		await userEvent.click(all);
		await expect(all).not.toBeChecked();
		await waitFor(() =>
			expect(bodyRows(canvas).some((row) => row.ariaSelected === 'true')).toBe(false)
		);
	};

	const completeCheck = async (context: { canvasElement: HTMLElement }) => {
		const canvas = within(context.canvasElement);
		await expect(canvas.getByRole('rowheader', { name: /Total/ })).toHaveTextContent(
			'(1 of 8 selected)'
		);
		await sortAndCheck(context);
		await selectAndCheck(context);
		await expect(canvas.getByRole('rowheader', { name: /Total/ })).toHaveTextContent(
			'(0 of 8 selected)'
		);
	};
</script>

<script lang="ts">
	let sortKey = $state<'name' | 'tasks' | 'hours'>('name');
	let direction = $state<'ascending' | 'descending'>('ascending');
	let selected = $state<string[]>(['Grace Hopper']);

	const sorted = $derived(
		[...people].sort((a, b) => {
			const order = sortKey === 'name' ? a.name.localeCompare(b.name) : a[sortKey] - b[sortKey];
			return direction === 'ascending' ? order : -order;
		})
	);
	const totalHours = $derived(people.reduce((sum, person) => sum + person.hours, 0));
	const totalTasks = $derived(people.reduce((sum, person) => sum + person.tasks, 0));

	const allSelected = $derived(selected.length === people.length);
	const someSelected = $derived(selected.length > 0 && !allSelected);

	function toggleAll(): void {
		selected = allSelected ? [] : people.map((person) => person.name);
	}

	function toggle(name: string): void {
		selected = selected.includes(name) ? selected.filter((n) => n !== name) : [...selected, name];
	}

	function sortBy(key: 'name' | 'tasks' | 'hours'): void {
		const isSameColumn = sortKey === key;
		direction = isSameColumn && direction === 'ascending' ? 'descending' : 'ascending';
		sortKey = key;
	}

	function sortOf(key: 'name' | 'tasks' | 'hours'): TableSort {
		return sortKey === key ? direction : 'none';
	}
</script>

<Story
	name="Basic"
	parameters={{ docs: { canvas: { additionalActions: deviceActions('30rem') } } }}
>
	{#snippet template()}
		<Table.Root>
			<Table.Caption>Team members</Table.Caption>
			<Table.Header>
				<Table.Row>
					<Table.Head>Name</Table.Head>
					<Table.Head>Email</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head>Team</Table.Head>
					<Table.Head align="end">Hours</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each people as person (person.name)}
					<Table.Row>
						<Table.Cell>{person.name}</Table.Cell>
						<Table.Cell>{person.email}</Table.Cell>
						<Table.Cell>{person.role}</Table.Cell>
						<Table.Cell>{person.team}</Table.Cell>
						<Table.Cell align="end">{person.hours}</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
			<Table.Footer>
				<Table.Row>
					<Table.Head scope="row" colspan={4}>Total</Table.Head>
					<Table.Cell align="end">{totalHours}</Table.Cell>
				</Table.Row>
			</Table.Footer>
		</Table.Root>
	{/snippet}
</Story>

<Story name="Sortable" play={sortAndCheck}>
	{#snippet template()}
		<Table.Root regionLabel="Sortable team table">
			<Table.Header>
				<Table.Row>
					<Table.Head sort={sortOf('name')} onsort={() => sortBy('name')}>Name</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head align="end" sort={sortOf('hours')} onsort={() => sortBy('hours')}>
						Hours
					</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each sorted as person (person.name)}
					<Table.Row>
						<Table.Cell>{person.name}</Table.Cell>
						<Table.Cell>{person.role}</Table.Cell>
						<Table.Cell align="end">{person.hours}</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	{/snippet}
</Story>

<Story name="Selected rows" play={selectAndCheck}>
	{#snippet template()}
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>
						<Checkbox
							aria-label="Select all"
							checked={allSelected}
							indeterminate={someSelected}
							onchange={toggleAll}
						/>
					</Table.Head>
					<Table.Head>Name</Table.Head>
					<Table.Head>Email</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head>Team</Table.Head>
					<Table.Head align="end">Hours</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each people as person (person.name)}
					<Table.Row selected={selected.includes(person.name)}>
						<Table.Cell>
							<Checkbox
								aria-label="Select {person.name}"
								checked={selected.includes(person.name)}
								onchange={() => toggle(person.name)}
							/>
						</Table.Cell>
						<Table.Cell>{person.name}</Table.Cell>
						<Table.Cell>{person.email}</Table.Cell>
						<Table.Cell>{person.role}</Table.Cell>
						<Table.Cell>{person.team}</Table.Cell>
						<Table.Cell align="end">{person.hours}</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	{/snippet}
</Story>

<Story name="Complete" play={completeCheck}>
	{#snippet template()}
		<Table.Root regionLabel="Team hours">
			<Table.Caption>Team hours</Table.Caption>
			<Table.Header>
				<Table.Row>
					<Table.Head>
						<Checkbox
							aria-label="Select all"
							checked={allSelected}
							indeterminate={someSelected}
							onchange={toggleAll}
						/>
					</Table.Head>
					<Table.Head sort={sortOf('name')} onsort={() => sortBy('name')}>Name</Table.Head>
					<Table.Head>Email</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head>Team</Table.Head>
					<Table.Head align="end" sort={sortOf('tasks')} onsort={() => sortBy('tasks')}>
						Tasks
					</Table.Head>
					<Table.Head align="end" sort={sortOf('hours')} onsort={() => sortBy('hours')}>
						Hours
					</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each sorted as person (person.name)}
					<Table.Row selected={selected.includes(person.name)}>
						<Table.Cell>
							<Checkbox
								aria-label="Select {person.name}"
								checked={selected.includes(person.name)}
								onchange={() => toggle(person.name)}
							/>
						</Table.Cell>
						<Table.Cell>{person.name}</Table.Cell>
						<Table.Cell>{person.email}</Table.Cell>
						<Table.Cell>{person.role}</Table.Cell>
						<Table.Cell>{person.team}</Table.Cell>
						<Table.Cell align="end">{person.tasks}</Table.Cell>
						<Table.Cell align="end">{person.hours}</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
			<Table.Footer>
				<Table.Row>
					<Table.Head scope="row" colspan={5}>
						Total <Caption>({selected.length} of {people.length} selected)</Caption>
					</Table.Head>
					<Table.Cell align="end">{totalTasks}</Table.Cell>
					<Table.Cell align="end">{totalHours}</Table.Cell>
				</Table.Row>
			</Table.Footer>
		</Table.Root>
	{/snippet}
</Story>
