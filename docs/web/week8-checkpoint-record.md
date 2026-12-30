# Week 8 Checkpoint Record

- ชื่อผู้เรียน: เปรม
- Branch: week8-web
- สภาพแวดล้อม: Ubuntu/WSL2, Bun, SvelteKit, Playwright 
- วันที่ตรวจ: 30/12/2569

## คำสั่งและผลที่รันจริง
- คำสั่ง:
  - `bun run check` (รัน `eslint .`, `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json`, `bun run test:e2e`)
  - `bun run test:e2e e2e/week8-order-flow.spec.ts`
- Output จริง:
  - `eslint .` — ผ่าน (0 errors, 0 warnings)
  - `svelte-check found 0 errors and 0 warnings`
  - `vite build` — สร้าง SSR และ Client build สำเร็จ
  - `e2e/week8-order-flow.spec.ts` — ผ่านครบ 6 กรณี (Client validation, Success, Pending UI, HTTP 422, HTTP 500, Network error)

## ผลการทดสอบ
| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| จำนวน 0 (Client-side validation) | แสดงข้อความ "กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99" และไม่ส่ง request `POST /api/week8/orders` | แสดงข้อความเตือนตรงตามเงื่อนไข และจำนวน request ที่ถูกส่งเป็น `0` | ผ่าน |
| ส่งข้อมูลถูกต้อง | ตอบสถานะ `201` และแสดงสรุปคำสั่งซื้อ ยอดรวม `258` บาท | แสดงสถานะ `created`, สินค้า `สมุด 2 เล่ม`, ราคาต่อหน่วย `129 บาท`, ยอดรวม `258 บาท` | ผ่าน |
| ระหว่างรอผล (Pending UI) | ปิดปุ่มส่ง (`disabled`) และแสดงข้อความ "กำลังส่งคำสั่งซื้อ..." | ปุ่มถูกปิดและแสดงข้อความสถานะใน `role="status"` จากนั้นแสดงสรุปคำสั่งซื้อ ยอดรวม `387 บาท` เมื่อเสร็จสิ้น | ผ่าน |
| HTTP 422 | แสดงข้อความ error จาก server และคงค่าที่กรอกในฟอร์มเดิมไว้ | แสดงข้อความ error จาก response `422` และช่องจำนวนยังคงค่า `5` | ผ่าน |
| HTTP 500 | แสดงข้อความข้อผิดพลาดจากระบบ และคงค่าฟอร์มเดิมไว้ | แสดง `"ข้อผิดพลาด: เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง"` และช่องจำนวนยังคงค่า `4` | ผ่าน |
| Network error (`route.abort`) | แสดงข้อความเชื่อมต่อไม่ได้ และคงค่าฟอร์มเดิมไว้ | แสดง `"ข้อผิดพลาด: ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่"` และช่องจำนวนยังคงค่า `7` | ผ่าน |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test:
  - ฝั่ง UI (`web/src/routes/week8/+page.svelte`): ฟังก์ชัน `handleSubmit` ผ่าน `parseValidQuantity` แล้วส่ง `POST /api/week8/orders` ด้วย `globalThis.fetch` ระหว่างรอผลจะตั้ง `status = 'submitting'` เพื่อปิดปุ่มส่งและแสดงข้อความสถานะ เมื่อได้สถานะ `201` จะนำ JSON มาเก็บใน `orderSummary` และตั้ง `status = 'success'` เพื่อแสดงผลใน `<div role="status" aria-live="polite">`
  - ฝั่ง Mock API (`web/src/routes/api/week8/orders/+server.ts`): ตรวจสอบ `productId` กับ `mockCatalog` และ `quantity` (จำนวนเต็ม 1–99) คำนวณ `totalPrice` จากราคาสินค้าใน catalog ฝั่ง server และส่งกลับสถานะ `201`
  - ฝั่ง E2E (`web/e2e/week8-order-flow.spec.ts`): ทดสอบกรณี `submits valid order and displays summary from API` และ `shows pending state and disables submit while waiting for response`
- กรณีผิดพลาด พร้อมชี้ code/test:
  - Client-side validation (`web/src/routes/week8/+page.svelte`): ใช้ `novalidate` บน `<form>` เพื่อให้ `handleSubmit` ทำงานแทน HTML5 popup โดย `parseValidQuantity` รองรับ `string | number | null | undefined` ถ้าค่าไม่เป็นจำนวนเต็ม 1–99 จะตั้ง `status = 'error'` และแสดงข้อความ `"กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99"` โดยไม่ยิง `fetch`
  - Server & Network errors (`web/src/routes/week8/+page.svelte`): แยกจัดการ HTTP `422` (แสดงข้อความจาก `data.error`), HTTP อื่นๆ เช่น `500` และกรณี `catch` (Network error) โดยคงค่าในฟอร์มเดิมไว้
  - ฝั่ง E2E (`web/e2e/week8-order-flow.spec.ts`): ทดสอบครบทั้งกรณีจำนวน 0 (`requests === 0`), HTTP `422`, HTTP `500` และ `route.abort()`

## ข้อจำกัด
- ใช้ข้อมูลสินค้าและสร้าง `orderId` จำลอง 

ผ่าน `mockCatalog.ts` และ `+server.ts` เท่านั้น ยังไม่ได้เชื่อมต่อ Microservice หรือบันทึกลงฐานข้อมูลจริง
- ใน VS Code อาจมีคำเตือน `json()` deprecated (`ts(6387)`) และ `./$types` ขีดเส้นแดงชั่วคราวก่อน Reload Window แต่ไม่กระทบกับผลการรัน `svelte-check`, `vite build` และ Playwright test