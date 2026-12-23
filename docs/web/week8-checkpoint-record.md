# Week 8 Checkpoint Record

- ชื่อผู้เรียน: ปัณ
- Branch: MD-ACT08
- สภาพแวดล้อม: WSL
- วันที่ตรวจ: 23/12/2569

## คำสั่งและผลที่รันจริง
- คำสั่ง:
  - `bun run test:e2e -- e2e/week8-order-flow.spec.ts` (ใน `web/`)
  - `bun run check` (ใน `web/`)
- Output จริง:
  - `bun run test:e2e -- e2e/week8-order-flow.spec.ts` → `vite build` สำเร็จ และ Playwright ผ่าน `7 passed (6.4s)`
  - `bun run check` → `eslint .` ผ่าน (0 errors, 0 warnings), `svelte-check` พบ `0 errors and 0 warnings`, `vite build` สำเร็จ และ `playwright test` ผ่านทั้งหมด `29 passed (10.6s)`

## ผลการทดสอบ
| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| จำนวน `0` | แจ้งเตือนและไม่ส่ง request | แสดง `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` และจำนวน POST request = `0` | ผ่าน |
| จำนวนเว้นว่าง, `100`, `1.5` | แจ้งเตือนใน browser และไม่ส่ง request | แสดง `role="alert"` ข้อความ `กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99` และจำนวน POST request = `0` | ผ่าน |
| ข้อมูลถูกต้อง (`notebook`, จำนวน `2`) | ส่งเฉพาะ `productId`, `quantity` ได้ `201` และแสดงสรุปจาก response | Request มีเฉพาะ `{ productId: 'notebook', quantity: 2 }`, ได้ `201` และแสดง `week8-order-1`, `placed`, `unpaid`, `25,800 สตางค์ (258 บาท)` | ผ่าน |
| ยิง endpoint โดยตรงด้วยข้อมูลผิด / ปลอมราคา | คืน `422` สำหรับข้อมูลผิด และไม่เชื่อราคา/`ownerId` จาก client | `0`, `1.5`, `unknown-item` คืน `422` และเคสส่ง `unitPriceSatang: 1` คืน `201` ด้วยราคาจริง `25800` สตางค์ | ผ่าน |
| ระหว่างรอ response (pending) | แสดง `กำลังส่งคำสั่งซื้อ…`, ปิดปุ่มส่ง และไม่ส่งซ้ำ | แสดง `role="status"` ข้อความ `กำลังส่งคำสั่งซื้อ…`, ปุ่ม `disabled`, กดซ้ำไม่ส่งเพิ่ม (`requests === 1`) และเปิดปุ่มคืนเมื่อเสร็จ | ผ่าน |
| HTTP 500 | แจ้ง server error และเก็บค่าที่กรอกไว้ | แสดง `role="alert"` (`data-error-kind="http-error"`) มีข้อความ `500` และค่า `pen-set`, จำนวน `5` ยังอยู่ | ผ่าน |
| Network error (`route.abort`) | แจ้งเชื่อมต่อไม่ได้, เก็บค่าฟอร์ม และลองใหม่ได้ | แสดง `role="alert"` (`data-error-kind="network-error"`), ค่าจำนวน `2` ยังอยู่ และกดส่งใหม่ได้ `week8-order-1` (`258 บาท`) | ผ่าน |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test:
  - Code: [web/src/routes/week8/+page.svelte](file:///wsl.localhost/Ubuntu/home/pannawat/course-work/Scaffold-Microservice-and-Web-Development/web/src/routes/week8/+page.svelte) (`submitOrder` ตรวจด้วย `validateOrderInput`, ส่ง `POST /api/week8/orders` เฉพาะ `productId` และ `quantity`, ตรวจผลด้วย `isOrderSuccessResponse` แล้วแสดงสรุป) และ [web/src/routes/api/week8/orders/+server.ts](file:///wsl.localhost/Ubuntu/home/pannawat/course-work/Scaffold-Microservice-and-Web-Development/web/src/routes/api/week8/orders/+server.ts) (`POST` ตรวจซ้ำ, ดึงราคาจาก [mockCatalog.ts](file:///wsl.localhost/Ubuntu/home/pannawat/course-work/Scaffold-Microservice-and-Web-Development/web/src/lib/week8/mockCatalog.ts) และคืน `201`)
  - Test: `submits valid order with productId and quantity only and renders 201 summary` และ `shows pending state, disables submit button, and avoids duplicate requests while waiting` ใน [week8-order-flow.spec.ts](file:///wsl.localhost/Ubuntu/home/pannawat/course-work/Scaffold-Microservice-and-Web-Development/web/e2e/week8-order-flow.spec.ts)
- กรณีผิดพลาด พร้อมชี้ code/test:
  - Code: `validateOrderInput` และ `isValidQuantity` ใน `mockCatalog.ts` ปฏิเสธค่าที่ไม่ใช่จำนวนเต็ม `1–99` หรือสินค้าไม่รู้จัก; `+page.svelte` แยกแสดง `validation`, `http-error` (`422`/`500`), `network-error` ใน `role="alert"` พร้อมคงค่าฟอร์มไว้; `+server.ts` คืน `422` เมื่อ JSON หรือข้อมูลไม่ถูกต้อง
  - Test: `rejects quantity zero before sending`, `rejects empty, over-max, and decimal quantities without sending`, `direct POST to mock endpoint returns 422 for invalid inputs and ignores client price`, `shows server error on HTTP 500 and preserves entered form values`, `shows network error on aborted request, preserves inputs, and allows retry` ใน `week8-order-flow.spec.ts`
- Feedback และสิ่งที่ต้องตรวจซ้ำ:
  - ผ่านครบทุกด่าน (`eslint`, `svelte-check`, `vite build` และ Playwright `29 passed`); คง `novalidate` บน `<form>` เพื่อให้ validation ใน browser แสดงข้อความใน `role="alert"` ได้สม่ำเสมอ และคงการตรวจซ้ำใน `+server.ts`

## ข้อจำกัด
- เป็น **Web-owned mock** สำหรับแบบฝึกหัดของ Web เท่านั้น ไม่ใช่ API contract ที่ยืนยันร่วมกับ Microservice
- ไม่มีการเรียก Microservice จริง ไม่มีการตรวจสิทธิ์/session/owner และไม่มีการบันทึกคำสั่งซื้อถาวร (ข้อมูลบนหน้าเว็บหายเมื่อ reload และ `orderId` เป็นค่าจำลอง `'week8-order-1'`)
- กรณี HTTP 500 และ Network error ใน E2E ทดสอบด้วยการจำลองผ่าน Playwright `route.fulfill` และ `route.abort`
