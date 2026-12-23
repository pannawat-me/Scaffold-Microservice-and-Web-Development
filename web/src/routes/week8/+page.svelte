<script lang="ts">
    import {
        MOCK_PRODUCTS,
        formatSatangAsBaht,
        isOrderSuccessResponse,
        validateOrderInput,
        type OrderSuccessResponse,
    } from "../../lib/week8/mockCatalog";

    type SubmitState =
        | "idle"
        | "pending"
        | "success"
        | "validation"
        | "http-error"
        | "network-error";

    let productId = $state(MOCK_PRODUCTS[0]?.id ?? "");
    let quantityInput = $state<number | string>(1);
    let submitState = $state<SubmitState>("idle");
    let errorMessage = $state("");
    let order = $state<OrderSuccessResponse | null>(null);

    function parseQuantityInput(
        raw: number | string | null | undefined,
    ): number {
        if (raw === null || raw === undefined) return Number.NaN;
        if (typeof raw === "number") return raw;
        const trimmed = raw.trim();
        if (trimmed === "") return Number.NaN;
        return Number(trimmed);
    }

    function extractServerErrorMessage(payload: unknown): string | null {
        if (typeof payload !== "object" || payload === null) return null;
        const row = payload as Record<string, unknown>;
        const err = row.error;
        if (typeof err !== "object" || err === null) return null;
        const msg = (err as Record<string, unknown>).message;
        return typeof msg === "string" && msg.trim() !== "" ? msg : null;
    }

    async function submitOrder() {
        if (submitState === "pending") return;

        const parsedQuantity = parseQuantityInput(quantityInput);
        const validation = validateOrderInput(productId, parsedQuantity);
        if (!validation.ok) {
            order = null;
            errorMessage = validation.message;
            submitState = "validation";
            return;
        }

        submitState = "pending";
        errorMessage = "";
        order = null;

        let response: globalThis.Response;
        try {
            response = await globalThis.fetch("/api/week8/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: validation.product.id,
                    quantity: validation.quantity,
                }),
            });
        } catch {
            errorMessage =
                "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบเครือข่ายแล้วลองใหม่อีกครั้ง";
            submitState = "network-error";
            return;
        }

        let payload: unknown = null;
        try {
            payload = await response.json();
        } catch {
            // Keep payload as null when the response body is not valid JSON.
        }

        if (!response.ok) {
            const serverMessage = extractServerErrorMessage(payload);
            if (response.status === 422) {
                errorMessage =
                    serverMessage ??
                    "ข้อมูลไม่ถูกต้อง (422) กรุณาตรวจสอบสินค้าและจำนวน";
            } else {
                errorMessage =
                    "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (HTTP " +
                    response.status +
                    ") กรุณาลองใหม่อีกครั้ง";
            }
            submitState = "http-error";
            return;
        }

        if (!isOrderSuccessResponse(payload)) {
            errorMessage = "ข้อมูลตอบกลับไม่ตรงรูปแบบ กรุณาลองใหม่อีกครั้ง";
            submitState = "http-error";
            return;
        }

        order = payload;
        submitState = "success";
    }
</script>

<main>
    <h1>สั่งซื้อสินค้าตัวอย่าง (Week 8)</h1>
    <p>
        แบบฟอร์มนี้ส่งข้อมูลไปยัง Web mock endpoint ในแอปเท่านั้น ไม่ได้เรียก
        Microservice และไม่ได้บันทึกคำสั่งซื้อถาวร
    </p>

    <form
        novalidate
        onsubmit={(event) => {
            event.preventDefault();
            void submitOrder();
        }}
    >
        <div>
            <label for="productId">สินค้า</label>
            <select id="productId" name="productId" bind:value={productId}>
                {#each MOCK_PRODUCTS as product (product.id)}
                    <option value={product.id}>
                        {product.name} ({formatSatangAsBaht(
                            product.unitPriceSatang,
                        )} บาท)
                    </option>
                {/each}
            </select>
        </div>

        <div>
            <label for="quantity">จำนวน</label>
            <input
                id="quantity"
                name="quantity"
                type="number"
                inputmode="numeric"
                min="1"
                max="99"
                step="1"
                bind:value={quantityInput}
            />
        </div>

        <button type="submit" disabled={submitState === "pending"}>
            ส่งคำสั่งซื้อ
        </button>
    </form>

    {#if submitState === "pending"}
        <p role="status">กำลังส่งคำสั่งซื้อ…</p>
    {:else if submitState === "validation" || submitState === "http-error" || submitState === "network-error"}
        <p role="alert" data-error-kind={submitState}>{errorMessage}</p>
    {:else if submitState === "success" && order}
        <section aria-live="polite" aria-label="สรุปคำสั่งซื้อ">
            <h2>สรุปคำสั่งซื้อ</h2>
            <p>เลขคำสั่งซื้อ: {order.orderId}</p>
            <p>สถานะคำสั่งซื้อ: {order.orderStatus}</p>
            <p>สถานะการชำระเงิน: {order.paymentStatus}</p>
            <p>
                สินค้า: {order.item.productName} ({order.item.productId}) จำนวน
                {order.item.quantity} ชิ้น
            </p>
            <p>
                ราคาต่อหน่วย: {order.item.unitPriceSatang.toLocaleString(
                    "th-TH",
                )}
                สตางค์ ({formatSatangAsBaht(order.item.unitPriceSatang)} บาท)
            </p>
            <p>
                ยอดรวม: {order.totalSatang.toLocaleString("th-TH")} สตางค์ ({formatSatangAsBaht(
                    order.totalSatang,
                )} บาท)
            </p>
        </section>
    {/if}
</main>
