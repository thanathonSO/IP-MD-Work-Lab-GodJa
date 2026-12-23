<script lang="ts">
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // สถานะทดลองบนหน้าจอเท่านั้น ไม่ใช่ session จริง
    let loggedIn = $state(false);
</script>

<main class="p-6">
    <h1 class="text-2xl font-bold">รายการทรัพยากร</h1>

    <p class="mt-4" aria-live="polite">
        สถานะ: {loggedIn ? "เข้าสู่ระบบแล้ว" : "ยังไม่ได้เข้าสู่ระบบ"}
    </p>
    <button
        type="button"
        class="mt-2 cursor-pointer rounded bg-blue-700 px-4 py-2 text-white"
        onclick={() => (loggedIn = !loggedIn)}
    >
        {loggedIn ? "ออกจากระบบตัวอย่าง" : "เข้าสู่ระบบตัวอย่าง"}
    </button>

    {#if data.state === "ready"}
        <ul class="mt-6 list-disc pl-6">
            {#each data.resources as resource (resource.id)}
                <li>
                    {resource.name} ({resource.code}) —
                    {resource.isActive ? "พร้อมใช้งาน" : "ปิดใช้งาน"}
                </li>
            {/each}
        </ul>
    {:else if data.state === "empty"}
        <p class="mt-6">ไม่พบ resources ใน mock</p>
    {:else}
        <p class="mt-6 text-red-700" role="alert">
            เกิดข้อผิดพลาด: {data.message}
        </p>
    {/if}
</main>
