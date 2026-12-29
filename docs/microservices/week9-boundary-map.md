# Week 9: Service boundary map

## Catalog Service
- หน้าที่และตาราง/fields: ดูแลข้อมูลสินค้าและราคาปัจจุบัน — ตาราง `products` (`id`, `sku`, `name`, `priceCents`, `createdAt`)
- Entry point: `microservices/services/catalog/src/index.ts`
- Config: `microservices/services/catalog/src/config.ts`
- Schema: `microservices/services/catalog/src/db/schema.ts`
- Migration folder: `microservices/services/catalog/drizzle/`
- SQLite path: `microservices/services/catalog/data/catalog.sqlite`
- Port และ health URL: `3101`, `http://localhost:3101/health`

## Order Service
- หน้าที่และตาราง/fields: ดูแลคำสั่งซื้อ สถานะ และราคา/ชื่อสินค้า ณ เวลาสั่งซื้อ — ตาราง `orders` (`id`, `ownerId`, `status`, `createdAt`), ตาราง `order_items` (`id`, `orderId`, `productId`, `productNameSnapshot`, `unitPriceCents`, `quantity`)
- Entry point: `microservices/services/orders/src/index.ts`
- Config: `microservices/services/orders/src/config.ts`
- Schema: `microservices/services/orders/src/db/schema.ts`
- Migration folder: `microservices/services/orders/drizzle/`
- SQLite path: `microservices/services/orders/data/orders.sqlite`
- Port และ health URL: `3102`, `http://localhost:3102/health`

## Dependency ที่อนุญาตและที่ห้าม
- อนุญาต/แผน Week 10: Web เรียก API ของแต่ละ Service ตาม contract ได้; การเรียกผ่าน HTTP ระหว่าง Order Service กับ Catalog Service เป็นแผนสำหรับ Week 10
- ห้าม: import `schema`/`client` ข้าม Service หรือเปิดไฟล์ฐานข้อมูล SQLite ของอีก Service โดยตรง

## Trade-off
- แยก Catalog และ Order ให้เริ่มทำงานเป็นคนละ process และใช้ฐานข้อมูลแยกกันได้ชัดเจน ลดการผูกติดของโค้ด
- ต้นทุน: ต้องดูแล process, port, config, ไฟล์ฐานข้อมูล และการเชื่อมต่อระหว่าง Service เพิ่มขึ้น และข้อมูลบางส่วนต้องเก็บเป็น snapshot (เช่น ชื่อและราคาสินค้าใน `order_items`) แทนการ join ข้ามฐานข้อมูลโดยตรง

## Acceptance cases (สำหรับตรวจใน Action ถัดไป)
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| --- | --- | --- | --- |
| ฐานข้อมูล | Catalog (`catalog.sqlite`) และ Order (`orders.sqlite`) ใช้ไฟล์ฐานข้อมูลคนละไฟล์ | | |
| Port | Catalog ใช้ port `3101` และ Order ใช้ port `3102` แยกกันไม่ชนกัน | | |
| Health check | แต่ละ Service เรียก `/health` แล้วคาดว่าจะตอบสถานะ HTTP `200` | | |
| ขอบเขตข้อมูล | ไม่เปิดฐานข้อมูลข้าม Service และไม่ import `schema`/`client` ข้าม Service โดยตรง | | |
