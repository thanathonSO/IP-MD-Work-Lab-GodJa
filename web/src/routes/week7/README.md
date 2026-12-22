# 🧩 Week 7 · Action 2 ของตัง

## ✅ ทำแล้ว

| ไฟล์ | งานที่ทำ |
| --- | --- |
| [resource.ts](../../lib/week7/resource.ts) | กำหนดชนิด `Resource` และตรวจรูปแบบรายการจาก JSON |
| [+page.ts](./+page.ts) | โหลดข้อมูลจาก `/week7/resources.json` และส่งสถานะ `ready`, `empty`, `http-error`, `invalid-data` หรือ `network-error` ให้หน้าเว็บ |
| [+layout.svelte](./+layout.svelte) | ทำเมนูร่วมของ `/week7` และ `/week7/account` พร้อมแสดงเนื้อหาของแต่ละหน้าผ่าน `children()` |

## 🧪 ผลที่ตรวจแล้ว

- เทสต์ตัวโหลดข้อมูลผ่าน 6/6 รวมกรณี fetch ล้มเหลวและ JSON อ่านไม่ได้
- Chromium ผ่าน 2/2 เมื่อใช้หน้าจำลองสำหรับตรวจเมนู การเปลี่ยนหน้า และการโหลดข้อมูล
- Lint, type check และ build ผ่าน ส่วน Playwright ชุดเดิมผ่าน 9/10 โดยเทสต์ลำดับ Tab ของ Week 3 คาดชื่อ `ตะกร้าตัวอย่าง` แต่หน้า Week 2 ใช้ `Shopping Cart`

## 🤝 ส่งต่อให้ใต้

- นำกิ่ง `act-2/tung` ไปรวมกับกิ่งงานของใต้เมื่อพร้อม แล้วใช้ข้อมูล `data.state`, `data.resources` และ `data.message` ใน `+page.svelte` ส่วน `account/+page.svelte` จะใช้เมนูจาก layout เดียวกัน
- ประสานเพื่อน Action 1 ให้นำ `docs/web/week7-route-plan.md` และ `web/static/week7/resources.json` ขึ้นกิ่งที่กลุ่มใช้ร่วมกัน ตัวโหลดต้องใช้ไฟล์ JSON ที่ path นี้เพื่อแสดงรายการจริง
- หลังรวมงานแล้ว ลองเปิดทั้งสองหน้าและตรวจรายการปกติ รายการว่าง ข้อผิดพลาด และปุ่ม Login/Logout แบบสาธิตตามงานกลุ่ม
