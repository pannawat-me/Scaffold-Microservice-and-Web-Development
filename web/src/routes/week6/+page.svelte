<script lang="ts">
    import ResourceList from "../../lib/week6/ResourceList.svelte";
    import { isResourceList } from "../../lib/resource";
    import type { Resource } from "../../lib/resource";

    type LoadState = "idle" | "loading" | "ready" | "empty" | "error";
    type ErrorKind = "http" | "network" | "invalid-data" | null;
    let loadState = $state<LoadState>("idle");
    let resources = $state<Resource[]>([]);
    let errorKind = $state<ErrorKind>(null);
    let errorMessage = $state("");

    async function loadResources() {
        loadState = "loading";
        errorKind = null;
        errorMessage = "";
        let response: globalThis.Response;
        try {
            response = await globalThis.fetch("/week6/resources.json");
        } catch {
            errorKind = "network";
            errorMessage = "เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง";
            loadState = "error";
            return;
        }
        if (!response.ok) {
            errorKind = "http";
            errorMessage = "HTTP " + response.status + ": โหลดรายการไม่สำเร็จ";
            loadState = "error";
            return;
        }
        let payload: unknown;
        try {
            payload = await response.json();
        } catch {
            errorKind = "invalid-data";
            errorMessage = "อ่าน JSON ไม่ได้";
            loadState = "error";
            return;
        }
        if (!isResourceList(payload)) {
            errorKind = "invalid-data";
            errorMessage = "ข้อมูลไม่ตรงรูปแบบ";
            loadState = "error";
            return;
        }
        resources = payload;
        loadState = resources.length === 0 ? "empty" : "ready";
    }
</script>

<main>
    <h1>รายการสินค้า</h1>
    <button onclick={loadResources} disabled={loadState === "loading"}>
        โหลดรายการ
    </button>
    {#if loadState === "idle"}
        <p>กดปุ่มเพื่อโหลดรายการ</p>
    {:else if loadState === "loading"}
        <p role="status">กำลังโหลด...</p>
    {:else if loadState === "error"}
        <p role="alert" data-error-kind={errorKind}>{errorMessage}</p>
        <button onclick={loadResources}>ลองอีกครั้ง</button>
    {:else}
        <ResourceList items={resources} emptyText="ไม่พบรายการ" />
    {/if}
</main>
