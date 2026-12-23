export type MockProduct = {
    id: string;
    name: string;
    unitPriceSatang: number;
};

export type OrderItemSummary = {
    productId: string;
    productName: string;
    unitPriceSatang: number;
    quantity: number;
    lineTotalSatang: number;
};

export type OrderSuccessResponse = {
    orderId: string;
    orderStatus: 'placed';
    paymentStatus: 'unpaid';
    item: OrderItemSummary;
    totalSatang: number;
};

export type OrderValidationResult =
    | { ok: true; product: MockProduct; quantity: number }
    | { ok: false; message: string };

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const MOCK_PRODUCTS: readonly MockProduct[] = [
    { id: 'notebook', name: 'สมุด', unitPriceSatang: 12900 },
    { id: 'pen-set', name: 'ชุดปากกา', unitPriceSatang: 4500 },
    { id: 'usb-adapter', name: 'USB-C Adapter', unitPriceSatang: 35000 }
];

const PRODUCT_BY_ID = new Map<string, MockProduct>(
    MOCK_PRODUCTS.map((product) => [product.id, product])
);

/** Look up a mock product by its ID. */
export function findMockProduct(productId: string): MockProduct | undefined {
    return PRODUCT_BY_ID.get(productId);
}

/** Check whether a value is an integer between MIN_QUANTITY and MAX_QUANTITY. */
export function isValidQuantity(value: unknown): value is number {
    return (
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= MIN_QUANTITY &&
        value <= MAX_QUANTITY
    );
}

/** Validate raw productId and quantity inputs against the mock catalog rules. */
export function validateOrderInput(
    productId: unknown,
    quantity: unknown
): OrderValidationResult {
    if (typeof productId !== 'string' || productId.trim() === '') {
        return { ok: false, message: 'กรุณาเลือกสินค้า' };
    }

    const product = findMockProduct(productId);
    if (!product) {
        return { ok: false, message: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวน' };
    }

    if (!isValidQuantity(quantity)) {
        return {
            ok: false,
            message: 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99'
        };
    }

    return { ok: true, product, quantity };
}

/** Format an amount in satang into Thai Baht text. */
export function formatSatangAsBaht(satang: number): string {
    return (satang / 100).toLocaleString('th-TH');
}

/** Runtime type guard for the mock order creation response payload. */
export function isOrderSuccessResponse(
    value: unknown
): value is OrderSuccessResponse {
    if (typeof value !== 'object' || value === null) return false;
    const row = value as Record<string, unknown>;
    if (
        typeof row.orderId !== 'string' ||
        row.orderStatus !== 'placed' ||
        row.paymentStatus !== 'unpaid' ||
        typeof row.totalSatang !== 'number'
    ) {
        return false;
    }

    const item = row.item;
    if (typeof item !== 'object' || item === null) return false;
    const itemRow = item as Record<string, unknown>;
    return (
        typeof itemRow.productId === 'string' &&
        typeof itemRow.productName === 'string' &&
        typeof itemRow.unitPriceSatang === 'number' &&
        typeof itemRow.quantity === 'number' &&
        typeof itemRow.lineTotalSatang === 'number'
    );
}
