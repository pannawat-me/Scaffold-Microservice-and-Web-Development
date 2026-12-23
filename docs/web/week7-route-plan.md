# แผนหน้าเว็บ Week 7

## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte | web/src/routes/week7/+layout.svelte | web/static/week7/resources.json | เมนูร่วม, ชื่อหน้า, ปุ่มโหลดรายการ, ปุ่ม Login ,ข้อความสถานะ และรายการสินค้า 2 รายการ |
| /week7/account | web/src/routes/week7/account/+page.svelte | web/src/routes/week7/+layout.svelte | - | เมนูร่วม, ชื่อหน้าบัญชี และข้อความหน้าบัญชีตัวอย่าง |

## Page outline
- `/week7`:หัวข้อหน้า, ปุ่มโหลดรายการ, ข้อความสถานะ และรายการสินค้า 2 รายการ
- `/week7/account`: เมนูจาก layout, หัวข้อหน้าบัญชี และข้อความหน้าบัญชีตัวอย่าง

## DOM map
- `/week7`: `<nav>` และลิงก์ `<a href="/week7">`, `<a href="/week7/account">` ใน `+layout.svelte`; `<main>` มี `<h1>`, `<button>`, `<p>` (ข้อความสถานะ) และ `<ul>` ที่มี `<li>`
- `/week7/account`: `<nav>` และลิงก์จาก `+layout.svelte`; `<main>` มี `<h1>` และ `<p>` แสดงข้อความหน้าบัญชีตัวอย่าง

## คำอธิบายแผน
- **หน้าบัญชีอยู่ในโฟลเดอร์ใด:** URL `/week7/account` มาจากโฟลเดอร์ `account` ภายใต้ `web/src/routes/week7/` (ไฟล์ `web/src/routes/week7/account/+page.svelte`)
- **เหตุใดเมนูจึงอยู่ใน layout:** เมนูอยู่ใน `web/src/routes/week7/+layout.svelte` เพราะทั้งหน้า `/week7` และ `/week7/account` ใช้แถบเมนูนำทางเดียวกัน จึงวางไว้ใน layout ร่วมเพื่อไม่ต้องเขียนซ้ำทุกหน้า

## Action 2 — ผลการตรวจ
| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| หน้า /week7 | แสดงรายการและเมนู | แสดงเมนูร่วม (`หน้าทรัพยากร`, `หน้าบัญชีตัวอย่าง`), รายการสินค้า 2 รายการ (`USB-C Adapter`, `Wireless Keyboard`) และปุ่มเข้าสู่ระบบ/ออกจากระบบตัวอย่างสลับข้อความสถานะได้ | ผ่าน |
| ข้อมูลว่าง | แสดงข้อความไม่มีรายการ | แสดงข้อความ `ไม่พบ resources ใน mock` เมื่อ `resources.json` เป็น `[]` | ผ่าน |
| ข้อมูลผิดรูปแบบ | แสดงข้อความผิดพลาด | แสดงข้อความ `ข้อมูลตัวอย่างไม่ตรงรูปแบบ` เมื่อชนิดข้อมูลไม่ตรงตาม `isResourceList` | ผ่าน |
| เปิดหน้าบัญชีโดยตรง | แสดงหน้าบัญชีตัวอย่าง | เปิด `/week7/account` โดยตรงได้ แสดงเมนูร่วมและข้อความ `หน้า account preview` | ผ่าน |

### คำอธิบายการทำงานและข้อจำกัด (Action 2)
- **การโหลดข้อมูล (`load`):** ฟังก์ชัน `load` ใน `web/src/routes/week7/+page.ts` เรียก `fetch('/week7/resources.json')` เพื่อดึงข้อมูลจำลองจาก `web/static/week7/resources.json` โดยตรวจ `!response.ok` เพื่อแยกกรณี `http-error` และจับข้อผิดพลาดเครือข่ายใน `catch` เพื่อคืนสถานะ `network-error` หากสำเร็จและผ่านการตรวจจะคืนสถานะ `ready` (มีข้อมูล) หรือ `empty` (รายการว่าง `[]`)
- **การตรวจรูปแบบข้อมูล:** ก่อนส่งข้อมูลให้หน้าเว็บแสดงผล `load` จะเรียก `isResourceList(payload)` จาก `web/src/lib/week7/resource.ts` ซึ่งตรวจว่า `payload` เป็น array และทุก item ผ่าน `isResource` (เป็น object ที่ไม่เป็น `null`, มี `id`, `code`, `name` เป็น `string` และ `isActive` เป็น `boolean`) หากไม่ผ่านจะคืนสถานะ `invalid-data` พร้อมข้อความ `'ข้อมูลตัวอย่างไม่ตรงรูปแบบ'` และไม่เอาข้อมูลมาแสดง
- **ข้อจำกัดของ demo login:** ปุ่ม `"เข้าสู่ระบบตัวอย่าง"` / `"ออกจากระบบตัวอย่าง"` ใน `web/src/routes/week7/+page.svelte` เปลี่ยนเพียงค่าตัวแปร `demoSignedIn` ในฝั่ง UI เพื่อสลับข้อความสถานะบนหน้าจอเท่านั้น ไม่มีการสร้างหรือตรวจ session/cookie, ไม่มีการตรวจสิทธิ์ (authorization) และไม่ได้ป้องกันข้อมูลใน API จริง ส่วนหน้า `/week7/account` สามารถเปิดเข้าถึงได้โดยตรงแม้ยังไม่ได้กดปุ่ม login ตัวอย่าง

## Action 3 — ผลการทดสอบ
- วันที่ตรวจ: 2026-12-22
- คำสั่ง: `bun run check` และ `bun run test:e2e -- e2e/week7-routing-load.spec.ts`
- ผลที่คาด: `bun run check` ผ่านครบ และ Playwright E2E ใน `web/e2e/week7-routing-load.spec.ts` ผ่านทุกเคส (โหลดข้อมูลปกติ, demo login/logout, เปิด `/week7/account` โดยตรง, รายการว่าง, HTTP 404, network error และ invalid JSON shape)
- ผลจริง:
`bun run check`
```bush
Running 22 tests using 2 workers

  ✓   1 [chromium] › e2e/starter.spec.ts:18:1 › increments the sample cart for each click (793ms)
  ✓   2 [chromium] › e2e/starter.spec.ts:7:1 › shows the sample catalog and navigates to it (697ms)
  ✓   3 [chromium] › e2e/starter.spec.ts:28:1 › starts a fresh sample cart after reloading (759ms)
  ✓   4 [chromium] › e2e/week2-form.spec.ts:3:1 › label focuses its number control (542ms)
  ✓   5 [chromium] › e2e/week2-form.spec.ts:10:1 › invalid quantity blocks submission (694ms)
  ✓   6 [chromium] › e2e/week2-form.spec.ts:19:1 › valid form carries name and value in its URL (872ms)
  ✓   7 [chromium] › e2e/week3-layout.spec.ts:3:1 › จอกว้างแสดงสินค้า 2 คอลัมน์ (426ms)
  ✓   8 [chromium] › e2e/week3-layout.spec.ts:12:1 › จอแคบไม่มีการเลื่อนซ้ายขวา (288ms)
  ✓   9 [chromium] › e2e/week3-layout.spec.ts:21:1 › Tab ตามลำดับและเห็นกรอบ focus (950ms)
  ✓  10 [chromium] › e2e/week5-fetch.spec.ts:3:1 › โหลดรายการสนามแบดมินตันจาก Web-owned mock (547ms)
  ✓  11 [chromium] › e2e/week6-resource-list.spec.ts:10:1 › แสดงสินค้าหลังโหลดสำเร็จ (577ms)
  ✓  12 [chromium] › e2e/week6-resource-list.spec.ts:17:1 › แสดงข้อความเมื่อรายการว่าง (486ms)
  ✓  13 [chromium] › e2e/week6-resource-list.spec.ts:24:1 › แสดง HTTP 404 (553ms)
  ✓  14 [chromium] › e2e/week6-resource-list.spec.ts:32:1 › แยก network failure จาก HTTP error (546ms)
  ✓  15 [chromium] › e2e/week6-resource-list.spec.ts:40:1 › ปฏิเสธข้อมูลผิดรูปแบบ (541ms)
  ✓  16 [chromium] › e2e/week7-routing-load.spec.ts:3:1 › loads layout and resources from the Web mock (489ms)
  ✓  17 [chromium] › e2e/week7-routing-load.spec.ts:18:1 › demo login changes UI state and can sign out (582ms)
  ✓  18 [chromium] › e2e/week7-routing-load.spec.ts:32:1 › account preview is directly accessible and not protected (435ms)
  ✓  19 [chromium] › e2e/week7-routing-load.spec.ts:41:1 › shows empty state from an empty fixture on client navigation (559ms)                                        
  ✓  20 [chromium] › e2e/week7-routing-load.spec.ts:50:1 › shows an HTTP error for a missing fixture response (464ms)
  ✓  21 [chromium] › e2e/week7-routing-load.spec.ts:59:1 › shows a network error when the fixture request is aborted (530ms)
  ✓  22 [chromium] › e2e/week7-routing-load.spec.ts:66:1 › rejects JSON with the wrong shape (569ms)

  22 passed (8.3s)
```

`bun run test:e2e -- e2e/week7-routing-load.spec.ts`
```bush
Running 7 tests using 2 workers

  ✓  1 [chromium] › e2e/week7-routing-load.spec.ts:3:1 › loads layout and resources from the Web mock (792ms)
  ✓  2 [chromium] › e2e/week7-routing-load.spec.ts:18:1 › demo login changes UI state and can sign out (889ms)
  ✓  3 [chromium] › e2e/week7-routing-load.spec.ts:32:1 › account preview is directly accessible and not protected (505ms)
  ✓  4 [chromium] › e2e/week7-routing-load.spec.ts:41:1 › shows empty state from an empty fixture on client navigation (592ms)
  ✓  5 [chromium] › e2e/week7-routing-load.spec.ts:50:1 › shows an HTTP error for a missing fixture response (596ms)
  ✓  6 [chromium] › e2e/week7-routing-load.spec.ts:59:1 › shows a network error when the fixture request is aborted (507ms)
  ✓  7 [chromium] › e2e/week7-routing-load.spec.ts:66:1 › rejects JSON with the wrong shape (426ms)

  7 passed (4.0s)
```
- คำตอบเรื่องการเปิด account โดยตรง: เหตุผลที่เปิด account ก่อน: การคลิกลิงก์ทำให้ universal load ทำงานใน browser ซึ่ง page.route จำลอง response ได้ การเปิด /week7 ตรงครั้งแรกอาจโหลดบน server ระหว่าง SSR จึงไม่ถูกดักโดย page.route ของ browser