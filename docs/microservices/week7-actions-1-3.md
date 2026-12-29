# 7️⃣ Week 7 — Authentication ด้วย Cookie

[⬅️ กลับหน้ารวมงานวิชา IP](actions.md)

งานเรื่องเช็กสิทธิ์ด้วย Cookie ฝั่ง Microservices API ดูค่า `demo_session` ในคำขอ แล้วตอบ 401 (ยังไม่ล็อกอิน), 403 (สิทธิ์ไม่พอ) หรือ 200

[Pull request #10](https://github.com/thanathonSO/IP-MD-Work-Lab-GodJa/pull/10)

### Action 1

วางแผนสิทธิ์ของแต่ละ route และกำหนด status กับ JSON ที่คาดหวัง

- [แผนงาน (auth-plan)](week7-auth-plan.md)
- [Contract](../contracts/week7-auth-demo.v1.md)

### Action 2

สร้าง auth routes

- [โค้ด auth routes](../../microservices/src/auth.ts)

มี 2 route ต้องแนบ Cookie ทั้งคู่

- `GET /api/v1/week7/demo/products` ผู้ใช้ที่ล็อกอินแล้วเรียกได้ทุกคน
- `GET /api/v1/week7/demo/admin/audit` เรียกได้เฉพาะ admin

ลองยิงได้หลังเปิด API (ดู [Start Microservices](../../README.md#start-microservices)):

```sh
curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products
curl -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
```

### Action 3

รันเทสต์และยิง curl ผ่านแอปหลักเพื่อเทียบกับ Contract

- [เทสต์ (4 เคส)](../../microservices/test/auth.test.ts)
- [ผลเทสต์และ curl (Act 3)](act-3_%E0%B8%95%E0%B8%B1%E0%B8%87%E0%B8%84%E0%B9%8C_5.md)
