<script lang="ts">
  import { appConfig } from "$lib/config/appConfig";
</script>

<footer class="w-full bg-white border-t border-gray-100 py-12">
  <div class="mx-auto max-w-[1360px] px-6 flex flex-col md:flex-row items-center justify-between gap-6">
    <!-- Left Logo & Copyright -->
    <div class="text-center md:text-left">
      <span class="text-black font-extrabold text-[18px] tracking-[-0.03em] block mb-2">AirCharters</span>
      <p class="text-[13px] text-gray-400">&copy; 2026 AirCharters. All rights reserved.</p>
    </div>

    <!-- Right Links -->
    <div class="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-[13px] font-semibold text-gray-500">
      <a href="/privacy" class="hover:text-black transition-colors">Privacy Policy</a>
      <a href="/terms" class="hover:text-black transition-colors">Terms of Service</a>
      <a href="/fleet-owners" class="hover:text-black transition-colors">Fleet Owners</a>
      <a href="/contact" class="hover:text-black transition-colors">Contact</a>
    </div>
  </div>
</footer>
