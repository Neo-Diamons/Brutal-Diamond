<script lang="ts">
	import { Radio } from '#lib/primitives/form/radio';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Radio.Root label="Required plan" name="required" value="free" required>
		<Radio.Item value="free" label="Free" />
		<Radio.Item value="pro" label="Pro" />
	</Radio.Root>
	<Radio.Root label="Invalid plan" name="invalid" value="free" aria-invalid="true" required>
		<Radio.Item value="free" label="Free" />
		<Radio.Item value="pro" label="Pro" />
	</Radio.Root>
	<Radio.Root label="Disabled plan" name="disabled" value="free" disabled>
		<Radio.Item value="free" label="Free" />
		<Radio.Item value="pro" label="Pro" />
	</Radio.Root>
</div>
