## วิธีเรียก API

- **Method:** `GET`
- **Path:** `/api/v1/catalog/products`
- **Query:** `available` (optional: `"true"` | `"false"`)

### Request Flow

```text
+--------------------------------------+
| Client: GET /api/v1/catalog/products |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
| Handler: ตรวจสอบค่า available        |
+------------------+-------------------+
                   |
        +----------+----------+
        |          |          |
    ไม่ส่งค่า   true/false  ค่าอื่น
        |          |          |
        v          v          v
+--------------+ +------------+ +--------------------+
| คืนทั้งหมด    | | กรองตามค่า  | | ตอบกลับ HTTP 422   |
| (undefined)  | | boolean    | | VALIDATION_ERROR   |
+------+-------+ +-----+------+ +--------------------+
       |               |
       +-------+-------+
               |
               v
+--------------------------------------+
| ตอบกลับ HTTP 200: { data: [...] }    |
+--------------------------------------+
```


## 2. รูปแบบ Response

2.1 ไม่ส่ง available
เมื่อเรียก GET /api/v1/catalog/products ระบบจะส่งสินค้าทั้งหมดกลับมา

สถานะ: 200 OK
```json
{
  "data": [
    {
      "id": "notebook",
      "name": "สมุดบันทึก",
      "priceSatang": 12900,
      "available": true
    },
    {
      "id": "pen",
      "name": "ปากกาสีน้ำเงิน",
      "priceSatang": 2500,
      "available": false
    }
  ]
}
```
2.2 ส่ง available=true
เมื่อเรียก GET /api/v1/catalog/products?available=true ระบบจะส่งเฉพาะสินค้าที่พร้อมจำหน่าย

สถานะ: 200 OK
```json
{
  "data": [
    {
      "id": "notebook",
      "name": "สมุดบันทึก",
      "priceSatang": 12900,
      "available": true
    }
  ]
}
```
2.3 ส่ง available=false
เมื่อเรียก GET /api/v1/catalog/products?available=false ระบบจะส่งเฉพาะสินค้าที่ไม่พร้อมจำหน่าย

สถานะ: 200 OK
```json
{
  "data": [
    {
      "id": "pen",
      "name": "ปากกาสีน้ำเงิน",
      "priceSatang": 2500,
      "available": false
    }
  ]
}
```
2.4 ส่งค่า available ที่ไม่ถูกต้อง
ตัวอย่างเช่น GET /api/v1/catalog/products?available=yes หรือ GET /api/v1/catalog/products?available=

สถานะ: 422 Unprocessable Entity
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "available must be true or false",
    "details": [
      {
        "field": "available",
        "reason": "invalid_value"
      }
    ]
  }
}
```
ความหมายของข้อมูลใน Error Response:
- error คือส่วนที่เก็บรายละเอียดข้อผิดพลาด
- code คือรหัสประเภทข้อผิดพลาด ในกรณีนี้คือ VALIDATION_ERROR
- message คือข้อความอธิบายว่า available ต้องมีค่าเป็น true หรือ false
- details คือรายละเอียดของข้อมูลที่ไม่ถูกต้อง
- field ระบุชื่อฟิลด์ที่มีปัญหา คือ available
- reason ระบุสาเหตุว่าเป็นค่าที่ไม่ถูกต้อง (invalid_value)

## 3. ตารางผลที่คาด (5 กรณี)

2	GET /api/v1/catalog/products?available=true	
  available=true	200	ได้เฉพาะสมุดบันทึก

3	GET /api/v1/catalog/products?available=false	
  available=false	200	ได้เฉพาะปากกาสีน้ำเงิน

4	GET /api/v1/catalog/products?available=yes	
  available=yes	422	ได้ Error Response รหัส VALIDATION_ERROR
  
5	GET /api/v1/catalog/products?available=	
  available เป็นค่าว่าง	422	ได้ Error Response รหัส VALIDATION_ERROR
ฺ