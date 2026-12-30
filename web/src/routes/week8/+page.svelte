<script lang="ts">
	import { mockCatalog } from "#lib/week8/mockCatalog.ts";

	type OrderSummary = {
		orderId: string;
		orderStatus: string;
		productId: string;
		productName: string;
		unit: string;
		unitPrice: number;
		quantity: number;
		totalPrice: number;
	};

	let productId = $state(mockCatalog[0]?.productId ?? "");
	let quantityInput = $state<string | number>("1");
	let status = $state<"idle" | "submitting" | "success" | "error">("idle");
	let errorMessage = $state("");
	let orderSummary = $state<OrderSummary | null>(null);

	const isSubmitting = $derived(status === "submitting");

	function parseValidQuantity(
		value: string | number | null | undefined,
	): number | null {
		if (value === null || value === undefined) return null;
		const trimmed = String(value).trim();
		if (!trimmed) return null;
		const parsed = Number(trimmed);
		if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) {
			return null;
		}
		return parsed;
	}

	async function handleSubmit(event: { preventDefault: () => void }) {
		event.preventDefault();
		if (isSubmitting) return;

		errorMessage = "";
		orderSummary = null;

		const quantity = parseValidQuantity(quantityInput);
		if (quantity === null) {
			status = "error";
			errorMessage = "กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99";
			return;
		}

		status = "submitting";

		try {
			const response = await globalThis.fetch("/api/week8/orders", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ productId, quantity }),
			});

			if (response.status === 201) {
				const data: OrderSummary = await response.json();
				orderSummary = data;
				status = "success";
				return;
			}

			if (response.status === 422) {
				const data = await response.json().catch(() => null);
				errorMessage =
					typeof data?.error === "string"
						? data.error
						: (data?.error?.message ??
							"กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง");
				status = "error";
				return;
			}

			errorMessage = "เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง";
			status = "error";
		} catch {
			errorMessage =
				"ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่";
			status = "error";
		}
	}
</script>

<main
	style="max-width: 520px; margin: 2rem auto; font-family: sans-serif; padding: 0 1rem;"
>
	<h1>สั่งซื้อสินค้าจำลอง (Week 8)</h1>

	<form onsubmit={handleSubmit} novalidate style="display: grid; gap: 1rem;">
		<div>
			<label
				for="productId"
				style="display: block; margin-bottom: 0.25rem;"
			>
				สินค้า
			</label>
			<select
				id="productId"
				name="productId"
				bind:value={productId}
				disabled={isSubmitting}
				style="width: 100%; padding: 0.5rem;"
			>
				{#each mockCatalog as item (item.productId)}
					<option value={item.productId}>
						{item.name} ({item.price} บาท/{item.unit})
					</option>
				{/each}
			</select>
		</div>

		<div>
			<label
				for="quantity"
				style="display: block; margin-bottom: 0.25rem;"
			>
				จำนวน
			</label>
			<input
				id="quantity"
				name="quantity"
				type="number"
				min="1"
				max="99"
				step="1"
				bind:value={quantityInput}
				disabled={isSubmitting}
				style="width: 100%; padding: 0.5rem;"
			/>
		</div>

		<button
			type="submit"
			disabled={isSubmitting}
			style="padding: 0.6rem 1rem; cursor: pointer;"
		>
			{isSubmitting ? "กำลังส่งคำสั่งซื้อ..." : "ส่งคำสั่งซื้อ"}
		</button>
	</form>

	<div role="status" aria-live="polite" style="margin-top: 1.5rem;">
		{#if status === "submitting"}
			<p>กำลังส่งคำสั่งซื้อ...</p>
		{:else if status === "error"}
			<p style="color: #b91c1c;">ข้อผิดพลาด: {errorMessage}</p>
		{:else if status === "success" && orderSummary}
			<section
				style="border: 1px solid #15803d; padding: 1rem; border-radius: 6px;"
			>
				<h2 style="margin-top: 0;">สรุปคำสั่งซื้อ</h2>
				<p>เลขคำสั่งซื้อ: {orderSummary.orderId}</p>
				<p>สถานะ: {orderSummary.orderStatus}</p>
				<p>
					สินค้า: {orderSummary.productName}
					{orderSummary.quantity}
					{orderSummary.unit}
				</p>
				<p>ราคาต่อหน่วย: {orderSummary.unitPrice} บาท</p>
				<p><strong>ยอดรวม: {orderSummary.totalPrice} บาท</strong></p>
			</section>
		{/if}
	</div>
</main>
