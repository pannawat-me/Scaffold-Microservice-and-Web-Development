# Week 8 — Checkpoint record
- ผู้เรียน: ปัณ 20
- Branch: IP-Act08 (commit `e0e2707`)
- สภาพแวดล้อม: Bun 1.4.5 (`a7733435c`), WSL2 Ubuntu (`Linux 6.18.58.1-microsoft-standard-WSL2 x86_64`), SQLite (`:memory:` สำหรับ tests และไฟล์ใหม่ `./data/week8-orders-fresh.sqlite` สำหรับตรวจ migration)
- คำสั่ง:
  - `bun test test/orders.test.ts` (ใน `microservices/`)
  - `bun run check` (`eslint .`, `tsc --noEmit`, `bun test` ใน `microservices/`)
  - `DATABASE_PATH=./data/week8-orders-fresh.sqlite bun run db:migrate` (ใน `microservices/`)
- ผลจริง:
  - `bun test test/orders.test.ts` → `12 pass, 0 fail, 62 expect() calls [129.00ms]`
  - `bun run check`: `eslint .` ผ่าน, `tsc --noEmit` ผ่าน, `bun test` → `35 pass, 0 fail, 99 expect() calls` จาก 6 ไฟล์ `[492.00ms]`
  - `DATABASE_PATH=./data/week8-orders-fresh.sqlite bun run db:migrate` → `Database migrations applied.` (ไฟล์ขนาด `53,248` bytes)
- จำนวน tests: 12 (`test/orders.test.ts`) | ผ่าน: 12 | ไม่ผ่าน: 0 *(ทั้งแพ็กเกจ `microservices/`: 35 tests | ผ่าน: 35 | ไม่ผ่าน: 0)*

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| ผู้ใช้อื่นยกเลิก/อ่านคำสั่งซื้อ | `buyer-02` ขออ่านหรือยกเลิก order ของ `buyer-01` ที่สถานะ `pending` | ปฏิเสธ (`FORBIDDEN`) และสถานะไม่เปลี่ยน | โยน `OrderError("FORBIDDEN")` และสถานะยังเป็น `pending` (Case 11) | ผ่าน |
| สั่งซื้อสำเร็จและเก็บ snapshot | `buyer-01` สั่ง `pen-01` จำนวน `2` (ราคา DB `12,900`) | สร้าง order `pending` และ item `unitPriceCents=12,900`, `totalCents=25,800` | สร้างและบันทึกลง `orders` และ `order_items` ครบตามคาด (Case 1) | ผ่าน |
| จำนวนขอบเขตล่างและบน | `pen-01` จำนวน `1` และ `5` | ผ่านทั้งสองกรณี (`totalCents` = `12,900` และ `64,500`) | บันทึกสำเร็จทั้ง `1` และ `5` (Case 2, Case 3) | ผ่าน |
| จำนวนไม่ถูกต้อง | `pen-01` จำนวน `0`, `6`, `-1`, `1.5`, `NaN` | ปฏิเสธ (`INVALID_QUANTITY`) และไม่บันทึกข้อมูล | โยน `OrderError("INVALID_QUANTITY")`, `orders=0`, `order_items=0` (Case 4) | ผ่าน |
| ไม่พบสินค้าในฐานข้อมูล | `unknown-99` จำนวน `2` | ปฏิเสธ (`PRODUCT_NOT_FOUND`) และไม่เหลือ order ค้าง | โยน `OrderError("PRODUCT_NOT_FOUND")`, `orders=0`, `order_items=0` (Case 5) | ผ่าน |
| ส่งข้อมูลปลอมจาก client | ส่ง `ownerId`, ราคา, ชื่อสินค้า และ `status` ปลอมแนบมากับ input | เมินค่าปลอม ใช้ `actorId` และราคา/ชื่อจาก DB | ใช้ `ownerId="buyer-01"`, `status="pending"`, `unitPriceCents=12,900` (Case 6) | ผ่าน |
| ราคา/ชื่อสินค้าเปลี่ยนหลังสั่งซื้อ | แก้ `products` เป็น `14,900` และเปลี่ยนชื่อหลังสั่งซื้อ | คำสั่งซื้อเดิมยังเก็บ snapshot เดิม (`12,900`) | `getOrder` คืนชื่อเดิม `unitPriceCents=12,900`, `totalCents=25,800` (Case 7) | ผ่าน |
| บันทึกรายการสินค้าล้มเหลว (rollback) | SQLite trigger ทำให้ `INSERT ON order_items` ล้มเหลว | rollback ทั้ง transaction ไม่เหลือ order ค้าง | throw error และ `orders=0`, `order_items=0` (Case 8) | ผ่าน |
| เจ้าของยกเลิกคำสั่งซื้อ `pending` | `buyer-01` ยกเลิก order ของตนที่สถานะ `pending` | เปลี่ยนสถานะเป็น `cancelled` | เปลี่ยนเป็น `cancelled` และอ่านกลับจาก DB ได้ `cancelled` (Case 9) | ผ่าน |
| เจ้าของยกเลิก `confirmed` หรือ `cancelled` | `buyer-01` ยกเลิก order ที่เป็น `confirmed` หรือ `cancelled` | ปฏิเสธ (`INVALID_STATE_TRANSITION`) และสถานะไม่เปลี่ยน | โยน `OrderError("INVALID_STATE_TRANSITION")` และสถานะเดิมไม่เปลี่ยน (Case 10) | ผ่าน |
| ไม่พบ order หรือ `actorId`/`productId` ว่าง | `orderId="missing-order"`, `actorId="   "`, `productId="   "` | ปฏิเสธ (`ORDER_NOT_FOUND` / `INVALID_INPUT`) | โยน `OrderError` ตรงตามรหัสที่กำหนด | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง