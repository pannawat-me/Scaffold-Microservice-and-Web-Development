# บันทึกความคืบหน้า

อัปเดตล่าสุด: 29/12/69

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

- [x] บันทึกผลจริงใน `docs/microservices/act-3_aka_no.md` พร้อมคำอธิบายรายบุคคล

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

#### A01
สร้างไฟล์ `docs/web/week7-route-plan.md`  ดู template และตัวอย่างใน `speaker notes` 15  
เขียน กำหนดตาราง Route plan ของ 2 หน้า (/week7 และ /week7/account) ให้ URL,  
ไฟล์หน้า (+page.svelte), layout ร่วม (+layout.svelte) และแหล่งข้อมูลตรงกัน  

คิดยังไงตอนทำ
- แยกเมนูไปไว้ใน +layout.svelte เพราะทั้ง /week7 และ /week7/account ใช้แถบเมนูชุดเดียวกัน การวางไว้ที่ web/src/routes/week7/+layout.svelte ช่วยให้ใช้ร่วมกันได้โดยไม่ต้องเขียนโค้ดเมนูซ้ำ  
- แยกข้อมูลสินค้าออกจากข้อมูลผู้ใช้ ให้ /week7 ใช้ข้อมูลสินค้าจำลองจาก resources.json ส่วน
/week7/account เป็นแค่หน้าตัวอย่างสำหรับวางโครงสร้าง  

เขียน Page outline และ DOM map  
เขียน คำอธิบายแผน

#### A02
สร้าง `web/src/lib/week7 web/src/routes/week7/account`

สร้าง `web/src/lib/week7/resource.ts` เพื่อกำหนดรูปแบบข้อมูลแต่ละรายการ  
ตรวจว่า id, code, name เป็นข้อความ และ isActive เป็น boolean โค๊ดใน `speaker notes` 24

สร้าง `web/src/routes/week7/+page.ts` เพื่อโหลด `/week7/resources.json` โค๊ดใน `speaker notes` 25

ใน `web/src/routes/week7/+page.ts`  
เกิดปัญหา import แดงหาโมดูล `./$types` , `$lib/week7/resource` ไม่เจอ  
สาเหตุ 1 : SvelteKit เวอร์ชันนี้ถอด `$lib` ออกแล้วและโปรเจกต์ไม่ได้ตั้ง `alias` ไว้  
วิธีแก้ : เปลี่ยนเป็น import `../../lib/week7/resource`

สาเหตุ 2 : `./$types` เป็นไฟล์ type ที่ SvelteKit สร้างให้อัตโนมัติใน `.svelte-kit/types/ `  เมื่อเพิ่งสร้างโฟลเดอร์ week7/ ใหม่ ไฟล์นี้จะยังไม่ถูกสร้างขึ้น  
วิธีแก้: bun run check 1 ครั้ง และ ctrl + shift+ p และเลือก `Typescript:Restart TS Server` 1 ครั้งก็จะหายแดง

สร้าง `web/src/routes/week7/+layout.svelte` ให้มีลิงก์ไปทั้งสองหน้า  แสดงเนื้อหาของแต่ละหน้าในตำแหน่ง children ของ layout โค๊ดใน `speaker notes` 27

สร้าง `web/src/routes/week7/+page.svelte`  
แสดงรายการเมื่อมีข้อมูล และแสดงข้อความเมื่อไม่มีข้อมูลหรือเกิดข้อผิดพลาด  
ปุ่ม login/logout เปลี่ยนข้อความสถานะในหน้าจอเท่านั้น ไม่ได้ตรวจสิทธิ์จริง โค๊ดใน `speaker notes` 28

เพิ่มหัวข้อ Action 2 ใน `docs/web/week7-route-plan.m` อธิบายการโหลดข้อมูล การตรวจรูปแบบ  และข้อจำกัดของ demo login ดู template และตัวอย่างใน `speaker notes` 32

- **การโหลดข้อมูล (`load`):** ฟังก์ชัน `load` ใน `web/src/routes/week7/+page.ts` เรียก `fetch('/week7/resources.json')` เพื่อดึงข้อมูลจำลองจาก `web/static/week7/resources.json` โดยตรวจ `!response.ok` เพื่อแยกกรณี `http-error` และจับข้อผิดพลาดเครือข่ายใน `catch` เพื่อคืนสถานะ `network-error` หากสำเร็จและผ่านการตรวจจะคืนสถานะ `ready` (มีข้อมูล) หรือ `empty` (รายการว่าง `[]`)
- **การตรวจรูปแบบข้อมูล:** ก่อนส่งข้อมูลให้หน้าเว็บแสดงผล `load` จะเรียก `isResourceList(payload)` จาก `web/src/lib/week7/resource.ts` ซึ่งตรวจว่า `payload` เป็น array และทุก item ผ่าน `isResource` (เป็น object ที่ไม่เป็น `null`, มี `id`, `code`, `name` เป็น `string` และ `isActive` เป็น `boolean`) หากไม่ผ่านจะคืนสถานะ `invalid-data` พร้อมข้อความ `'ข้อมูลตัวอย่างไม่ตรงรูปแบบ'` และไม่เอาข้อมูลมาแสดง
- **ข้อจำกัดของ demo login:** ปุ่ม `"เข้าสู่ระบบตัวอย่าง"` / `"ออกจากระบบตัวอย่าง"` ใน `web/src/routes/week7/+page.svelte` เปลี่ยนเพียงค่าตัวแปร `demoSignedIn` ในฝั่ง UI เพื่อสลับข้อความสถานะบนหน้าจอเท่านั้น ไม่มีการสร้างหรือตรวจ session/cookie, ไม่มีการตรวจสิทธิ์ (authorization) และไม่ได้ป้องกันข้อมูลใน API จริง ส่วนหน้า `/week7/account` สามารถเปิดเข้าถึงได้โดยตรงแม้ยังไม่ได้กดปุ่ม login ตัวอย่าง

A03
สร้าง web/e2e/week7-routing-load.spec.ts โค๊ดใน `speaker notes` 35  
คำสั่ง: `bun run check` และ `bun run test:e2e -- e2e/week7-routing-load.spec.ts`

บันทึกคำสั่ง วันที่ ผลที่คาด และผลที่ได้จริงใน `docs/web/week7-route-plan.md` หัวข้อ Action 3

### MD Silde-8

Note : -

##### สิ่งที่ต้องทำ

ก่อนอื่นต้องรู้ก่อนว่าสไลด์นี้จะให้เรา  
ตัวอย่างงานที่เราจะสร้าง  
ผู้ใช้เลือกสินค้า 1 รายการ ระบุจำนวน แล้วกดส่งคำสั่งซื้อ  
เว็บตรวจข้อมูลก่อนส่ง และแสดงผลจาก Web mock ซึ่งเป็น endpoint จำลองในเว็บแอป  
ข้อมูลในหน้าเว็บหายเมื่อ reload และ mock ไม่ได้บันทึกคำสั่งซื้อถาวร  

แต่ละกรณีเว็บต้องแสดงอะไร
- จำนวนไม่ใช่จำนวนเต็ม 1–99: แจ้งให้แก้ไขและไม่ส่ง request
- กำลังรอผล: แสดง “กำลังส่งคำสั่งซื้อ…” และปิดปุ่มส่งชั่วคราว
- ส่งสำเร็จ (201): แสดงสรุปคำสั่งซื้อจาก response
- ข้อมูลไม่ถูกต้อง (422): แจ้งให้ตรวจสอบสินค้าและจำนวน
- server error (500): แจ้งข้อผิดพลาดและเก็บค่าที่กรอกไว้
- เชื่อมต่อไม่ได้: แจ้ง network error และให้ลองใหม่

ข้อมูลที่ส่งและข้อมูลที่ได้รับ
เว็บส่งรหัสสินค้า productId และจำนวน quantity ไปยัง Web mock  
mock ส่งกลับเลขคำสั่งซื้อ สถานะ รายละเอียดสินค้า ราคา และยอดรวม

#### Action 1

โจทย์: วางแผนแบบฟอร์มสั่งซื้อสินค้าจำลองก่อนเริ่มพัฒนา  
กำหนดข้อมูลที่รับ วิธีตรวจ และผลที่เว็บต้องแสดง  
เขียนแผนใน `docs/web/week8-form-plan.md` โดยยังไม่ต้องเขียน component โค๊ดใน `speaker notes` 12

กรณีที่ต้องระบุในแผน
- ข้อมูลถูกต้อง: ทดลองกำหนดจำนวน 1 และ 99 รวมถึงกรณีสำเร็จ
- ข้อมูลไม่ถูกต้องใน browser: จำนวน 0, 100 หรือ 1.5 ต้องไม่ส่ง request
- mock ปฏิเสธข้อมูล: ส่งข้อมูลผิดหรือสินค้าที่ไม่รู้จัก แล้วได้รับ 422
- mock ตอบ 500 และกรณีเชื่อมต่อไม่ได้: แสดงข้อความที่เหมาะกับแต่ละกรณี
- ระหว่างรอ: แสดงสถานะและปิดปุ่มส่งชั่วคราวเพื่อช่วยลดการกดซ้ำ

วิธีคิดของ Action 1
ในหัวข้อ 1 ตอนแรกไม่เข้าใจว่าต้องใส่โค๊ดเข้าไปไหม เพราะโจทย์บอกว่า สินค้าและ label  
แต่หัวข้อนี้เป็นเอกสารวางแผนก็เลยไม่ได้ใส่โค๊ดเข้าไป ก็เลยใส่แค่ระบุชื่อ field, ข้อความ label  
และเงื่อนไขข้อมูล  
ในหัวข้อ 2 แค่ขั้นตอนการทำงานก็ต้องดูทีละขั้นตอน และวิธีดูว่าแต่ละขั้นทำอะไรก็แค่ดูตามสไลด์เพราะสไลด์ออกแบบมาแล้ว เช่น  
ขั้นตอนที่ 1 คือผู้ใช้ก็คิดตามเลยถ้าเราเป็นผู้ใช้เราจะเจออะไรแล้วกดอะไรบ้าง  
ขั้นตอนที่ 2 เว็บตรวจก็ใช้เงื่อนไข ก็ใช้เงื่อนไขสไลด์หน้า 15 ได้เลย  
ขั้นตอนที่ 3 หากข้อมูลถูกต้อง: ส่ง request พร้อม `productId` และ `quantity`  
ไปยัง Web mock endpoint ตามสไลด์หน้า 10  
ขั้นตอนที่ 4 ระหว่างรอ ก็ให้ขึ้น `"กำลังส่งคำสั่งซื้อ…"` และปิดปุ่มส่งชั่วคราว ตามเงื่อนไขสไลด์หน้า 15  
ขั้นตอนที่ 5 เมื่อได้รับผล ก็คิด response จากสไลด์หน้า 15 ได้เลย  
ในหัวข้อ 3 ข้อมูลที่ส่งและได้รับ
- Request ส่ง: เฉพาะ `productId` และ `quantity`
- Response สำเร็จแสดง: `orderId`, `orderStatus`, `paymentStatus`, `item` (`productId`, `productName`, `unitPriceSatang`, `quantity`, `lineTotalSatang`) และ `totalSatang  
Request , Response ก็เอาข้อมูลจาก `speaker notes` สไลด์หน้า 10  
ในหัวข้อ 4 ใช้กรณีจากในสไลด์หน้า 15 วิธีคิดก็ออกแบบตามที่สไลด์บอก
ในหัวข้อ 5 ใช้เอไอเพื่อหาข้อมูล

#### Action 2
นำแผนจาก Action 1 มาสร้างฟอร์มและ Web mock ที่ทำงานได้  
ผู้ใช้ต้องเห็นสถานะกำลังส่ง ผลสำเร็จ หรือข้อความแจ้งข้อผิดพลาด  
ใช้ข้อมูลสินค้าจำลอง ไม่เรียก Microservice และไม่บันทึกลงฐานข้อมู  

ตัวอย่างผลลัพธ์  
เลือกสมุด 2 เล่ม แล้วกดส่งคำสั่งซื้อ  
ระหว่างรอ: แสดง “กำลังส่งคำสั่งซื้อ…” และปิดปุ่มส่งชั่วคราว  
เมื่อสำเร็จ: แสดงสรุปสมุด 2 เล่ม ยอดรวม 258 บาทจาก response  
เมื่อข้อมูลผิดหรือส่งไม่สำเร็จ: แจ้งปัญหาและให้ผู้ใช้แก้ไขหรือลองใหม่  

`web/src/lib/week8/mockCatalog.ts` — เก็บรหัส ชื่อ และราคาสินค้าจำลอง  
`web/src/routes/api/week8/orders/+server.ts` — รับ POST ตรวจข้อมูลซ้ำ และส่งผลจำลองกลับ  
`web/src/routes/week8/+page.svelte` — แสดงฟอร์ม ตรวจข้อมูลก่อนส่ง และแสดงผล  

ใช้ AI Antigtavity IDE Gemini Hydrogen High ในการ prompt implements โดยใช้ prompt นี้  

Implement the Week 8 Web mock workflow only in:
`web/src/lib/week8/mockCatalog.ts`
`web/src/routes/api/week8/orders/+server.ts`
`web/src/routes/week8/+page.svelte`

Follow `docs/web/week8-form-plan.md`.
The browser request contains productId and quantity only.
Validate again in the server mock; return 201 for valid and 422 for invalid.
Show accessible pending, success, validation, HTTP error, and network error states.
Do not call Microservice, add persistence, trust client price/owner, or edit
dependencies, lockfiles, existing routes, or files outside these paths.
Report every changed path and any behavior not verified.

#### Action 3

เขียนและรัน Playwright test เพื่อตรวจฟอร์มและ Web mock จาก Action 2  
ตรวจทั้งกรณีสำเร็จ ข้อมูลผิด ระหว่างรอ และข้อผิดพลาด  
บันทึกคำสั่ง ผลที่รันจริง และสถานะผ่านหรือไม่ผ่าน  
สร้าง `web/e2e/week8-order-flow.spec.ts` โค๊ดจาก `speaker notes`  
ต้องเพิ่ม tests ตามโจทย์ ตรวจการตั้งค่า baseURL และรันจริงก่อนสรุปผล

Action 3 — กรณีที่ต้องทดสอบ
- ข้อมูลถูกต้อง: กรอกสินค้าและจำนวนที่ถูกต้องแล้วกดส่ง ตรวจว่าเว็บแสดง pending ระหว่างรอ และแสดงสรุปสินค้าจาก response เมื่อสำเร็จ
- จำนวนไม่ถูกต้อง: ทดลองเว้นว่าง กรอก 0, 100 หรือทศนิยม ตรวจว่าเว็บแจ้งให้แก้ไขและไม่ส่ง request ไปยัง endpoint
- ส่งข้อมูลผิดไปยัง endpoint โดยตรง: ส่ง request โดยไม่ผ่านฟอร์ม ตรวจว่า Web mock ตอบ HTTP 422
- ระหว่างรอ response: หน่วง response แล้วตรวจว่าเว็บแสดง pending ปิดปุ่มส่ง และไม่ส่ง request ซ้ำเมื่อพยายามกดอีกครั้ง
- HTTP 500: จำลองให้ mock ตอบ 500 ตรวจว่าเว็บแจ้ง server error และเก็บค่าที่ผู้ใช้กรอกไว้
- Network error: จำลองการเชื่อมต่อขัดข้อง ตรวจว่าเว็บแจ้งว่าเชื่อมต่อไม่ได้และเปิดให้ลองส่งใหม่
- วิธีจำลองใน Playwright: ใช้ route.fulfill กำหนด HTTP response และ route.abort จำลองการเชื่อมต่อขัดข้อง
- ทดสอบ pending: หน่วง response ให้มีเวลาตรวจข้อความและปุ่มระหว่างรอ จัดการ route แต่ละ test ไม่ให้กระทบกัน  

Note : กรณีสำเร็จตรวจ 201 และสรุปจาก response รวม orderStatus=placed และ paymentStatus=unpaid ตาม mock ตรวจค่าว่าง 0 100 และทศนิยมว่าถูกปฏิเสธโดย client โดยไม่มี request ตรวจ direct invalid request ได้ 422 แยกจากการตรวจ UI  

Note : page.route ใช้ดัก request ระหว่าง test; route.fulfill ใช้จำลอง response 500 ส่วน route.abort จำลองการเชื่อมต่อผิดพลาด ใช้การหน่วงหรือควบคุม response เพื่อให้ตรวจ pending ได้ ก่อนจบ test ให้จัดการ route เพื่อไม่รบกวนกรณีอื่น ตัวอย่าง test กรณีจำนวน 0 อยู่ใน speaker notes หน้าสร้างไฟล์ test และ`ผู้เรียนต้องเพิ่มกรณีเหล่านี้`

คำสั่งรั่น
```bush
bun run test:e2e -- e2e/week8-order-flow.spec.ts
bun run check
```

มีทั้งหมด 6 เทสที่เพิ่มขึ้นมา + 1 เทสตัวอย่างรวมเป็น 7 tests

สร้าง `docs/web/week8-checkpoint-record.md` จาก `repository root`  
บันทึก branch, environment, คำสั่ง, output จริง และผลแต่ละกรณี

### IP-Slide-08

#### กฎเมื่อสร้างคำสั่งซื้อ

| กฎ | ผลที่ต้องเห็น |
| --- | --- |
| input มี `productId` และ `quantity` | ระบบใช้ชื่อและราคาจากฐานข้อมูล และใช้เจ้าของจากข้อมูลยืนยันตัวตน |
| product ต้องมีใน products table | หากไม่พบสินค้า ระบบแจ้งว่าไม่พบ และไม่บันทึกคำสั่งซื้อ |
| `quantity` เป็นจำนวนเต็ม 1–5 รวมปลายทั้งสอง | จำนวน 1 และ 5 ใช้ได้; 0, 6, -1 และ 1.5 ใช้ไม่ได้ |
| ใช้ `products.priceCents` ที่อ่านจาก DB | แม้ผู้ใช้ส่งราคามา ระบบยังใช้ราคาสินค้าในฐานข้อมูล |
| เก็บ `productNameSnapshot` และ `unitPriceCents` | เมื่อร้านเปลี่ยนชื่อหรือราคา คำสั่งซื้อเดิมยังเก็บค่าตอนสั่ง |
| order เริ่มเป็น `pending` | บันทึกคำสั่งซื้อและรายการสินค้าครบทั้งคู่ หรือย้อนกลับทั้งคู่ |

#### ใครยกเลิกได้ และสถานะใดเปลี่ยนได้

| กฎ | ผลที่ต้องเห็น |
| --- | --- |
| อ่าน/ยกเลิกต้องตรวจ owner | actor คนอื่นอ่านหรือยกเลิกไม่ได้และสถานะไม่เปลี่ยน |
| เจ้าของยกเลิกได้เฉพาะ `pending` | `pending` เปลี่ยนเป็น `cancelled`; `confirmed` และ `cancelled` ยกเลิกไม่ได้ |

Action 1

สร้างไฟล์ `docs/microservices/week8-order-rules.md` โค๊ดจาก `speaker notes`  
โจทย์: ระบุว่าคำสั่งซื้อควรสำเร็จหรือถูกปฏิเสธในแต่ละกรณี ก่อนเริ่มเขียนโค้ด  
ต้องมี: อย่างน้อย 8 กรณี แต่ละกรณีระบุข้อมูลเข้า ผลที่คาด และข้อมูลที่ห้ามถูกบันทึก  
ข้อมูลที่ใช้: กฎหน้า 9–11 และข้อมูลสินค้าตัวอย่างจากผู้สอน  

ปัญหาใน Action 1
คิด Case ไปเขียนไม่ออก ก็เลยใช้รายละเอียดจากกฏที่ให้ ได้มา 9 Case
1. สั่งซื้อสำเร็จ
2. quantity = 5
3. quantity เป็น 0 หรือไม่ในอยู่กฏ/ไม่เป็นจำนวนเต็ม
4. ไม่พบสินค้าในฐานข้อมูล
5. ราคาสินค้าในฐานข้อมูลเปลี่ยนหลังสั่งซื้อ
6. บันทึกรายการสินค้าล้มเหลวระหว่าง transaction
7. เจ้าของยกเลิกคำสั่งซื้อสถานะ `pending`
8. เจ้าของยกเลิกคำสั่งซื้อสถานะ `confirmed` หรือ `cancelled`
9. actor คนอื่นอ่านหรือยกเลิกคำสั่งซื้อ

และ ไม่เข้าใจว่ามันจะบันทึกยังไงในหัวข้อ Transaction boundary  
ก็เลยไปหาดูในสไลด์ว่ามันทำยังไงก็ได้รู้ว่ามันต้องอยู่ใน สถานะ `pending`  
ถึงจะเริ่มการบันทึกได้ แล้วก็ไม่เข้าใจว่ามันแยกราคากันยังไง ถ้ามันราคาเดิม 10  
บาทแล้วอัพเดทราคา 20 บาทลูกค้าที่กดก่อน 20 บาททำไมถึงได้ 10 บาทอยู่  
ตอนนี้เข้าใจแล้วว่า ตอนลูกค้ากดสั่งซื้อ ระบบจะคัดลอกราคาในขณะนั้น (10 บาท)  
ไปบันทึกไว้ในรายการคำสั่งซื้อ เมื่อเจ้าของเปลี่ยนราคาเป็น 20 บาท  
ระบบจะแก้เฉพาะราคาในข้อมูลสินค้า ไม่ได้แก้ราคาในคำสั่งซื้อเก่า  
ลูกค้าที่สั่งก่อนจึงยังจ่าย 10 บาท ส่วนคนที่สั่งหลังจากนั้นจ่าย 20 บาท  

Action 2

โจทย์: นำกฎจาก Action 1 มาพัฒนา service สร้างและยกเลิกคำสั่งซื้อ  
ต้องทำ: เพิ่มตาราง orders และ order_items สร้าง service, tests และ migration  
ส่ง: schema.ts, orders.ts, orders.test.ts และไฟล์ migration ที่สร้าง พร้อม diff   

ปัญหาใน Action 2
Ai ไม่เพิ่มโค๊ดเข้ามาให้เพราะใช้ prompt จาก speaker note หน้า 21

```
Prompt ตัวอย่าง:
Implement only microservices/src/orders.ts and microservices/test/orders.test.ts using docs/microservices/week8-order-rules.md and the existing schema. Do not change products, auth, routes, dependencies, lockfiles, migrations, or files outside scope. createOrder inserts the pending order, then reads product name and price and writes the snapshot item inside one transaction. Missing product or insert failure rolls back the order and leaves no order. cancelOrder checks actor ownership and only permits pending. Never accept ownerId, price, or product name from user input. Add tests for acceptance cases. Report changed files and tests not run.
```

ตรง
"Implement only microservices/src/orders.ts and microservices/test/orders.test.ts ... `Do not change` products, auth, routes, dependencies, lockfiles, migrations, or files outside scope."

ไฟล์ `\microservices\src\db\schema.ts` อยู่นอกขอบเขตที่อนุญาตให้แก้ Ai จึงไม่กล้าแก้ไฟล์นั้นโดยพลการ

สรุป

ไฟล์ที่เพิ่มและแก้ไข
แก้ไข:
`microservices/src/db/schema.ts` — เพิ่มตาราง orders และ orderItems (order_items) โดยไม่แก้ตาราง products
`microservices/drizzle/meta/_journal.json` — อัปเดตประวัติ migration จากคำสั่ง bun run db:generate

เพิ่มใหม่:
`microservices/drizzle/0002_amused_venom.sql` (และ `microservices/drizzle/meta/0002_snapshot.json`) — ไฟล์ SQL migration สำหรับสร้างตาราง orders และ order_items
`microservices/src/orders.ts` — service สำหรับสร้าง อ่าน และยกเลิกคำสั่งซื้อ

| ฟังก์ชัน | หน้าที่ |
| --- | --- |
| `createOrder` | ตรวจข้อมูล แล้วสร้างออเดอร์ `pending` พร้อม snapshot ชื่อและราคาใน transaction เดียว (พลาดจะ rollback ทั้งหมด) |
| `getOrder` | ดูออเดอร์และรายการสินค้า (เฉพาะเจ้าของ) |
| `cancelOrder` | ยกเลิกออเดอร์ (เฉพาะเจ้าของ และสถานะ `pending`) |

**ตัวช่วยภายใน**

| ชื่อ | หน้าที่ |
| --- | --- |
| `OrderError` | error พร้อมรหัสบอกสาเหตุ |
| `requireNonEmptyString` | ห้ามเป็นค่าว่าง และตัดช่องว่างหัวท้าย |
| `validateQuantity` | จำนวนต้องเป็นจำนวนเต็ม `1-5` |
| `buildOrderSummary` | จัดรูปผลลัพธ์และคำนวณ `totalCents` |

`microservices/test/orders.test.ts` — ชุดทดสอบ 12 เคสตามกฎใน week8-order-rules.md (ผ่านครบทั้ง 12 เคส และ bun run check ผ่าน 35/35)

```bash
ชุดทดสอบทั้ง 12 เคสใน orders.test.ts:

Case 1 (สั่งซื้อสำเร็จ): สั่ง pen-01 จำนวน 2 ชิ้น -> สร้างคำสั่งซื้อสถานะ pending, unitPriceCents = 12900, totalCents = 25800 และบันทึกลง DB ครบทั้ง orders และ order_items
Case 2 (ขอบเขตล่าง quantity = 1): สั่ง 1 ชิ้นสำเร็จ ได้ totalCents = 12900
Case 3 (ขอบเขตบน quantity = 5): สั่ง 5 ชิ้นสำเร็จ ได้ totalCents = 64500
Case 4 (ปฏิเสธ quantity ผิดกติกา): ทดสอบ 0, 6, -1, 1.5, NaN -> โยน INVALID_QUANTITY และไม่บันทึกข้อมูลลง DB
Case 5 (ไม่พบสินค้าใน DB): สั่ง unknown-99 -> โยน PRODUCT_NOT_FOUND และ rollback ไม่เหลือคำสั่งซื้อค้างใน DB
Case 6 (ไม่รับข้อมูลปลอมจาก client): ส่ง ownerId, ราคา, ชื่อสินค้า และ status ปลอมมาใน input -> ระบบเมินค่าเหล่านั้น ใช้ actorId และราคา/ชื่อจาก DB ตามเดิม
Case 7 (snapshot ไม่เปลี่ยนเมื่อสินค้าแก้ราคา/ชื่อ): สั่ง pen-01 แล้วแก้ชื่อและราคาใน products เป็น 14900 -> คำสั่งซื้อเดิมยังเก็บชื่อเดิมและ unitPriceCents = 12900
Case 8 (rollback เมื่อ order_items insert ล้มเหลว): จำลอง trigger ให้ insert order_items error -> ระบบ rollback ทั้ง transaction ไม่เหลือแถวค้างใน orders และ order_items
Case 9 (เจ้าของยกเลิก pending สำเร็จ): เจ้าของสั่ง cancelOrder ที่สถานะ pending -> สถานะเปลี่ยนเป็น cancelled
Case 10 (ห้ามยกเลิก confirmed หรือ cancelled): เจ้าของพยายามยกเลิกคำสั่งซื้อที่ confirmed หรือ cancelled แล้ว -> โยน INVALID_STATE_TRANSITION และสถานะเดิมไม่เปลี่ยน
Case 11 (actor คนอื่นอ่าน/ยกเลิกไม่ได้): buyer-02 พยายาม getOrder หรือ cancelOrder ของ buyer-01 -> โยน FORBIDDEN และสถานะคำสั่งซื้อยังเป็น pending
Validation & Not Found เพิ่มเติม: ตรวจ getOrder/cancelOrder กับ orderId ที่ไม่มีอยู่จริง (ORDER_NOT_FOUND) และตรวจ actorId หรือ productId ที่เป็นค่าว่าง (INVALID_INPUT)
```

Action 3

โจทย์: ตรวจ service คำสั่งซื้อจาก Action 2 และบันทึกผลที่ตรวจซ้ำได้  
ต้องทำ: รัน tests ตรวจราคา เจ้าของ สถานะ และ rollback แล้วบันทึกผลจริง  
ส่ง: docs/microservices/week8-checkpoint-record.md  
ผ่านเมื่อ: tests ที่กำหนดผ่าน กรณีถูกปฏิเสธไม่เปลี่ยนข้อมูล และอธิบายผลได้  

แค่บันทึกผลจาก Action 2

### IP-Slide-09

Action 1

โจทย์: วางแผนว่า Catalog และ Order รับผิดชอบข้อมูลอะไร และป้องกันการเข้าถึงฐานข้อมูลข้าม Service อย่างไร  
สร้าง `docs/microservices/week9-boundary-map.md` โดยทำแผนและเกณฑ์ตรวจด้วยตนเอง

Action นี้ทำตามตัวอย่างใน speaker notes ได้เลย ทั้ง Catalog Service, Order Service  
งานนี้แค่แบ่งหน้าที่และโครงสร้างไฟล์ แยกเป็น Catalog Service (ดูแลสินค้าและราคาปัจจุบัน)   
กับ Order Service (ดูแลคำสั่งซื้อและราคา/ชื่อ snapshot ตอนสั่ง)  
กำหนดว่าแต่ละ Service มีโฟลเดอร์, ไฟล์ config, schema, migration, ไฟล์ SQLite  
(catalog.sqlite กับ orders.sqlite) และ port (3101 กับ 3102) แยกกัน  

Action 2
เริ่มจากสร้างไฟล์ `microservices/services/`   แล้วเราก็สร้างไฟล์ตามแผนที่ออกแบบให้ครบทั้ง 2 โฟลเดอร์ catalog,orders

หลังจากสร้างไฟล์แล้วในสไลด์ไม่มีโค๊ดให้มาในแต่ละไฟล์ แต่ให้ prompt มาแทนก็เลยให้ Antigravity IDE เจนโค๊ดมาให้  
```bash
Read docs/microservices/week9-boundary-map.md as the specification. Edit only
paths inside microservices/services/catalog/** and
microservices/services/orders/**.
Catalog owns products and catalog.sqlite. Order owns orders, order_items,
snapshots, and orders.sqlite. Each has its own config, Drizzle schema/config,
SQLite client, Elysia app, entry point, and GET /health on ports 3101/3102.
Each health route must run SELECT 1 on its own SQLite connection and report
its own service/database name. Keep productId in Order as a plain reference;
never import or open the other service schema/database.
Do not edit docs/microservices/week9-boundary-map.md,
microservices/src/**, docs/contracts/**, package files, lockfiles, or any other
path outside those two service directories.
Do not add business endpoints, auth, cross-service HTTP calls, dependencies,
or deployment claims. Report every changed path and unverified behavior.
```

แล้วมันก็สรุปมาตามนี้

สรุปสิ่งที่สร้างและแยกขอบเขต

#### 1. Catalog Service (บริการสินค้า)

| ไฟล์ | ทำอะไร |
| --- | --- |
| `config.ts` | ตั้งค่าพื้นฐาน: ชื่อบริการคือ “catalog” ทำงานที่พอร์ต 3101 และบอกที่อยู่ไฟล์ฐานข้อมูล |
| `db/schema.ts` | ออกแบบตารางเก็บข้อมูล มีตารางเดียวคือ `products` (รหัส, sku, ชื่อ, ราคา, วันที่สร้าง) |
| `db/client.ts` | ตัวเชื่อมต่อฐานข้อมูลของ Catalog เปิดระบบตรวจความเชื่อมโยงระหว่างตาราง และมีตัวเช็คว่าฐานข้อมูลพร้อมใช้ไหม |
| `db/migrate.ts` + `drizzle.config.ts` + `drizzle/` | ชุดเครื่องมือสร้างและอัปเดตโครงตารางในฐานข้อมูล (migration) เฉพาะของ Catalog |
| `app.ts` และ `index.ts` | ตัวเซิร์ฟเวอร์จริง มีหน้า `GET /health` ไว้ถามว่า "ยังสบายดีไหม" ถ้าฐานข้อมูลปกติตอบ 200 ถ้าเสียตอบ 503 โดยไม่เปิดเผยข้อมูลลับ |
| `test/catalog.test.ts` | ชุดทดสอบ 5 ข้อ: เช็คค่าตั้งค่า, หน้า `/health` (ทั้งตอนปกติและตอนปิดฐานข้อมูล), migration สร้างเฉพาะตาราง `products`, และเช็คว่าโค้ดไม่ไปดึงของ Orders มาใช้ |

#### 2. Order Service (บริการคำสั่งซื้อ)

| ไฟล์ | ทำอะไร |
| --- | --- |
| `config.ts` | เหมือนกัน แต่ชื่อ “orders” พอร์ต 3102 และใช้ฐานข้อมูล `orders.sqlite` |
| `db/schema.ts` | มี 2 ตาราง: `orders` (หัวใบสั่งซื้อ: เจ้าของ, สถานะ, วันที่) และ `order_items` (รายการในใบ: สินค้าอะไร, ชื่อสินค้า ณ ตอนซื้อ, ราคาต่อหน่วย, จำนวน) |
| `db/client.ts` | ตัวเชื่อมต่อฐานข้อมูลของ Orders พร้อมตัวเช็คความพร้อม |
| `db/migrate.ts` + `drizzle.config.ts` + `drizzle/` | ชุดสร้างและอัปเดตตารางของ Orders (`orders`, `order_items`) |
| `app.ts` และ `index.ts` | เซิร์ฟเวอร์ของ Orders มีหน้า `/health` ตอบ 200 หรือ 503 แบบเดียวกับ Catalog |
| `test/orders.test.ts` | ชุดทดสอบ 5 ข้อ แนวเดียวกับ Catalog แต่เช็คตาราง `orders` และ `order_items` |

Action 3

ตรวจว่า Catalog และ Order เริ่มทำงานแยกกันและใช้ฐานข้อมูลของตนเอง
เรียก health check แล้วตรวจ response, config และ imports เพื่อดูขอบเขตข้อมูล
บันทึกผลที่พบจริงและสิ่งที่ยังไม่ได้ตรวจใน docs/microservices/week9-checkpoint-record.md
ดู template และตัวอย่างการกรอกใน speaker notes ของหน้าบันทึกผล

ปัญหา
เมื่อ curl -i http://localhost:3101/health  
curl -i http://localhost:3102/health  
มันขึ้น http 503 ซึ่งไม่ปกติ มันต้อง 200 "status":"ok"
สาเหตุคือ powershell ที่รันอยู่ตอนนี้ถูกเปิดด้วย Bun ฝั่ง Windows
พอเปิดไฟล์ SQLite ผ่าน path ของ WSL (\\wsl.localhost\Ubuntu\...) จะติดปัญหา file lock และขึ้น  
`ตอนแรกรันผ่าน bash ตามสไลด์แต่พอทำตามจริงๆมัน 503`

วิธีแก้  
กด Ctrl+C หยุดทั้ง 2 โปรเซสที่รันอยู่ใน Windows PowerShell ก่อน
เปิดเทอร์มินัล WSL Ubuntu แล้วรันใหม่จากฝั่ง Linux โดยตรง