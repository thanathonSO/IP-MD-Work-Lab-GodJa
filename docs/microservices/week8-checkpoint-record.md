# Week 8 — Checkpoint Record

## ข้อมูลทั่วไป

- ผู้เรียน: นาย ธนธรณ์ สนตาเถร
- เลขที่ประจำรายวิชาของผู้เรียน: 5
- รายวิชา: Internet Programming (IP)
- วันที่ตรวจ: 29 ธันวาคม 2569
- Branch: `Week8-IP-action-1-3`

## สภาพแวดล้อม

- OS: Ubuntu 26.04.1 LTS (Resolute Raccoon)
- Kernel: Linux 7.0.0-56-generic
- Architecture: x86_64
- Runtime: Bun 1.4.5
- Language: TypeScript
- Database: SQLite
- ORM: Drizzle ORM
- Test Runner: Bun Test
- Test Database: SQLite In-memory (`:memory:`)

## คำสั่งที่ใช้ตรวจสอบ

รันจากโฟลเดอร์ `microservices/`

```bash
bun test test/orders.test.ts
bun run check
```

## ผลการตรวจสอบจริง

| รายการ | ผลการตรวจ |
|---|---|
| Order Tests | 14 pass, 0 fail |
| Order Assertions | 44 expect() calls |
| Order Test Duration | 59.00 ms |
| ESLint | ผ่าน |
| TypeScript Typecheck | ผ่าน |
| Full Test Suite | 57 pass, 0 fail |
| Full Test Assertions | 148 expect() calls |
| Test Files | 7 files |
| Full Test Duration | 130.00 ms |
| Git Diff Check | ไม่พบปัญหา whitespace |

## กรณีที่ตรวจ

| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|---|
| สร้างคำสั่งซื้อ | pen-01, quantity=2 | สร้าง Order และ Item สำเร็จ | สถานะ pending และบันทึกราคาถูกต้อง | ผ่าน |
| ไม่พบสินค้า | unknown-product | ปฏิเสธและ Rollback | product_not_found และไม่เหลือ Order หรือ Item | ผ่าน |
| Price Snapshot | ราคาเปลี่ยนจาก 12900 เป็น 14900 | ราคาเดิมใน Order ไม่เปลี่ยน | Snapshot ยังคงเป็น 12900 | ผ่าน |
| เจ้าของยกเลิก | user-01, pending | ยกเลิกสำเร็จ | สถานะเปลี่ยนเป็น cancelled | ผ่าน |
| ผู้ใช้อื่นยกเลิก | user-02, pending | ปฏิเสธและไม่เปลี่ยนสถานะ | order_not_found และยังเป็น pending | ผ่าน |
| ยกเลิก confirmed | user-01, confirmed | ปฏิเสธ | invalid_transition และยังเป็น confirmed | ผ่าน |
| ยกเลิก cancelled | user-01, cancelled | ปฏิเสธ | invalid_transition และยังเป็น cancelled | ผ่าน |
| บันทึก Item ล้มเหลว | จำลอง INSERT failure | Rollback ทั้ง Transaction | เกิด Error และไม่เหลือ Order หรือ Item | ผ่าน |
| จำนวนติดลบ | quantity=-1 | ปฏิเสธ | invalid_input และไม่บันทึกข้อมูล | ผ่าน |
| จำนวนเป็นศูนย์ | quantity=0 | ปฏิเสธ | invalid_input และไม่บันทึกข้อมูล | ผ่าน |
| จำนวนเกินกำหนด | quantity=6 | ปฏิเสธ | invalid_input และไม่บันทึกข้อมูล | ผ่าน |
| จำนวนเป็นทศนิยม | quantity=1.5 | ปฏิเสธ | invalid_input และไม่บันทึกข้อมูล | ผ่าน |
| จำนวนขั้นต่ำ | quantity=1 | สร้างสำเร็จ | created และบันทึกจำนวน 1 | ผ่าน |
| จำนวนสูงสุด | quantity=5 | สร้างสำเร็จ | created และบันทึกจำนวน 5 | ผ่าน |

## Migration Verification

สร้าง Migration ด้วย Drizzle Kit

- Migration: `0002_thin_surge.sql`
- Database: `data/week8-orders-fresh.sqlite`

ตรวจสอบฐานข้อมูลใหม่แล้วพบตารางดังนี้

- `__drizzle_migrations`
- `products`
- `resources`
- `orders`
- `order_items`

## สรุปผล

Order Service สามารถสร้างและยกเลิกคำสั่งซื้อได้ตามกฎที่กำหนด โดยตรวจสอบจำนวนสินค้า ความเป็นเจ้าของ และสถานะของคำสั่งซื้อ

ชื่อและราคาสินค้าถูกบันทึกเป็น Snapshot ณ เวลาสั่งซื้อ หากเกิดข้อผิดพลาดระหว่างบันทึกรายการสินค้า ระบบจะ Rollback เพื่อไม่ให้มีคำสั่งซื้อที่ไม่สมบูรณ์ค้างอยู่ในฐานข้อมูล

ผลการทดสอบ Order Service ผ่านทั้งหมด 14 กรณี และผลตรวจทั้งโปรเจกต์ผ่านทั้งหมด 57 กรณี

## ข้อจำกัด

ผลการทดสอบ Week 8 ครอบคลุม Service และฐานข้อมูลด้วยข้อมูลจำลอง โดยส่ง actorId ให้ Service โดยตรง ยังไม่ยืนยันการทำงานผ่าน Order API, Web Interface หรือการเข้าสู่ระบบจริง

## ผลตรวจรายบุคคล

- ผู้เรียน / วันที่ตรวจ: รอการตรวจจากผู้สอน
- Branch: `Week8-IP-action-1-3`
- กรณีที่อธิบาย: รอการตรวจ
- ผลจริงและ Code/Test ที่อ้างถึง: รอการตรวจ
- Feedback และสิ่งที่ต้องตรวจซ้ำ: ยังไม่ได้รับ
- วันที่ตรวจซ้ำและผล: ยังไม่มี
