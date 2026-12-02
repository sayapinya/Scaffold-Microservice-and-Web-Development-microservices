API รายการสินค้า
สถานะ: PROPOSED
รุ่น: v1
เจ้าของข้อเสนอ: Microservice

## โครงสร้างข้อมูล
- `id` (`string`): รหัสสินค้า
- `name` (`string`): ชื่อสินค้า
- `priceSatang` (`number`, ค่าต่ำสุด `0`): ราคาสินค้าในหน่วยสตางค์ (เช่น `12900` = 129.00 บาท)
- `available` (`boolean`): สถานะความพร้อมจำหน่าย (`true` = พร้อมขาย, `false` = ไม่พร้อมขาย)

คำขอ: GET /api/v1/catalog/products
Request body: ไม่ส่ง
Query: available=true หรือ available=false
{
  "data": [
    { "id": "pen", "name": "ปากกาสีน้ำเงิน", "priceSatang": 2500, "available": true}
    { "id": "eraser", "name": "ยางลบ", "priceSatang": 800, "available": true }
    { "id": "ruler", "name": "ไม้บรรทัด", "priceSatang": 2000, "available": false }
    { "id": "sharpener", "name": "กบเหลาดินสอ", "priceSatang": 1500, "available": false }
  ]
}

