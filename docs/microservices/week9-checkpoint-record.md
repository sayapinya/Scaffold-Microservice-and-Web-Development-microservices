# Week 9: Checkpoint record

## ข้อมูลสภาพแวดล้อม
- Branch: `week9-microservice`
- Runtime: `bun v1.4.2` (บน WSL/Linux)
- วันที่ตรวจ: `2026-12-30` (Wed, 30 Dec 2026 17:40:17 GMT)

## ผลการตรวจ (Acceptance cases)
| กรณีที่ตรวจ | คำสั่ง / วิธีตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- | :--- |
| Migration | `drizzle-kit generate` + migrate ผ่าน `bun` | ได้ไฟล์ migration และ SQLite แยกกัน | สร้าง `0000_busy_kid_colt.sql` (catalog) และ `0000_tidy_sasquatch.sql` (orders) และ migrate สำเร็จทั้งคู่ | ผ่าน |
| Static check & Test | `bun run check` (ใน `microservices/`) | lint, typecheck และ test ผ่านทั้งหมด | `eslint .` ผ่าน, `tsc --noEmit` ผ่าน, `bun test`: 29 pass, 0 fail (6 files) | ผ่าน |
| Health check (Catalog) | `curl -i http://localhost:3101/health` | HTTP `200`, ระบุ `catalog` และ `catalog.sqlite` | `HTTP/1.1 200 OK` — `{"status":"ok","service":"catalog","database":"services/catalog/data/catalog.sqlite","dbReady":true}` | ผ่าน |
| Health check (Orders) | `curl -i http://localhost:3102/health` | HTTP `200`, ระบุ `orders` และ `orders.sqlite` | `HTTP/1.1 200 OK` — `{"status":"ok","service":"orders","database":"services/orders/data/orders.sqlite","dbReady":true}` | ผ่าน |
| Git status & diff check | `git status --short` และ `git diff --check` | ไม่มีไฟล์ SQLite ทดสอบถูก stage และไม่มีปัญหาช่องว่าง | `git status --short` ไม่พบไฟล์ `.sqlite` ถูก stage; `git diff --check` แปลง `CRLF` เป็น `LF` ในไฟล์ `.md` และ `.ts` แล้วตรวจซ้ำไม่มีแจ้งเตือน | ผ่าน |
| ตรวจขอบเขตข้อมูล (imports) | อ่าน imports/path ใน `services/catalog` และ `services/orders` | ไม่มี import `schema`/`client` หรือเปิด DB ข้าม Service | แต่ละ Service import เฉพาะ `../config`, `./db/client`, `./db/schema` และเชื่อมต่อไฟล์ SQLite ของตนเองเท่านั้น | ผ่าน |

## ข้อจำกัด / สิ่งที่ยังไม่ได้ตรวจ
- Health check ตอบ HTTP `200` ยืนยันเพียงว่าแต่ละ process ตอบสนองและเปิดฐานข้อมูลของตนเอง (`SELECT 1`) ได้เท่านั้น **ยังไม่ยืนยัน**การสร้างคำสั่งซื้อหรือการสื่อสารข้าม Service
- การเรียก HTTP ระหว่าง Order และ Catalog เป็นแผนสำหรับ Week 10 (ยังไม่สร้างในสัปดาห์นี้)

## คำตอบและ feedback รายบุคคล
- ชื่อผู้เรียน: เปรม
- ทำไม Order จึงเก็บชื่อและราคาสินค้า ณ เวลาสั่งซื้อ (snapshot): เพื่อเก็บประวัติว่าตอนลูกค้ากดซื้อ สินค้าชื่ออะไรและราคาเท่าไหร่ ต่อให้วันข้างหน้า Catalog จะเปลี่ยนชื่อหรือขึ้นราคา ออเดอร์เก่าก็จะได้ไม่เพี้ยน
- หาก Order นำ schema สินค้าของ Catalog มาใช้โดยตรง จะกระทบขอบเขตข้อมูลอย่างไร: ทั้งสองฝั่งจะผูกติดกันเกินไป ถ้า Catalog แก้ตารางหรือข้อมูลอะไร Order ก็จะพังตามทันที แยกกันทำงานไม่ได้เหมือนที่ตั้งใจไว้
- Health check ตอบ 200 บอกอะไรได้ และยังไม่พิสูจน์อะไร: บอกได้แค่ว่า Service เปิดติดและต่อฐานข้อมูลของตัวเองได้แล้ว แต่ยังไม่ได้ทดสอบว่า API ใช้งานจริงได้ไหม สั่งซื้อได้หรือเปล่า หรือคุยข้าม Service ได้หรือไม่