<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<header class="border-b border-slate-200 bg-white">
  <nav aria-label="เมนูตัวอย่าง Week 7" class="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 px-4 py-4">
    <a class="underline" href="/week7">หน้าทรัพยากร</a>
    <a class="underline" href="/week7/account">หน้าบัญชีตัวอย่าง</a>
  </nav>
</header>

{@render children()}
