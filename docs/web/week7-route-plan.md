# แผนหน้าเว็บ Week 7
## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte | web/src/routes/week7/+layout.svelte | web/static/week7/resources.json (ผ่าน +page.ts) | เมนูร่วม, ชื่อหน้า, รายการข้อมูลตัวอย่าง, ข้อความสถานะ, ปุ่มทดลอง login/logout และข้อความเมื่อว่าง/ผิดพลาด |
| /week7/account | web/src/routes/week7/account/+page.svelte | web/src/routes/week7/+layout.svelte | ไม่มีข้อมูลรายการ (หน้าตัวอย่าง) | เมนูร่วม, ชื่อหน้าบัญชีตัวอย่าง และข้อความว่าเปิด URL ตรงได้โดยยังไม่ตรวจสิทธิ์จริง |

## Page outline
- /week7: เมนูไป /week7 และ /week7/account, ชื่อหน้า, ปุ่มทดลอง login/logout , ข้อความสถานะ และรายการข้อมูล (หรือข้อความเมื่อไม่มีข้อมูล/เกิดข้อผิดพลาด)
- /week7/account: เมนู, ชื่อหน้าบัญชี และข้อความหน้าตัวอย่าง

## DOM map
- /week7: `nav` (`a` ไป `/week7` และ `/week7/account`); `main` มี `h1`, `button`, `p` (สถานะ/ข้อความแจ้งเตือน), `ul` และ `li` (รายการข้อมูล)
- /week7/account: `nav` และ `a` จาก `+layout.svelte`; `main` มี `h1` และ `p`

## คำอธิบายแผน
- /week7/account มาจากโฟลเดอร์ account ภายใต้ `web/src/routes/week7` (ไฟล์ `account/+page.svelte`)
- เมนูอยู่ใน +layout.svelte เพราะทั้งสองหน้าใช้เมนูเดียวกัน
- ปุ่ม login/logout เปลี่ยนเฉพาะสถานะบนหน้าจอ เป็นตัวอย่างสำหรับหน้าจอ ยังไม่ได้ตรวจสิทธิ์จริง

## Action 2 — ผลการตรวจ
| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| หน้า /week7 | แสดงรายการและเมนู | แสดงแถบเมนู (`หน้าทรัพยากร`, `หน้าบัญชีตัวอย่าง`), รายการจาก mock (`USB-C Adapter`, `Wireless Keyboard`) และปุ่มสลับสถานะเข้าสู่ระบบ/ออกจากระบบตัวอย่าง | ผ่าน |
| ข้อมูลว่าง | แสดงข้อความไม่มีรายการ | เมื่อจำลองข้อมูลเป็น `[]` ระบบแสดงข้อความ `"ไม่พบ resources ใน mock"` และไม่ค้างหน้าโหลด | ผ่าน |
| ข้อมูลผิดรูปแบบ | แสดงข้อความผิดพลาด | เมื่อส่ง JSON ผิดโครงสร้าง (wrong shape) ระบบปฏิเสธข้อมูลและแสดงข้อความแจ้งข้อผิดพลาด | ผ่าน |
| เปิดหน้าบัญชีโดยตรง | แสดงหน้าบัญชีตัวอย่าง | เปิด URL `/week7/account` ได้โดยตรงแม้ยังไม่ได้กดเข้าสู่ระบบตัวอย่าง แสดงข้อความหน้าบัญชีตัวอย่างโดยไม่มีข้อมูลส่วนบุคคล | ผ่าน |

อธิบาย load, การตรวจข้อมูล และข้อจำกัด demo: หน้า `/week7` โหลดข้อมูลจากไฟล์ static mock ฝั่ง Web (`/week7/resources.json`) ผ่าน `fetch` ยังไม่เชื่อมต่อ API จริง และมีฟังก์ชันตรวจสอบโครงสร้างข้อมูล (type/shape validation) ก่อนนำไปแสดงผล หากข้อมูลว่าง (`[]`) หรือผิดรูปแบบ/เกิดข้อผิดพลาดจะแสดงข้อความตามสถานะนั้น ๆ ส่วนปุ่มเข้าสู่ระบบและออกจากระบบตัวอย่างเป็นเแค่การเปลี่ยน state ฝั่ง UI ยังไม่มีการยืนยันตัวตน หรือการตรวจสิทธิ์ ฝั่งเซิร์ฟเวอร์ จึงสามารถเข้าถึงหน้า `/week7/account` ผ่าน URL ได้โดยตรง


## Action 3 — ผลการทดสอบ
- วันที่ตรวจ: 23/12/2569
- คำสั่ง: `bun run check` และ `bun run test:e2e -- e2e/week7-routing-load.spec.ts`
- ผลที่คาด: ผ่านครบทั้ง 7 กรณี
- ผลจริง: ผ่านครบทุกกรณีทดสอบ 

`bun run check`

```text
Running 15 tests using 2 workers

  ✓   1 [chromium] › e2e/starter.spec.ts:18:0 › increments the sample cart for each click (314ms)
  ✓   2 [chromium] › e2e/starter.spec.ts:7:0 › shows the sample catalog and navigates to it (313ms)
  ✓   3 [chromium] › e2e/starter.spec.ts:28:0 › starts a fresh sample cart after reloading (320ms)
  ✓   4 [chromium] › e2e/week6-resource-list.spec.ts:10:0 › แสดงสินค้าหลังโหลดสำเร็จ (264ms)
  ✓   5 [chromium] › e2e/week6-resource-list.spec.ts:17:0 › แสดงข้อความเมื่อรายการว่าง (270ms)
  ✓   6 [chromium] › e2e/week6-resource-list.spec.ts:24:0 › แสดง HTTP 404 (235ms)
  ✓   7 [chromium] › e2e/week6-resource-list.spec.ts:32:0 › แยก network failure จาก HTTP error (219ms)
  ✓   8 [chromium] › e2e/week6-resource-list.spec.ts:40:0 › ปฏิเสธข้อมูลผิดรูปแบบ (227ms)
  ✓   9 [chromium] › e2e/week7-routing-load.spec.ts:3:0 › loads layout and resources from the Web mock (212ms)
  ✓  10 [chromium] › e2e/week7-routing-load.spec.ts:18:0 › demo login changes UI state and can sign out (273ms)
  ✓  11 [chromium] › e2e/week7-routing-load.spec.ts:32:0 › account preview is directly accessible and not protected (173ms)
  ✓  12 [chromium] › e2e/week7-routing-load.spec.ts:41:0 › shows empty state from an empty fixture on client navigation (220ms)
  ✓  13 [chromium] › e2e/week7-routing-load.spec.ts:50:0 › shows an HTTP error for a missing fixture response (242ms)
  ✓  14 [chromium] › e2e/week7-routing-load.spec.ts:59:0 › shows a network error when the fixture request is aborted (229ms)
  ✓  15 [chromium] › e2e/week7-routing-load.spec.ts:66:0 › rejects JSON with the wrong shape (232ms)

  15 passed (2.8s)
```
`bun run test:e2e -- e2e/week7-routing-load.spec.ts`

```text
Running 7 tests using 2 workers

  ✓  1 [chromium] › e2e/week7-routing-load.spec.ts:18:0 › demo login changes UI state and can sign out (402ms)
  ✓  2 [chromium] › e2e/week7-routing-load.spec.ts:3:0 › loads layout and resources from the Web mock (310ms)
  ✓  3 [chromium] › e2e/week7-routing-load.spec.ts:32:0 › account preview is directly accessible and not protected (167ms)
  ✓  4 [chromium] › e2e/week7-routing-load.spec.ts:41:0 › shows empty state from an empty fixture on client navigation (214ms)
  ✓  5 [chromium] › e2e/week7-routing-load.spec.ts:50:0 › shows an HTTP error for a missing fixture response (224ms)
  ✓  6 [chromium] › e2e/week7-routing-load.spec.ts:59:0 › shows a network error when the fixture request is aborted (221ms)
  ✓  7 [chromium] › e2e/week7-routing-load.spec.ts:66:0 › rejects JSON with the wrong shape (206ms)

  7 passed (2.1s)
```

- คำตอบเรื่องการเปิด account โดยตรง: เปิด URL `/week7/account` ได้โดยตรง เพราะ demo login ใน Week 7 เป็นเเค่การเปลี่ยนสถานะฝั่ง UI ยังไม่มีระบบยืนยันตัวตน และไม่มีการตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์หรือAPI
