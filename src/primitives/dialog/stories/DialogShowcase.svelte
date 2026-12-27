<script lang="ts">
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	import UserPlusIcon from 'phosphor-svelte/lib/UserPlusIcon';

	let members = $state(['Ada Lovelace', 'Grace Hopper']);
	let name = $state('');

	function invite(): void {
		const added = name.trim();
		if (added && !members.includes(added)) members.push(added);
		name = '';
	}

	let inviting = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Team</H3>
				<Dialog labelledby="invite-title" size="sm" bind:open={inviting}>
					{#snippet trigger({ open })}
						<Button size="sm" onclick={open}>
							<UserPlusIcon weight="bold" aria-hidden="true" />Invite
						</Button>
					{/snippet}
					<Card.Root>
						<Card.Header><H3 id="invite-title">Invite a teammate</H3></Card.Header>
						<Card.Content>
							<Input label="Name" placeholder="Katherine Johnson" bind:value={name} />
						</Card.Content>
						<Card.Footer>
							<Button variant="outline" onclick={() => (inviting = false)}>Cancel</Button>
							<Button onclick={() => (invite(), (inviting = false))}>Send invite</Button>
						</Card.Footer>
					</Card.Root>
				</Dialog>
			</div>
		</Card.Header>
		<Card.Content>
			{#each members as member (member)}
				<div class="row">
					<Avatar name={member} alt="" size="sm" />
					<span>{member}</span>
				</div>
			{/each}
		</Card.Content>
	</Card.Root>
</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
