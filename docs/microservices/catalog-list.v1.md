# API รายการสินค้า
สถานะ: PROPOSED
รุ่น: v1
เจ้าของข้อเสนอ: Microservice

คำขอ: GET /api/v1/catalog/products
Request body: ไม่ส่ง
Query: available เลือกใส่ได้ รับ true หรือ false

{
  "data": [
    { "id": "pen", "name": "ปากกาสีน้ำเงิน", "priceSatang": 2500, "available": true}
    { "id": "ruler", "name": "ไม้บรรทัด", "priceSatang": 2000, "available": false }
    { "id": "eraser", "name": "ยางลบ", "priceSatang": 800, "available": true }
    { "id": "sharpener", "name": "กบเหลาดินสอ", "priceSatang": 1500, "available": false }
  ]
}


คำขอ: GET /api/v1/catalog/products
Request body: ไม่ส่ง
Query: available=true 
{
  "data": [
    { "id": "pen", "name": "ปากกาสีน้ำเงิน", "priceSatang": 2500, "available": true}
    { "id": "eraser", "name": "ยางลบ", "priceSatang": 800, "available": true }
  ]
}


คำขอ: GET /api/v1/catalog/products
Request body: ไม่ส่ง
Query: available=false

{
  "data": [
    { "id": "ruler", "name": "ไม้บรรทัด", "priceSatang": 2000, "available": false }
    { "id": "sharpener", "name": "กบเหลาดินสอ", "priceSatang": 1500, "available": false }
  ]
}