# Week 8 Order Rules

## Goal

พัฒนาระบบสร้างและยกเลิกคำสั่งซื้อ โดยตรวจสอบ
ความถูกต้องของข้อมูลก่อนบันทึกลงฐานข้อมูล

คำสั่งซื้อและรายการสินค้าต้องบันทึกสำเร็จพร้อมกัน
หากเกิดข้อผิดพลาดต้องย้อนกลับข้อมูลทั้งหมด

ผู้ใช้สามารถอ่านและยกเลิกได้เฉพาะคำสั่งซื้อของตนเอง
ตามเงื่อนไขสถานะที่ระบบกำหนด

## Trusted inputs

- productId และ quantity รับจาก Request ของผู้ใช้
- ชื่อสินค้าและราคาสินค้าต้องอ่านจากฐานข้อมูล
- ownerId ต้องมาจากข้อมูลยืนยันตัวตนที่เชื่อถือได้
- ไม่นำชื่อสินค้า ราคา และเจ้าของคำสั่งซื้อ
  ที่ผู้ใช้กำหนดเองใน Request มาใช้

## Rules

- quantity ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 5
- หาก quantity อยู่นอกช่วงที่กำหนดหรือไม่ใช่จำนวนเต็ม
  ระบบต้องปฏิเสธการสร้างคำสั่งซื้อ
- productId ต้องอ้างอิงถึงสินค้าที่มีอยู่ในฐานข้อมูล
- คำสั่งซื้อใหม่ต้องมีสถานะเริ่มต้นเป็น pending
- คำสั่งซื้อและรายการสินค้าต้องบันทึกสำเร็จพร้อมกัน
  หากเกิดข้อผิดพลาดต้องย้อนกลับข้อมูลทั้งหมด

## Transaction boundary

1. ตรวจสอบความถูกต้องของข้อมูลก่อนเริ่ม Transaction
2. เริ่ม Transaction
3. สร้างคำสั่งซื้อที่มีสถานะ pending
4. อ่านข้อมูลสินค้าจากฐานข้อมูล
5. บันทึกรายการสินค้าพร้อม Price Snapshot
6. Commit เมื่อทุกขั้นตอนสำเร็จ

หากไม่พบสินค้าหรือเกิดข้อผิดพลาดระหว่างบันทึก
ให้ Rollback โดยต้องไม่เหลือคำสั่งซื้อหรือรายการสินค้าใหม่
จาก Transaction นั้นในฐานข้อมูล

## Price snapshot

คัดลอกชื่อสินค้าและราคาต่อหน่วยจากตาราง products
มาเก็บไว้ในตาราง order_items ณ เวลาที่สั่งซื้อ

- productNameSnapshot: ชื่อสินค้า ณ เวลาที่สั่งซื้อ
- unitPriceCents: ราคาต่อหน่วย ณ เวลาที่สั่งซื้อ

หากชื่อหรือราคาสินค้าในตาราง products เปลี่ยนแปลง
ข้อมูล Snapshot ของคำสั่งซื้อเดิมต้องไม่เปลี่ยนตาม

## Ownership and allowed state transitions

- ผู้ใช้สามารถอ่านและยกเลิกได้เฉพาะคำสั่งซื้อของตนเอง
- ตรวจสอบ actorId กับ ownerId ของคำสั่งซื้อ
- อนุญาตให้เปลี่ยนสถานะจาก pending เป็น cancelled
- ไม่อนุญาตให้ยกเลิกคำสั่งซื้อที่มีสถานะ confirmed
- ไม่อนุญาตให้ยกเลิกคำสั่งซื้อที่มีสถานะ cancelled

## Acceptance cases

| Case | Input | Expected result | Must not happen |
|---|---|---|---|
| Valid order | productId=pen-01, quantity=2 | สร้าง Order สถานะ pending พร้อม Price Snapshot | นำราคาจาก Request มาใช้ |
| Invalid quantity (zero) | productId=pen-01, quantity=0 | ปฏิเสธการสร้างคำสั่งซื้อ | มี Order หรือ Order Item ใหม่ในฐานข้อมูล |
| Minimum quantity | productId=pen-01, quantity=1 | สร้างคำสั่งซื้อสำเร็จ | บันทึกจำนวนสินค้าไม่ตรงกับที่สั่ง |
| Maximum quantity | productId=pen-01, quantity=5 | สร้างคำสั่งซื้อสำเร็จ | บันทึกจำนวนสินค้าไม่ตรงกับที่สั่ง |
| Excess quantity | productId=pen-01, quantity=6 | ปฏิเสธการสร้างคำสั่งซื้อ | มี Order หรือ Order Item ใหม่ |
| Decimal quantity | productId=pen-01, quantity=1.5 | ปฏิเสธการสร้างคำสั่งซื้อ | มี Order หรือ Order Item ใหม่ |
| Price snapshot | สั่ง pen-01 จำนวน 2 ชิ้น ราคา 12900 จากนั้นเปลี่ยนราคาสินค้าเป็น 14900 | สร้าง Order สำเร็จ โดย unitPriceCents ของคำสั่งซื้อเดิมยังคงเป็น 12900 | ห้ามแก้ไข Snapshot เดิมหรือนำราคาใหม่มาคำนวณย้อนหลัง |
| Owner cancellation | actorId=user-a, orderId=order-001, ownerId=user-a, status=pending | ยกเลิกคำสั่งซื้อสำเร็จและเปลี่ยนสถานะเป็น cancelled | ห้ามลบ Order หรือ Order Item |
| Non-owner cancellation | actorId=user-b, orderId=order-001, ownerId=user-a, status=pending | ปฏิเสธการยกเลิก | สถานะต้องไม่เปลี่ยนจาก pending |
| Confirmed cancellation | actorId=user-a, orderId=order-002, ownerId=user-a, status=confirmed | ปฏิเสธการยกเลิก | สถานะต้องไม่เปลี่ยนจาก confirmed |
| Repeated cancellation | actorId=user-a, orderId=order-003, ownerId=user-a, status=cancelled | ปฏิเสธการยกเลิกซ้ำ | ห้ามเปลี่ยนแปลงข้อมูลคำสั่งซื้อเดิม |
| Product not found | productId=unknown, quantity=2 | ปฏิเสธการสร้างคำสั่งซื้อและ Rollback | ต้องไม่มี Order หรือ Order Item ใหม่ในฐานข้อมูล |
| Transaction rollback | บันทึก Order สำเร็จ แต่บันทึก Order Item ไม่สำเร็จ | Rollback การเปลี่ยนแปลงทั้งหมดใน Transaction | ห้าม Commit หรือเหลือ Order ที่ไม่มี Order Item |
| Negative quantity | productId=pen-01, quantity=-1 | ปฏิเสธการสร้างคำสั่งซื้อ | มี Order หรือ Order Item ใหม่ |
