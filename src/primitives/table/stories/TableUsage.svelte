<script lang="ts">
	import { Table } from '#lib/primitives/table';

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

	const totalHours = $derived(people.reduce((sum, person) => sum + person.hours, 0));
</script>

<div style="width: 60rem; max-width: 100%">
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
</div>
