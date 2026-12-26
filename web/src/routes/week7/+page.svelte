<script lang="ts">
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let demoSignedIn = $state(false);
</script>

<svelte:head>
  <title>ทรัพยากรตัวอย่าง | Week 7</title>
</svelte:head>

<main class="mx-auto max-w-3xl space-y-6 px-4 py-8">
  <h1 class="text-2xl font-bold">ทรัพยากรตัวอย่าง</h1>

  <section aria-labelledby="demo-login" class="space-y-3">
    <h2 id="demo-login" class="text-lg font-semibold">ทดลองเปลี่ยนสถานะเข้าสู่ระบบ</h2>
    <p role="status">
      {demoSignedIn ? 'สถานะ UI: เข้าสู่ระบบตัวอย่างแล้ว' : 'สถานะ UI: ยังไม่ได้เข้าสู่ระบบตัวอย่าง'}
    </p>
    <button
      type="button"
      class="rounded-md bg-slate-800 px-4 py-2 text-white hover:bg-slate-700"
      onclick={() => (demoSignedIn = !demoSignedIn)}
    >
      {demoSignedIn ? 'ออกจากระบบตัวอย่าง' : 'เข้าสู่ระบบตัวอย่าง'}
    </button>
  </section>

  <section aria-labelledby="resources" class="space-y-3">
    <h2 id="resources" class="text-lg font-semibold">รายการทรัพยากร</h2>
    {#if data.state === 'ready'}
      <ul class="list-disc space-y-2 pl-6">
        {#each data.resources as resource (resource)}
          <li>
            <strong>{resource.name}</strong>
            <span class="block text-sm text-slate-600">
              รหัส {resource.code} ({resource.isActive ? 'พร้อมใช้งาน' : 'ปิดใช้งาน'})
            </span>
          </li>
        {/each}
      </ul>
    {:else if data.state === 'empty'}
      <p>ไม่พบรายการทรัพยากร</p>
    {:else}
      <p role="alert">{data.message}</p>
    {/if}
  </section>
</main>
