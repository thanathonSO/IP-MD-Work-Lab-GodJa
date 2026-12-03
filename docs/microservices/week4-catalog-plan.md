# Act 1 วางแผน API รายการสินค้า

ใช้สมุดบันทึก (`notebook`) กับปากกาสีน้ำเงิน (`pen`) ตามตัวอย่างในเอกสาร *Microservice Development — Week 4 — Build a Product Catalog API with In-Memory Data* หน้า 22 สมุดพร้อมขาย ส่วนปากกาไม่พร้อมขาย

## วิธีเรียก API

ใช้ `GET /api/v1/catalog/products` โดยไม่ต้องส่ง request body

ถ้าจะดูเฉพาะสินค้าที่พร้อมขาย ให้เติม `?available=true` ท้าย URL ถ้าจะดูสินค้าที่ไม่พร้อมขาย ให้ใช้ `?available=false` ถ้าต้องการดูทั้งหมด ให้เรียก URL โดยไม่ใส่ `available`

```mermaid
flowchart TD
    A["ส่งคำขอ GET"] --> B{"API ตรวจค่า available"}
    B -->|"ไม่ส่ง"| C["อ่านสินค้าทั้งหมด"]
    B -->|"true หรือ false"| D["อ่านเฉพาะสินค้าที่ตรงกับค่าที่ส่งมา"]
    B -->|"ค่าว่างหรือค่าอื่น เช่น yes"| E["ตอบ 422 พร้อม VALIDATION_ERROR"]
    C --> F["ตอบ 200 พร้อมรายการสินค้าใน data"]
    D --> F
```

## API ส่งอะไรกลับมา

**เรียกสำเร็จ (`200 OK`)** ได้ JSON ที่มีรายการสินค้าอยู่ใน `data` สินค้าแต่ละชิ้นมีรหัส (`id`), ชื่อ (`name`), ราคาเป็นจำนวนเต็มหน่วยสตางค์ (`priceSatang`) และสถานะพร้อมขาย (`available` เป็น `true` หรือ `false`) ถ้ากรองแล้วไม่เจอสินค้า จะได้รายการว่าง `{"data": []}`

**ส่งค่าผิด (`422`)** ได้ JSON ที่มี `error.code` เป็น `VALIDATION_ERROR` ข้อความ `message` คือ `available must be true or false` ส่วน `details` ระบุ `field` เป็น `available` และ `reason` เป็น `invalid_value`

## ผลที่คาด

| Query ที่ส่ง | HTTP status | ผลที่คาด | เพราะอะไร |
| --- | --- | --- | --- |
| ไม่ส่ง `available` | `200 OK` | ได้ทั้งสมุดและปากกา (`notebook`, `pen`) | ไม่ได้กรองตามสถานะ |
| `available=true` | `200 OK` | ได้เฉพาะสมุด (`notebook`) | สมุดพร้อมขาย |
| `available=false` | `200 OK` | ได้เฉพาะปากกา (`pen`) | ปากกาไม่พร้อมขาย |
| `available=` | `422` | ได้ `error.code` เป็น `VALIDATION_ERROR` | ส่ง `available` มาแล้ว แต่ค่าว่างอยู่นอกค่าที่รับได้ |
| `available=yes` | `422` | ได้ `error.code` เป็น `VALIDATION_ERROR` | `yes` ไม่ใช่ค่าที่กำหนดไว้ |

เอกสาร Week 4 หน้า 20 ระบุว่าการส่ง `available=` คือส่งค่าว่าง จึงได้ `422` ส่วนการไม่ใส่ `available` เลยจะได้สินค้าทั้งหมด
