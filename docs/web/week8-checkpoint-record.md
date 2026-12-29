# Week 8 — Checkpoint Record

## ข้อมูลทั่วไป

- ผู้เรียน: นาย ธนธรณ์ สนตาเถร
- เลขที่ประจำรายวิชาของผู้เรียน: 6
- รายวิชา: Web Development (MD)
- วันที่ตรวจ: 29 ธันวาคม 2569
- Branch: `Week8-MD-action-1-3`

## สภาพแวดล้อม

- OS: Ubuntu 26.04.1 LTS (Resolute Raccoon)
- Kernel: Linux 7.0.0-56-generic
- Architecture: x86_64
- Runtime: Bun 1.4.5
- Language: TypeScript
- Framework: Svelte 5 / SvelteKit
- Build Tool: Vite
- Test Runner: Playwright
- Browser: Chromium
- API: Web Mock Endpoint

## คำสั่งที่ใช้ตรวจสอบ

รันจากโฟลเดอร์ `web/`

```bash
bun run test:e2e -- e2e/week8-order-flow.spec.ts
bun run check
```

## ผลการตรวจสอบจริง

| รายการ | ผลการตรวจ |
|---|---|
| Week 8 E2E Tests | 10 passed, 0 failed |
| Week 8 Test Duration | 3.8 s |
| ESLint | ผ่าน |
| Svelte Typecheck | 0 errors, 0 warnings |
| Production Build | ผ่าน |
| Full Test Suite | 27 passed, 0 failed |
| Test Files | 6 files |
| Full Test Duration | 5.6 s |

## กรณีที่ตรวจ

| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|---|
| สั่งซื้อสำเร็จ | notebook, quantity=2 | HTTP 201 และยอดรวม 258 บาท | ได้รับ HTTP 201 แสดงยอดรวมและสถานะถูกต้อง | ผ่าน |
| จำนวนต่ำกว่ากำหนด | quantity=0 | ปฏิเสธและไม่ส่ง Request | แสดงข้อความแจ้งเตือนและไม่มี Request | ผ่าน |
| จำนวนเกินกำหนด | quantity=100 | ปฏิเสธและไม่ส่ง Request | แสดงข้อความแจ้งเตือนและไม่มี Request | ผ่าน |
| จำนวนไม่เป็นจำนวนเต็ม | quantity=1.5 | ปฏิเสธและไม่ส่ง Request | แสดงข้อความแจ้งเตือนและไม่มี Request | ผ่าน |
| ไม่ระบุจำนวน | quantity ว่าง | ปฏิเสธและไม่ส่ง Request | แสดงข้อความแจ้งเตือนและไม่มี Request | ผ่าน |
| Server-side Validation | notebook, quantity=0 | HTTP 422 | ได้รับ HTTP 422 | ผ่าน |
| Pending State | หน่วง Request 1,500 ms | ปิดการใช้งานปุ่มระหว่างรอ | ปุ่มถูก Disabled และกลับมากดได้เมื่อเสร็จ | ผ่าน |
| Duplicate Submission | ส่งซ้ำระหว่าง Pending | มี Request เพียงครั้งเดียว | ตรวจพบ 1 Request | ผ่าน |
| Server Error | จำลอง HTTP 500 | แสดง Error และรักษาค่าฟอร์ม | ข้อมูลไม่หายและปุ่มกลับมากดได้ | ผ่าน |
| Network Error และ Retry | pen, quantity=3 | แสดง Error และส่งใหม่ได้ | ส่งใหม่สำเร็จ ยอดรวม 75 บาท | ผ่าน |

## ตรวจความเข้าใจรายบุคคล

### การส่งคำสั่งซื้อ

Frontend ตรวจสอบสินค้าและจำนวนก่อนส่ง Request โดยส่งเฉพาะ `productId` และ `quantity` ไปยัง Web Mock Endpoint ส่วนชื่อสินค้า ราคา และยอดรวมจะถูกกำหนดจากฝั่ง Server เพื่อไม่ให้ผู้ใช้สามารถกำหนดราคาสินค้าเองได้

เมื่อได้รับ HTTP 201 ระบบจะแสดงรายละเอียดคำสั่งซื้อจาก Response รวมถึงสถานะ `placed` และ `unpaid`

Code/Test ที่เกี่ยวข้อง:

- `web/src/routes/week8/+page.svelte`
- `web/src/routes/api/week8/orders/+server.ts`
- `creates an order successfully`

### การตรวจสอบข้อมูลและป้องกันการส่งซ้ำ

ตรวจสอบข้อมูลทั้งฝั่ง Frontend และ Backend เนื่องจากผู้ใช้สามารถส่ง Request ไปยัง Endpoint โดยตรงได้โดยไม่ผ่านฟอร์ม

ก่อนส่ง Request จะกำหนด `isSubmitting` เป็น `true` เพื่อปิดการใช้งานปุ่มและป้องกันการส่งซ้ำ เมื่อดำเนินการเสร็จจะกำหนดกลับเป็น `false` ในส่วน `finally`

Test ที่เกี่ยวข้อง:

- `backend rejects invalid quantity`
- `disables submit button while pending`
- `prevents duplicate submission while pending`

### การจัดการข้อผิดพลาด

กรณี HTTP Error ระบบได้รับ Response แต่มี HTTP Status ที่ไม่สำเร็จ จึงตรวจสอบผ่าน `response.ok` และ `response.status`

กรณี Network Error การเรียก `fetch()` ล้มเหลวและเข้าสู่ `catch` โดยระบบยังเก็บข้อมูลสินค้าและจำนวนไว้เพื่อให้ผู้ใช้สามารถส่งใหม่ได้

Test ที่เกี่ยวข้อง:

- `handles server error and preserves form values`
- `handles network error and allows retry`

## ปัญหาที่พบระหว่างการทดสอบ

การทดสอบ Network Error และ Retry ครั้งแรกไม่ผ่าน เนื่องจากกำหนดยอดรวมที่คาดหวังเป็น 177 บาท แต่ราคาปากกาใน Mock Catalog คือ 25 บาทต่อชิ้น

หลังจากตรวจสอบ Error Context พบว่าระบบแสดงยอดรวม 75 บาทได้ถูกต้อง จึงแก้ไขค่าที่คาดหวังใน Test และทดสอบใหม่จนผ่าน

## สรุปผล

ระบบสามารถส่งคำสั่งซื้อ ตรวจสอบข้อมูล แสดงสถานะระหว่างรอ และจัดการข้อผิดพลาดได้ตามเงื่อนไขที่กำหนด โดยราคาสินค้าและยอดรวมคำนวณจากข้อมูลฝั่ง Server

เมื่อเกิดข้อผิดพลาด ระบบยังคงข้อมูลที่ผู้ใช้กรอกไว้และสามารถส่งคำสั่งซื้อใหม่ได้

ผลการทดสอบ Week 8 ผ่านทั้งหมด 10 กรณี และผลการตรวจสอบทั้ง Web Project ผ่านทั้งหมด 27 กรณี

## ข้อจำกัด

- ระบบใช้ Web Mock Endpoint ยังไม่ได้เชื่อมต่อ Microservice หรือฐานข้อมูลจริง
- ไม่มีการบันทึกคำสั่งซื้อแบบถาวร
- การป้องกันการส่งซ้ำเป็นการควบคุมในระดับ Frontend
- การทดสอบ Pending ใช้การหน่วงเวลาแบบกำหนดคงที่ 1,500 มิลลิวินาที
- ทดสอบผ่าน Chromium ยังไม่ได้ทดสอบข้ามเบราว์เซอร์
- มีการกำหนด Live Region สำหรับแจ้งสถานะ แต่ยังไม่ได้ทดสอบด้วย Screen Reader จริง