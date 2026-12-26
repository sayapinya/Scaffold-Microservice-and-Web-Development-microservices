<script lang="ts">
	import ResourceList from '#lib/week6/ResourceList.svelte';
	import { isResourceList, type Resource } from '#lib/week6/resource.ts';

	type Status = 'idle' | 'loading' | 'ready' | 'empty' | 'error';
	type ErrorKind = 'http' | 'network' | 'invalid-data' | null;

	let status = $state<Status>('idle');
	let resources = $state<Resource[]>([]);
	let errorMessage = $state('');
	let errorKind = $state<ErrorKind>(null);

	async function loadResources() {
		status = 'loading';
		errorMessage = '';
		errorKind = null;

		let payload: unknown;
		try {
			const response = await globalThis.fetch('/week6/resources.json');
			if (!response.ok) {
				status = 'error';
				errorKind = 'http';
				errorMessage = `โหลดไม่สำเร็จ (HTTP ${response.status})`;
				return;
			}
			payload = await response.json();
		} catch (error) {
			if (error instanceof SyntaxError) {
				status = 'error';
				errorKind = 'invalid-data';
				errorMessage = 'ข้อมูลผิดรูปแบบ';
				return;
			}
			status = 'error';
			errorKind = 'network';
			errorMessage = 'เชื่อมต่อไม่ได้';
			return;
		}

		if (!isResourceList(payload)) {
			status = 'error';
			errorKind = 'invalid-data';
			errorMessage = 'ข้อมูลผิดรูปแบบ';
			return;
		}

		resources = payload;
		status = payload.length === 0 ? 'empty' : 'ready';
	}
</script>

<main>
	<h1>รายการสินค้า</h1>

	<button type="button" onclick={loadResources} disabled={status === 'loading'}>
		{status === 'loading' ? 'กำลังโหลด...' : 'โหลดรายการ'}
	</button>

	{#if status === 'idle'}
		<p>กดปุ่มโหลดรายการเพื่อดูข้อมูล</p>
	{:else if status === 'loading'}
		<p>กำลังโหลด...</p>
	{:else if status === 'error'}
		<p role="alert" data-error-kind={errorKind}>{errorMessage}</p>
		<button type="button" onclick={loadResources}>ลองอีกครั้ง</button>
	{:else if status === 'empty'}
		<ResourceList items={[]} emptyText="ไม่พบรายการ" />
	{:else}
		<ResourceList items={resources} emptyText="ไม่พบรายการ" />
	{/if}
</main>
