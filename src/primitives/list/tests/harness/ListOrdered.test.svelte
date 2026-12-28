<script lang="ts">
	import { List } from '#lib/primitives/list';

	let { ordered = true }: { ordered?: boolean } = $props();
</script>

<List.Root {ordered}>
	<List.Item>Account</List.Item>
	<List.Item badge="9">Inbox</List.Item>
</List.Root>
