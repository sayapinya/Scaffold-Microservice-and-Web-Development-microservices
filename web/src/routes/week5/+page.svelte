<script lang="ts">
  type CatalogItem = {
    id: string;
    name: string;
    unitPriceSatang: number;
  };

  const catalogUrl = '/week5/catalog.json';

  let items = $state<CatalogItem[]>([]);
  let statusMessage = $state('ยังไม่ได้โหลดข้อมูล');
  let isLoading = $state(false);

  async function loadCatalog() {
    isLoading = true;
    statusMessage = 'กำลังโหลดข้อมูล...';
    items = [];

    try {
      const response = await globalThis.fetch(catalogUrl);

      if (!response.ok) {
        statusMessage = `HTTP error: ${response.status}`;
        return;
      }

      const data = (await response.json()) as CatalogItem[];

      if (!Array.isArray(data) || data.length === 0) {
        statusMessage = 'ไม่มีรายการใน mock';
        return;
      }

      items = data;
      statusMessage = `โหลดสำเร็จ (${data.length} รายการ)`;
    } catch {
      statusMessage = 'ไม่สามารถเชื่อมต่อหรืออ่านข้อมูลสินค้าได้';
    } finally {
      isLoading = false;
    }
  }
</script>

<main>
  <h1>หน้าฝึกโหลดข้อมูลสินค้าจำลอง (Week 5)</h1>

  <button type="button" onclick={loadCatalog} disabled={isLoading}>
    โหลดข้อมูลจำลอง
  </button>

  <p id="catalog-status" aria-live="polite">{statusMessage}</p>

  <pre id="catalog-result" aria-live="polite">{#if items.length > 0}{#each items as item (item.id)}{item.name}: {item.unitPriceSatang} สตางค์
{/each}{/if}</pre>
</main>