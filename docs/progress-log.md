# บันทึกความคืบหน้า

อัปเดตล่าสุด: 19/12/69

## สถานะตอนนี้

- [x] เริ่มต้นไฟล์บันทึกงาน
- [x] IP Slide Week-7 ด้วยตนเอง Week 6 on 10/12/2026

## รายละเอียดแต่ละสัปดาห์

### IP Slide Week-7
- [x] บันทึก หลักฐาน การทำงานไว้ใน github ของตนเอง
(timestamp จะต้องก่อนเวลา 10 DEC 2026, 5.00 PM)
##### สิ่งที่ต้องทำ
act1
- [x] สร้าง docs/microservices/week7-auth-plan.md ครบ 2 endpoint และ 4 กรณี session
- [x] สร้าง docs/contracts/week7-auth-demo.v1.md พร้อมระบุสถานะ PROPOSED
- [x] ตรวจ status และ response body ที่คาด พร้อมระบุข้อมูลที่ห้ามคืน
- [x] อธิบายได้ว่าทำไม buyer ที่มี session จึงได้ 403 จาก admin audit

act2
- [x] สร้าง microservices/src/auth.ts และเชื่อมใน microservices/src/app.ts
- [x] Route ตรวจตัวตนก่อน role และแยกผลที่คาด 401, 403 และ 200

```bash
# /products: 401 → 401 → 200 → 200
curl -i http://localhost:3000/api/v1/week7/demo/products
curl -i -b "demo_session=unknown" http://localhost:3000/api/v1/week7/demo/products
curl -i -b "demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products
curl -i -b "demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/products

# /admin/audit: 401 → 401 → 403 → 200
curl -i http://localhost:3000/api/v1/week7/demo/admin/audit
curl -i -b "demo_session=unknown" http://localhost:3000/api/v1/week7/demo/admin/audit
curl -i -b "demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/admin/audit
curl -i -b "demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
```

- [x] ตรวจ /health, routes เดิม และไฟล์ที่เปลี่ยนทั้งหมดอยู่ในขอบเขต

act 3 

- [x] สร้าง microservices/test/auth.test.ts และรัน test/check

```bash
bun test test/auth.test.ts 
bun run check
```

- [x] checks ผ่าน เปิด server และตรวจ status/body ด้วย curl

```bash
# ผลที่คาดตามลำดับ: 401 → 200 → 403 → 200
curl -i http://localhost:3000/api/v1/week7/demo/products
curl -i -H 'Cookie: demo_session=week7-test-buyer' \http://localhost:3000/api/v1/week7/demo/products
curl -i -H 'Cookie: demo_session=week7-test-buyer' \http://localhost:3000/api/v1/week7/demo/admin/audit
curl -i -H 'Cookie: demo_session=week7-test-admin' \http://localhost:3000/api/v1/week7/demo/admin/audit
```

- [x] บันทึกผลจริงใน docs/microservices/act-3_aka_no.md พร้อมคำอธิบายรายบุคคล

### MD Silde-6

Note : concept -> implements

##### สิ่งที่ต้องทำ
act2
- [x] mini-ecommerce 3 รายการชุดเดียวกัน component แสดงชื่อ รหัส และสถานะสินค้า หรือข้อความเมื่อรายการว่าง
- [x] แสดงสินค้า 3 รายการ พร้อมรหัส ชื่อ และสถานะถูกต้อง
- [x] ส่งรายการว่างแล้วแสดง “ไม่พบรายการ”
- [x] มี mock contract, fixture, type/validator และ component ครบ

act3
- [x] ตรวจ success และ empty ได้ผลตามที่คาด
- [x] ตรวจ HTTP 404, network และ invalid data แยกกัน
- [x] invalid data ไม่ถูกแสดง และ Child ไม่โหลดข้อมูลเอง
- [x] รัน E2E และ check; บันทึกผลจริงหรือระบุว่ายังไม่ได้ตรวจ

### MD Silde-7

Note : -

##### สิ่งที่ต้องทำ

- [ ]
- [ ]