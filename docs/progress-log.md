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

A01
สร้างไฟล์ `docs/web/week7-route-plan.md`  ดู template และตัวอย่างใน `speaker notes` 15
เขียน กำหนดตาราง Route plan ของ 2 หน้า (/week7 และ /week7/account) ให้ URL,
ไฟล์หน้า (+page.svelte), layout ร่วม (+layout.svelte) และแหล่งข้อมูลตรงกัน

คิดยังไงตอนทำ
- แยกเมนูไปไว้ใน +layout.svelte เพราะทั้ง /week7 และ /week7/account ใช้แถบเมนูชุดเดียวกัน การวางไว้ที่ web/src/routes/week7/+layout.svelte ช่วยให้ใช้ร่วมกันได้โดยไม่ต้องเขียนโค้ดเมนูซ้ำ
- แยกข้อมูลสินค้าออกจากข้อมูลผู้ใช้ ให้ /week7 ใช้ข้อมูลสินค้าจำลองจาก resources.json ส่วน
/week7/account เป็นแค่หน้าตัวอย่างสำหรับวางโครงสร้าง

เขียน Page outline และ DOM map 
เขียน คำอธิบายแผน

A02
สร้าง `web/src/lib/week7 web/src/routes/week7/account`

สร้าง `web/src/lib/week7/resource.ts` เพื่อกำหนดรูปแบบข้อมูลแต่ละรายการ
ตรวจว่า id, code, name เป็นข้อความ และ isActive เป็น boolean โค๊ดใน `speaker notes` 24

สร้าง `web/src/routes/week7/+page.ts` เพื่อโหลด `/week7/resources.json` โค๊ดใน `speaker notes` 25

ใน `web/src/routes/week7/+page.ts`
เกิดปัญหา import แดงหาโมดูล `./$types` , `$lib/week7/resource` ไม่เจอ
สาเหตุ 1 : SvelteKit เวอร์ชันนี้ถอด `$lib` ออกแล้วและโปรเจกต์ไม่ได้ตั้ง `alias` ไว้ 
วิธีแก้ : เปลี่ยนเป็น import `../../lib/week7/resource`

สาเหตุ 2 : `./$types` เป็นไฟล์ type ที่ SvelteKit สร้างให้อัตโนมัติใน `.svelte-kit/types/ `เมื่อเพิ่งสร้างโฟลเดอร์ week7/ ใหม่ ไฟล์นี้จะยังไม่ถูกสร้างขึ้น
วิธีแก้: bun run check 1 ครั้ง และ ctrl + shift+ p และเลือก `Typescript:Restart TS Server` 1 ครั้งก็จะหายแดง

สร้าง `web/src/routes/week7/+layout.svelte` ให้มีลิงก์ไปทั้งสองหน้า แสดงเนื้อหาของแต่ละหน้าในตำแหน่ง children ของ layout โค๊ดใน `speaker notes` 27

สร้าง `web/src/routes/week7/+page.svelte`
แสดงรายการเมื่อมีข้อมูล และแสดงข้อความเมื่อไม่มีข้อมูลหรือเกิดข้อผิดพลาด
ปุ่ม login/logout เปลี่ยนข้อความสถานะในหน้าจอเท่านั้น ไม่ได้ตรวจสิทธิ์จริง โค๊ดใน `speaker notes` 28

เพิ่มหัวข้อ Action 2 ใน `docs/web/week7-route-plan.m` อธิบายการโหลดข้อมูล การตรวจรูปแบบ และข้อจำกัดของ demo login ดู template และตัวอย่างใน `speaker notes` 32

- **การโหลดข้อมูล (`load`):** ฟังก์ชัน `load` ใน `web/src/routes/week7/+page.ts` เรียก `fetch('/week7/resources.json')` เพื่อดึงข้อมูลจำลองจาก `web/static/week7/resources.json` โดยตรวจ `!response.ok` เพื่อแยกกรณี `http-error` และจับข้อผิดพลาดเครือข่ายใน `catch` เพื่อคืนสถานะ `network-error` หากสำเร็จและผ่านการตรวจจะคืนสถานะ `ready` (มีข้อมูล) หรือ `empty` (รายการว่าง `[]`)
- **การตรวจรูปแบบข้อมูล:** ก่อนส่งข้อมูลให้หน้าเว็บแสดงผล `load` จะเรียก `isResourceList(payload)` จาก `web/src/lib/week7/resource.ts` ซึ่งตรวจว่า `payload` เป็น array และทุก item ผ่าน `isResource` (เป็น object ที่ไม่เป็น `null`, มี `id`, `code`, `name` เป็น `string` และ `isActive` เป็น `boolean`) หากไม่ผ่านจะคืนสถานะ `invalid-data` พร้อมข้อความ `'ข้อมูลตัวอย่างไม่ตรงรูปแบบ'` และไม่เอาข้อมูลมาแสดง
- **ข้อจำกัดของ demo login:** ปุ่ม `"เข้าสู่ระบบตัวอย่าง"` / `"ออกจากระบบตัวอย่าง"` ใน `web/src/routes/week7/+page.svelte` เปลี่ยนเพียงค่าตัวแปร `demoSignedIn` ในฝั่ง UI เพื่อสลับข้อความสถานะบนหน้าจอเท่านั้น ไม่มีการสร้างหรือตรวจ session/cookie, ไม่มีการตรวจสิทธิ์ (authorization) และไม่ได้ป้องกันข้อมูลใน API จริง ส่วนหน้า `/week7/account` สามารถเปิดเข้าถึงได้โดยตรงแม้ยังไม่ได้กดปุ่ม login ตัวอย่าง

A03
สร้าง web/e2e/week7-routing-load.spec.ts โค๊ดใน `speaker notes` 35
คำสั่ง: `bun run check` และ `bun run test:e2e -- e2e/week7-routing-load.spec.ts`

บันทึกคำสั่ง วันที่ ผลที่คาด และผลที่ได้จริงใน `docs/web/week7-route-plan.md` หัวข้อ Action 3