<script lang="ts">
  import { navigating } from '$app/stores';
  import { appConfig } from '$lib/config/appConfig';
  import { fade } from 'svelte/transition';

  let isNavigating = $derived(!!$navigating);

  let progress = $state(0);

  $effect(() => {
    if (isNavigating) {
      progress = 0;
      const interval = setInterval(() => {
        progress += (100 - progress) * 0.15;
      }, 100);
      return () => clearInterval(interval);
    } else {
      progress = 100;
    }
  });
</script>

<!-- Thin top progress bar always present during navigation -->
{#if isNavigating}
  <div
    class="fixed top-0 left-0 h-[2px] bg-black z-[200] transition-all duration-200 ease-out"
    style="width: {progress}%"
  ></div>

  <!-- Full-screen splash overlay -->
  <div
    class="fixed inset-0 z-[199] flex flex-col items-center justify-center bg-white"
    transition:fade={{ duration: 150 }}
  >
    <!-- Logo wordmark — matches the "Airble" style from the screenshot -->
    <div class="flex flex-col items-center select-none">
      <div class="flex items-baseline gap-0 leading-none" style="font-family: 'Georgia', 'Times New Roman', serif;">
        <!-- Plane icon replaces the first letter -->
        <svg
          viewBox="0 0 28 28"
          class="w-8 h-8 mb-0.5 -mr-0.5 text-black"
          fill="currentColor"
          style="transform: rotate(-30deg);"
        >
          <path d="M21 15.586L13.914 8.5 10 8.5l3.086 7.086L21 15.586zm-5.5 1l-3.086-7.086L8 9.5l5.086 7.086L15.5 16.586zM3 16.5l2.5 1 7.5-3.5-7.5-1L3 16.5z"/>
          <path d="M22.5 14.5a8 8 0 11-16 0 8 8 0 0116 0z" fill="none"/>
          <path d="M2 16.5L10.5 13l11 2.586-1 .914-10-2.5-7 3-.5-0.5z"/>
        </svg>
        <span class="text-[2.6rem] font-light tracking-tight text-black" style="font-family: 'Georgia', serif; letter-spacing: -0.01em;">
          AirCharters
        </span>
      </div>
      <p class="text-[11px] font-medium tracking-[0.12em] text-gray-400 mt-1 uppercase">
        Gets You Where You Want To Go
      </p>
    </div>

    <!-- Spinner -->
    <div class="mt-10">
      <svg class="animate-spin w-6 h-6 text-black" viewBox="0 0 24 24" fill="none">
        <circle class="opacity-10" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5"/>
        <path class="opacity-80" fill="currentColor" d="M12 2a10 10 0 0 1 10 10h-2.5A7.5 7.5 0 0 0 12 4.5V2z"/>
      </svg>
    </div>
  </div>
{/if}
