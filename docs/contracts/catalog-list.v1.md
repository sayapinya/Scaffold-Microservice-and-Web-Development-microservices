# API รายการสินค้า

สถานะ: PROPOSED รุ่น: v1 เจ้าของข้อเสนอ: Microservice

คำขอ: GET /api/v1/catalog/products Request body: ไม่ส่ง Query: available เลือกใส่ได้ รับ true หรือ false

ข้อมูลสินค้า:

| id | ชื่อสินค้า | priceSatang | available |
| :--- | :--- | :---: | :---: |
| pencil | ดินสอ | 1200 | true |
| ruler | ไม้บรรทัด | 2000 | false |
| eraser | ยางลบ | 800 | true |
| sharpener | กบเหลาดินสอ | 1500 | false |

รายละเอียด Field และหน่วยราคา:
- `id` (`string`): รหัสสินค้า
- `name` (`string`): ชื่อสินค้า
- `priceSatang` (`integer`): ราคาสินค้า หน่วยเป็นสตางค์ (เช่น 1200 สตางค์ = 12 บาท)
- `available` (`boolean`): สถานะพร้อมขาย (`true` = พร้อมขาย, `false` = ไม่พร้อมขาย)

ผลตอบกลับ:

| Query ที่ส่ง | Status ที่คาด | JSON Response Body | เหตุผล |
| :--- | :---: | :--- | :--- |
| available=true | 200 | `{"data":[{"id":"pencil","name":"ดินสอ","priceSatang":1200,"available":true},{"id":"eraser","name":"ยางลบ","priceSatang":800,"available":true}]}` | ทั้ง 2 รายการมี available เป็น true |
| available=false | 200 | `{"data":[{"id":"ruler","name":"ไม้บรรทัด","priceSatang":2000,"available":false},{"id":"sharpener","name":"กบเหลาดินสอ","priceSatang":1500,"available":false}]}` | ทั้ง 2 รายการมี available เป็น false |
| ไม่ส่ง | 200 | `{"data":[{"id":"pencil","name":"ดินสอ","priceSatang":1200,"available":true},{"id":"ruler","name":"ไม้บรรทัด","priceSatang":2000,"available":false},{"id":"eraser","name":"ยางลบ","priceSatang":800,"available":true},{"id":"sharpener","name":"กบเหลาดินสอ","priceSatang":1500,"available":false}]}` | ไม่ระบุ available จึงส่งข้อมูลทั้งหมด |
| available=yes | 422 | `{"error":{"code":"VALIDATION_ERROR","message":"available must be true or false","details":[{"field":"available","reason":"invalid_value"}]}}` | ค่าพารามิเตอร์ไม่ถูกต้อง (รับเฉพาะ true หรือ false) |

กรณีผิดพลาด:

| กรณี | Status | JSON Response Body | เหตุผล / รายละเอียด |
| :--- | :---: | :--- | :--- |
| ส่งค่า `available` ไม่ถูกต้อง เช่น `available=yes` หรือ `available=no` | 422 | `{"error":{"code":"VALIDATION_ERROR","message":"available must be true or false","details":[{"field":"available","reason":"invalid_value"}]}}` | ค่าที่ส่งไม่ตรงกับที่กำหนด (`true` หรือ `false` เท่านั้น) |
| Server เกิดปัญหาขณะสร้าง response | 500 | `{"error":{"code":"INTERNAL_ERROR","message":"ไม่สามารถแสดงรายการสินค้าได้ในขณะนี้"}}` | Server ไม่สามารถดำเนินการได้ |

