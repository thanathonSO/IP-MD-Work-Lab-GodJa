# Products API v1 — Emerald ร้านขายน้ำปั่น

**สถานะ** PROPOSED

**ขอบเขต** จัดการรายการสินค้าเครื่องดื่ม เช่น โกโก้ ชาเขียว และชาไทย ตาม [แผน CRUD](../microservices/week6-crud-plan.md)

## Product

```json
{
  "id": "r001",
  "code": "DR-001",
  "name": "โกโก้",
  "isAvailable": true,
  "createdAt": "2026-01-01T09:00:00.000Z"
}
```

- `id` เป็น string ที่เซิร์ฟเวอร์สร้าง
- `code` และ `name` เป็น string ที่ห้ามว่างหลัง `trim` และ `code` ต้องไม่ซ้ำ
- `isAvailable` เป็น boolean ที่ระบุว่าสินค้าพร้อมจำหน่ายหรือไม่
- `createdAt` เป็น string วันเวลาแบบ ISO 8601 ที่เซิร์ฟเวอร์สร้าง

## Error response

```json
{
  "error": {
    "code": "CODE_ALREADY_EXISTS",
    "message": "Code already exists"
  }
}
```

| HTTP | `error.code` | กรณี |
| --- | --- | --- |
| 404 | `NOT_FOUND` | ไม่พบสินค้าตาม `id` |
| 409 | `CODE_ALREADY_EXISTS` | รหัสสินค้าซ้ำกับรายการที่มีอยู่ |
| 422 | `VALIDATION_ERROR` | ข้อมูลใน request ไม่ผ่านการตรวจ |

## GET /api/v1/products

**Request** ไม่ต้องส่ง body

**Response 200**

```json
{
  "data": [
    {
      "id": "r001",
      "code": "DR-001",
      "name": "โกโก้",
      "isAvailable": true,
      "createdAt": "2026-01-01T09:00:00.000Z"
    },
    {
      "id": "r002",
      "code": "DR-002",
      "name": "ชาเขียว",
      "isAvailable": true,
      "createdAt": "2026-01-01T09:05:00.000Z"
    }
  ]
}
```

- ถ้ามีสินค้า ให้ตอบ `200` พร้อมรายการเรียงตาม `code` จากน้อยไปมาก
- ถ้าไม่มีสินค้า ให้ตอบ `200` พร้อม `{"data":[]}`

## GET /api/v1/products/:id

**Request** เช่น `GET /api/v1/products/r001` โดยไม่ต้องส่ง body

**Response 200**

```json
{
  "data": {
    "id": "r001",
    "code": "DR-001",
    "name": "โกโก้",
    "isAvailable": true,
    "createdAt": "2026-01-01T09:00:00.000Z"
  }
}
```

- ถ้าพบ `id` ให้ตอบ `200` พร้อมข้อมูลสินค้าที่ตรงกับ `id`
- ถ้าไม่พบ `id` ให้ตอบ `404 NOT_FOUND`

## POST /api/v1/products

**Request body**

```json
{
  "code": "DR-001",
  "name": "โกโก้"
}
```

**Response 201**

```json
{
  "data": {
    "id": "r001",
    "code": "DR-001",
    "name": "โกโก้",
    "isAvailable": true,
    "createdAt": "2026-01-01T09:00:00.000Z"
  }
}
```

- เมื่อข้อมูลถูกต้อง ให้บันทึกสินค้า 1 รายการและตอบ `201` พร้อมข้อมูลหลังบันทึก เซิร์ฟเวอร์สร้าง `id`, `createdAt` และกำหนด `isAvailable = true`
- ถ้า `code` หรือ `name` ขาดหาย ชนิดข้อมูลผิด หรือว่างหลัง `trim` ให้ตอบ `422 VALIDATION_ERROR` โดยไม่เพิ่มสินค้า
- ถ้า `code` ซ้ำ ให้ตอบ `409 CODE_ALREADY_EXISTS` โดยไม่เพิ่มสินค้า

## PUT /api/v1/products/:id

**Request** เช่น `PUT /api/v1/products/r001`

```json
{
  "code": "DR-001",
  "name": "โกโก้ปั่น",
  "isAvailable": true
}
```

**Response 200**

```json
{
  "data": {
    "id": "r001",
    "code": "DR-001",
    "name": "โกโก้ปั่น",
    "isAvailable": true,
    "createdAt": "2026-01-01T09:00:00.000Z"
  }
}
```

- เมื่อพบ `id` และข้อมูลถูกต้อง ให้แทนค่า `code`, `name` และ `isAvailable` แล้วตอบ `200` พร้อมข้อมูลหลังแก้ไข โดยคง `id` และ `createdAt` เดิม
- ถ้าไม่พบ `id` ให้ตอบ `404 NOT_FOUND`
- ถ้า `code` ซ้ำกับสินค้าอื่น ให้ตอบ `409 CODE_ALREADY_EXISTS`
- ถ้าส่งฟิลด์ไม่ครบ `code` หรือ `name` ว่างหลัง `trim` หรือชนิดข้อมูลผิด ให้ตอบ `422 VALIDATION_ERROR`

## DELETE /api/v1/products/:id

**Request** เช่น `DELETE /api/v1/products/r001` โดยไม่ต้องส่ง body

**Response 200**

```json
{
  "data": {
    "id": "r001",
    "deleted": true
  }
}
```

- ถ้าพบ `id` ให้ลบสินค้าและตอบ `200` พร้อม `id` และ `deleted: true`
- ถ้าไม่พบ `id` ให้ตอบ `404 NOT_FOUND`

## ตรวจเทียบก่อนรับรอง

ชื่อ `isAvailable` เป็นชื่อใน API ที่เสนอ ตาราง `resources` ของ Week 5 ใช้ `isActive` แบบ boolean จึงต้องยืนยันการแมปหรือ schema ที่ทีมจะใช้ก่อนพัฒนา ตรวจผลตอบกลับจริงตามเกณฑ์ข้างต้นก่อนเปลี่ยนสถานะของ contract
