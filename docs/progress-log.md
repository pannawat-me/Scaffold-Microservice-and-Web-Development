# บันทึกความคืบหน้า

อัปเดตล่าสุด: 23/12/69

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