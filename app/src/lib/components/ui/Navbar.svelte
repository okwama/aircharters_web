<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { Menu, X, Bell, User, Wallet, ChevronDown } from 'lucide-svelte';
  import { authStore } from '$lib/stores/authStore.svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { authService } from '$lib/services/auth/authService';
  import { accountService } from '$lib/services/account/accountService';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  let unreadCount = $state(0);
  let isMobileMenuOpen = $state(false);
  let isProfileMenuOpen = $state(false);
  let walletBalance = $state<number | null>(null);
  let walletCurrency = $state<string>('USD');

  let openDropdown = $state<'ways_to_fly' | 'resources' | 'company' | null>(null);

  const navGroups = [
    {
      label: 'Ways to fly',
      key: 'ways_to_fly' as const,
      items: [
        { label: 'Charters', href: '/charter' },
        { label: 'Empty legs', href: '/fleet' },
        { label: 'Experiences', href: '/experiences' },
        { label: 'Medical Evacuation', href: '/medical' }
      ]
    },
    {
      label: 'Resources',
      key: 'resources' as const,
      items: [
        { label: 'Destinations', href: '/destinations' },
        { label: 'Cargo', href: '/cargo' },
        { label: 'Flight Status', href: '/status' },
        { label: 'Check-in', href: '/check-in' }
      ]
    },
    {
      label: 'Company',
      key: 'company' as const,
      items: [
        { label: 'About', href: '/our-story' },
        { label: 'Contact', href: '/contact' },
        { label: 'FAQs', href: '/help' },
        { label: 'Blog', href: '/our-story' }
      ]
    }
  ];

  function isActive(href: string) {
    const path = page.url.pathname;
    if (href === '/') return path === '/';
    return path.startsWith(href);
  }

  async function loadUnreadCount() {
    try {
      if (!authStore.isAuthenticated) {
        unreadCount = 0;
        return;
      }
      const token = authService.getToken();
      unreadCount = await accountService.fetchUnreadCount(token);
    } catch {
      unreadCount = 0;
    }
  }

  async function loadWalletBalance() {
    try {
      if (!authStore.isAuthenticated) return;
      const token = authService.getToken();
      const response = await fetch(`${BASE_URL}/wallet/balance`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success && result.data) {
        walletBalance = result.data.balance;
        walletCurrency = result.data.currency;
      }
    } catch (e) {
      console.error('Failed to load wallet balance:', e);
    }
  }

  function logout() {
    authStore.logout();
    isProfileMenuOpen = false;
    goto('/login');
  }
  
  function closeMobileMenu() {
    isMobileMenuOpen = false;
  }

  onMount(async () => {
    await authStore.init();
    await loadUnreadCount();
    await loadWalletBalance();
  });
</script>

<nav class="sticky top-0 z-[100] w-full bg-white/95 border-b border-gray-100 backdrop-blur-md px-6 py-4">
  <div class="mx-auto flex max-w-[1360px] items-center justify-between">
    <!-- Logo -->
    <a href="/" class="flex items-center gap-2 text-black font-extrabold text-[22px] tracking-[-0.04em]" onclick={closeMobileMenu}>
      AirCharters
    </a>

    <!-- Navigation Links -->
    <div class="hidden items-center gap-2 md:flex">
      {#each navGroups as group}
        <div 
          class="relative py-2"
          onmouseenter={() => openDropdown = group.key}
          onmouseleave={() => openDropdown = null}
        >
          <button
            type="button"
            class={`flex items-center gap-1.5 text-[15px] font-medium tracking-tight transition-all duration-150 ${
              openDropdown === group.key 
                ? 'bg-black text-white px-3 py-1.5 rounded-full' 
                : 'text-gray-500 hover:text-black px-3 py-1.5'
            }`}
          >
            {group.label}
            <ChevronDown size={14} class={`transition-transform duration-200 ${openDropdown === group.key ? 'rotate-180' : ''}`} />
          </button>

          {#if openDropdown === group.key}
            <div class="absolute left-0 mt-1 w-48 rounded-xl bg-white p-2 shadow-xl border border-gray-100 z-50">
              <div class="flex flex-col gap-0.5">
                {#each group.items as item}
                  <a
                    href={item.href}
                    class="block px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-black hover:bg-gray-50 rounded-lg transition-colors"
                    onclick={() => openDropdown = null}
                  >
                    {item.label}
                  </a>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Actions -->
    <div class="flex items-center gap-4">
      {#if authStore.loading}
        <div class="h-10 w-28 rounded-md bg-gray-100 animate-pulse"></div>
      {:else}
        <!-- Book Now Button (Solid Black style from mockup) -->
        <a
          href="/booking"
          class="hidden md:inline-flex h-[42px] items-center justify-center rounded-md bg-black px-6 text-[14px] font-bold text-white transition-all hover:bg-gray-800"
        >
          Book Now
        </a>

        <!-- Notification Bell -->
        <button
          type="button"
          class="relative p-2 text-gray-700 hover:text-black transition-colors rounded-full hover:bg-gray-50"
          aria-label="Notifications"
        >
          <Bell size={20} />
          {#if unreadCount > 0}
            <span class="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-black text-[9px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          {/if}
        </button>

        {#if authStore.isAuthenticated}
          <!-- User Profile Avatar -->
          <div class="relative">
            <button
              type="button"
              onclick={() => isProfileMenuOpen = !isProfileMenuOpen}
              class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 font-bold border border-blue-100 shadow-sm focus:outline-none"
            >
              {#if authStore.user?.first_name}
                {authStore.user.first_name[0].toUpperCase()}
              {:else}
                <User size={18} />
              {/if}
            </button>

            <!-- Profile Dropdown (Showing Wallet Balance matching API) -->
            {#if isProfileMenuOpen}
              <div class="absolute right-0 mt-2 w-56 rounded-xl bg-white p-3 shadow-xl border border-gray-100 z-50">
                <div class="px-2 py-1.5 border-b border-gray-50 mb-2">
                  <p class="text-[12px] text-gray-400 font-medium">Signed in as</p>
                  <p class="text-[14px] font-bold text-gray-800 truncate">{authStore.user?.email}</p>
                </div>

                <!-- Wallet Balance Display -->
                <div class="px-2 py-2 bg-gray-50 rounded-lg mb-2 flex items-center justify-between">
                  <div class="flex items-center gap-2 text-gray-600">
                    <Wallet size={16} />
                    <span class="text-[12px] font-medium">Wallet Balance</span>
                  </div>
                  <span class="text-[13px] font-bold text-black">
                    {walletBalance !== null ? `${walletCurrency} ${walletBalance.toFixed(2)}` : 'Loading...'}
                  </span>
                </div>

                <a
                  href="/account"
                  class="flex items-center gap-2 w-full px-2 py-2 text-[13px] font-medium text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  onclick={() => isProfileMenuOpen = false}
                >
                  My Bookings
                </a>
                <button
                  type="button"
                  onclick={logout}
                  class="flex items-center gap-2 w-full text-left px-2 py-2 text-[13px] font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Log Out
                </button>
              </div>
            {/if}
          </div>
        {:else}
          <!-- Log in -->
          <a
            href="/login"
            class="hidden text-[14px] font-semibold text-gray-700 hover:text-black transition-colors sm:inline-block"
          >
            Log in
          </a>
          <a
            href="/signup"
            class="inline-flex h-[42px] items-center justify-center rounded-md bg-black px-5 text-[14px] font-bold text-white transition-all hover:bg-gray-800"
          >
            Sign up
          </a>
        {/if}
      {/if}

      <!-- Mobile Menu Button -->
      <button
        type="button"
        class="inline-flex items-center justify-center p-2 text-black md:hidden hover:bg-gray-50 rounded-lg"
        onclick={() => isMobileMenuOpen = !isMobileMenuOpen}
        aria-label="Toggle mobile menu"
      >
        {#if isMobileMenuOpen}
          <X size={24} />
        {:else}
          <Menu size={24} />
        {/if}
      </button>
    </div>
  </div>

  <!-- Mobile Menu Dropdown -->
  {#if isMobileMenuOpen}
    <div class="absolute inset-x-0 top-[76px] mx-4 rounded-xl bg-white p-5 shadow-lg md:hidden border border-gray-100 z-[90]">
      <div class="flex flex-col gap-4">
        {#each navGroups as group}
          <div class="flex flex-col gap-1.5">
            <span class="text-[12px] font-bold uppercase tracking-wider text-gray-400 px-1">{group.label}</span>
            <div class="flex flex-col gap-1 pl-2 border-l border-gray-100">
              {#each group.items as item}
                <a
                  href={item.href}
                  class={`text-[15px] font-semibold py-1.5 transition-colors ${isActive(item.href) ? 'text-black' : 'text-gray-500 hover:text-black'}`}
                  onclick={closeMobileMenu}
                >
                  {item.label}
                </a>
              {/each}
            </div>
          </div>
        {/each}
        
        <div class="h-[1px] w-full bg-gray-100 my-2"></div>
        
        {#if !authStore.isAuthenticated}
          <a
            href="/login"
            class="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gray-50 px-4 text-[14px] font-bold text-black"
            onclick={closeMobileMenu}
          >
            Log in
          </a>
          <a
            href="/signup"
            class="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-black px-4 text-[14px] font-bold text-white"
            onclick={closeMobileMenu}
          >
            Sign up
          </a>
        {:else}
          <div class="flex items-center justify-between py-1">
             <span class="text-[14px] font-bold text-gray-800">
               Hi, {authStore.user?.first_name || 'traveler'}
             </span>
             <button
               type="button"
               onclick={() => { logout(); closeMobileMenu(); }}
               class="text-[14px] font-semibold text-red-600"
             >
               Logout
             </button>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</nav>
