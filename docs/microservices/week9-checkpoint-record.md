# Week 9 checkpoint
- Branch: IP-Act09
- OS / runtime version: Bun 1.4.5 , WSL2 Ubuntu , SQLite
- Working directory และคำสั่งที่ใช้: รันใน `microservices/`
  - `bunx drizzle-kit generate --config=services/catalog/drizzle.config.ts`
  - `bunx drizzle-kit generate --config=services/orders/drizzle.config.ts`
  - `bun services/catalog/src/db/migrate.ts` และ `bun services/orders/src/db/migrate.ts`
  - `bun test services/catalog/test/catalog.test.ts services/orders/test/orders.test.ts`
  - `bun run check` (`eslint .`, `tsc --noEmit`, `bun test`)
  - `bunx tsc --ignoreConfig --noEmit ...` (ตรวจ type ไฟล์ภายใต้ `services/catalog/` และ `services/orders/`)
  - `bun services/catalog/src/index.ts` (port `3101`) และ `bun services/orders/src/index.ts` (port `3102`)
- ผู้ตรวจ / วันที่: -

## ผลตรวจร่วม
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| --- | --- | --- | --- |
| Catalog health | HTTP 200 และชื่อ Catalog | รันใน WSL แล้ว `GET http://localhost:3101/health` ตอบ `200` `{"status":"ok","service":"catalog","database":"catalog.sqlite","checks":{"database":"ok"}}` | ผ่าน |
| Order health | HTTP 200 และชื่อ Order | รันใน WSL แล้ว `GET http://localhost:3102/health` ตอบ `200` `{"status":"ok","service":"orders","database":"orders.sqlite","checks":{"database":"ok"}}` | ผ่าน |
| migration / check | ตรวจ output จริง | `drizzle-kit generate` สร้าง `0000_opposite_tattoo.sql` (Catalog) และ `0000_special_doctor_spectrum.sql` (Orders); `src/db/migrate.ts` apply สำเร็จทั้งคู่; `bun run check` ผ่าน `eslint .`, `tsc --noEmit`, `bun test` (`45 pass, 0 fail` จาก 8 ไฟล์); `tsc --ignoreConfig --noEmit` สำหรับ `services/**` ผ่าน (`TSC_SERVICES_OK`) | ผ่าน (ใช้ `src/db/migrate.ts` แทน `drizzle-kit migrate`) |
| ขอบเขต DB / imports | ไม่เข้าถึงข้าม Service โดยตรง | Catalog มีเฉพาะ `products` และ `catalog.sqlite`; Order มีเฉพาะ `orders`, `order_items` และ `orders.sqlite` (`productId` เป็น `text` อ้างอิงธรรมดา ไม่มี FK ข้าม DB); unit tests ยืนยันไม่ import ข้าม Service | ผ่าน |
| Git status / diff | เฉพาะไฟล์ใน scope; ไม่ stage SQLite ทดสอบ | ไฟล์โค้ดและ migration ของ Action 2 อยู่เฉพาะใน `microservices/services/catalog/**` และ `microservices/services/orders/**` และไฟล์ `*.sqlite` ไม่ถูก stage (มีเอกสาร `docs/progress-log.md` และ `docs/microservices/week9-boundary-map.md` จาก Action 1 และบันทึกความคืบหน้า) | ผ่าน |

- ข้อผิดพลาดหรือสิ่งที่ยังไม่ได้ตรวจ:
  - `bunx drizzle-kit migrate --config=services/catalog/drizzle.config.ts` (และ `bunx --bun`) ไม่ผ่านเนื่องจากขึ้น error `Please install either 'better-sqlite3' or '@libsql/client'` จึงใช้ `drizzle-orm/bun-sqlite/migrator` ใน `src/db/migrate.ts` ของแต่ละ Service แทนโดยไม่แก้ `package.json`/`bun.lock`
  - กรณี `/health` ตอบ `503` ทดสอบผ่าน `app.handle(...)` กับ SQLite `:memory:` ที่ปิดแล้ว ยังไม่ได้ทดสอบกรณี DB ล่มผ่านการยิง HTTP จริงไปยังโปรเซสที่เปิด port `3101`/`3102`
  - Health check ที่ผ่านยังไม่ยืนยัน business endpoints, auth หรือการสื่อสาร HTTP ข้าม Service (เป็นแผน Week 10) และยังไม่ได้รันชุดทดสอบของ `web/`
- แนวทางแก้และผลตรวจซ้ำ:
  - ตอนตรวจในเบราว์เซอร์รอบแรกได้ HTTP `503` ทั้ง `3101` และ `3102` เพราะรันด้วย `C:\Users\ADMIN\.bun\bin\bun.exe` บน Windows ข้ามมาเปิด SQLite บน `\\wsl.localhost\Ubuntu\...` จึงเกิด `SQLiteError: database is locked (SQLITE_BUSY)`
  - แก้โดยหยุดโปรเซสฝั่ง Windows แล้วรัน `bun services/catalog/src/index.ts` และ `bun services/orders/src/index.ts` จากเทอร์มินัล WSL Ubuntu โดยตรง — ผลตรวจใน WSL ตอบ HTTP `200` และ `"status":"ok"` ทั้งคู่

## คำตอบรายบุคคล
- ชื่อผู้เรียน: ปัณ 20
- คำถาม: ทำไมตอนรันด้วย bun.exe บน Windows ถึงได้ 503 (SQLITE_BUSY) แต่พอรันใน WSL Ubuntu ถึงได้ 200?
- คำตอบด้วยตนเอง : รันข้าม Windows ไป WSL แล้วล็อกไฟล์ไม่ได้ จึงได้ 503 แต่รันใน WSL ตรง ๆ ได้ 200 เพราะ มันล็อกไฟล์ได้
- Feedback / สิ่งที่ต้องตรวจซ้ำ: หลังเปลี่ยนมารันจาก WSL Ubuntu แล้ว ควรเปิด `http://localhost:3101/health` และ `http://localhost:3102/health` ในเบราว์เซอร์เพื่อเก็บภาพผลลัพธ์ `200` และกด `Ctrl+C` หยุดโปรเซสเมื่อตรวจเสร็จ