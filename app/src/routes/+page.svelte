<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/authStore.svelte";
  import FlightSearchForm from "$lib/features/flights/FlightSearchForm.svelte";
  import CargoSearchForm from "$lib/features/cargo/CargoSearchForm.svelte";
  import Card from "$lib/components/ui/Card.svelte";
  import {
    Sparkles,
    Clock,
    Handshake,
    Plane,
    Package,
    ShieldCheck,
    TimerReset,
    Wifi,
    ArrowRight,
    Globe,
    Zap,
    Ship,
    Compass,
    ChevronDown,
    MapPin,
    Calendar,
    Search,
    Tag,
    Anchor,
    HeartPulse,
    Route
  } from "lucide-svelte";
  import { appConfig } from "$lib/config/appConfig";
  import { BASE_URL } from "$lib/services/booking/bookingService";

  const services = [
    {
      id: 'deals',
      label: 'Deals',
      subtitle: 'Empty leg flights',
      description: 'Fly private at up to 75% off on repositioning aircraft.',
      icon: Tag,
      gradient: 'from-amber-50 to-orange-50',
      accent: '#f59e0b',
      href: '/fleet',
      badge: 'Up to 75% off'
    },
    {
      id: 'direct-charter',
      label: 'Direct Charter',
      subtitle: 'On-demand flights',
      description: 'Book the entire aircraft. Your schedule, your route.',
      icon: Plane,
      gradient: 'from-sky-50 to-blue-50',
      accent: '#0ea5e9',
      href: '/charter',
      badge: 'Book instantly'
    },
    {
      id: 'experiences',
      label: 'Experiences',
      subtitle: 'Curated adventures',
      description: 'Hand-crafted aerial tours, safaris, and luxury getaways.',
      icon: Compass,
      gradient: 'from-violet-50 to-purple-50',
      accent: '#8b5cf6',
      href: '/experiences',
      badge: 'Exclusive packages'
    },
    {
      id: 'cargo',
      label: 'Cargo',
      subtitle: 'Air freight & logistics',
      description: 'Fast, secure shipping of time-critical goods worldwide.',
      icon: Package,
      gradient: 'from-emerald-50 to-teal-50',
      accent: '#10b981',
      href: '/cargo',
      badge: 'Worldwide delivery'
    },
    {
      id: 'medical',
      label: 'Medical',
      subtitle: 'Air ambulance & MedEvac',
      description: 'Rapid air medical transport with full onboard ICU support.',
      icon: HeartPulse,
      gradient: 'from-rose-50 to-red-50',
      accent: '#f43f5e',
      href: '/medical',
      badge: '24/7 Available'
    },
    {
      id: 'yacht',
      label: 'Yacht',
      subtitle: 'Luxury sea charter',
      description: 'Charter superyachts for ultra-premium oceanic escapes.',
      icon: Anchor,
      gradient: 'from-cyan-50 to-blue-50',
      accent: '#06b6d4',
      href: '/search?category=Luxury+Yacht',
      badge: 'Private & exclusive'
    }
  ];

  let selectedCategory = $state("Private Jet");
  let origin = $state("");
  let destination = $state("");
  let date = $state("");
  let isSearching = $state(false);

  // Toggle between Empty Legs Deals and Curated Experiences
  let activeTab = $state("deals");

  // Empty legs data (mock matching reference mockup image)
  const emptyLegs = [
    {
      id: "1",
      departure: "Saint-Louis, GES",
      destination: "Toronto, ON",
      capacity: 12,
      date: "Sep 12, 10:00",
      duration: "8h 50m",
      price: 55036,
      imageUrl: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: "2",
      departure: "Bern, BE",
      destination: "Toronto, ON",
      capacity: 12,
      date: "Jun 23, 13:19",
      duration: "8h 45m",
      price: 54812,
      imageUrl: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: "3",
      departure: "Montpellier, OCC",
      destination: "Toronto, ON",
      capacity: 12,
      date: "Jul 13, 10:00",
      duration: "8h 50m",
      price: 55036,
      imageUrl: "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: "4",
      departure: "London, ENG",
      destination: "Bedford, MA",
      capacity: 12,
      date: "Jun 19, 16:02",
      duration: "7h 3m",
      price: 55036,
      imageUrl: "https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=600&q=80"
    }
  ];

  let apiExperiences = $state<any[]>([]);
  let apiEmptyLegs = $state<any[]>([]);
  let isDealsLoading = $state(true);
  let isExperiencesLoading = $state(true);

  // Suggestions state
  let originSuggestions = $state<any[]>([]);
  let destinationSuggestions = $state<any[]>([]);
  let showOriginSuggestions = $state(false);
  let showDestinationSuggestions = $state(false);

  // Auto-complete location search
  async function searchLocations(query: string, type: 'origin' | 'destination') {
    if (!query || query.trim().length < 2) {
      if (type === 'origin') originSuggestions = [];
      else destinationSuggestions = [];
      return;
    }
    try {
      const response = await fetch(`${BASE_URL.replace('/bookings', '')}/locations/search?q=${encodeURIComponent(query)}`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        if (type === 'origin') {
          originSuggestions = result.data;
        } else {
          destinationSuggestions = result.data;
        }
      }
    } catch (e) {
      console.warn("Failed to fetch location suggestions", e);
    }
  }

  async function loadExperiences() {
    isExperiencesLoading = true;
    try {
      const response = await fetch(`${BASE_URL.replace('/bookings', '')}/experiences`);
      const result = await response.json();
      if (result.success && result.data && result.data.categories) {
        const allDeals = result.data.categories.flatMap((cat: any) => cat.deals || []);
        apiExperiences = allDeals;
      } else if (result.success && Array.isArray(result.data)) {
        apiExperiences = result.data;
      }
    } catch (e) {
      console.warn("Failed to load dynamic experiences from API", e);
    } finally {
      isExperiencesLoading = false;
    }
  }

  async function loadEmptyLegs() {
    isDealsLoading = true;
    try {
      const response = await fetch(`${BASE_URL.replace('/bookings', '')}/charter-deals?dealType=privateCharter`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        apiEmptyLegs = result.data;
      }
    } catch (e) {
      console.warn("Failed to load empty legs from API", e);
    } finally {
      isDealsLoading = false;
    }
  }

  // Pre-fill search inputs when selecting fleet cards
  function selectFleetCategory(category: string) {
    selectedCategory = category;
    const searchWidget = document.getElementById("search-widget");
    if (searchWidget) {
      searchWidget.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function executeSearch() {
    isSearching = true;
    const params = new URLSearchParams({
      category: selectedCategory,
      origin,
      destination,
      date
    });
    await goto(`/search?${params.toString()}`);
    isSearching = false;
  }

  onMount(async () => {
    await authStore.init();
    await loadExperiences();
    await loadEmptyLegs();
  });
</script>

<svelte:head>
  <title>AirCharters | Charter Beyond Borders</title>
  <meta name="description" content="Book premium private charters, luxury yachts, hot air balloons and helicopters." />
</svelte:head>

<main class="bg-[#FAFBFE]">
  <!-- Hero Section -->
  <section class="relative bg-white pt-16 pb-24 overflow-hidden border-b border-gray-100">
    <div class="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
      <!-- Minimalist Jet Sketch Background -->
      <svg viewBox="0 0 800 300" class="w-[85%] h-auto max-w-[1200px]" fill="none" stroke="black" stroke-width="1.5">
        <path d="M50 150 L250 145 L350 50 L380 50 L350 140 L550 135 L680 90 L710 90 L670 130 L750 128 L780 145 L750 150 L50 150 Z" />
        <path d="M350 140 L380 230 L410 230 L395 140" />
      </svg>
    </div>

    <div class="mx-auto max-w-[1360px] px-6 text-center relative z-10">
      <h1 class="text-[clamp(2.8rem,5.5vw,4.8rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-black mb-12">
        Charter Beyond Borders.
      </h1>

      <!-- Unified Horizontal Search Widget -->
      <div id="search-widget" class="mx-auto max-w-[1100px] bg-white rounded-xl shadow-xl border border-gray-100 p-6">
        <div class="grid grid-cols-1 md:grid-cols-[1.2fr_1.2fr_1.2fr_1fr_auto] gap-4 items-center">
          
          <!-- Category selector -->
          <div class="flex flex-col text-left px-2 border-r border-gray-100 last:border-0">
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Category</span>
            <div class="relative">
              <select 
                bind:value={selectedCategory} 
                onchange={(e) => {
                  if (e.currentTarget.value === 'Medical Evacuation') {
                    goto('/medical');
                  }
                }}
                class="w-full bg-transparent text-[14px] font-semibold text-black py-1 focus:outline-none appearance-none cursor-pointer pr-6"
              >
                <option value="Private Jet">Private Jet</option>
                <option value="Helicopter">Helicopter</option>
                <option value="Hot Air Balloon">Hot Air Balloon</option>
                <option value="Luxury Yacht">Luxury Yacht</option>
                <option value="Medical Evacuation">Medical Evacuation</option>
              </select>
              <ChevronDown size={14} class="absolute right-0 top-1.5 text-gray-500 pointer-events-none" />
            </div>
          </div>

          <!-- Origin input -->
          <div class="flex flex-col text-left px-2 border-r border-gray-100 last:border-0 relative">
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Origin</span>
            <div class="flex items-center gap-1.5">
              <MapPin size={14} class="text-gray-400" />
              <input
                type="text"
                bind:value={origin}
                oninput={() => {
                  searchLocations(origin, 'origin');
                  showOriginSuggestions = true;
                }}
                onfocus={() => showOriginSuggestions = true}
                onblur={() => setTimeout(() => showOriginSuggestions = false, 200)}
                placeholder="City or Airport"
                class="w-full bg-transparent text-[14px] font-semibold text-black py-1 placeholder-gray-400 focus:outline-none"
              />
            </div>
            {#if showOriginSuggestions && originSuggestions.length > 0}
              <div class="absolute left-0 right-0 top-[100%] mt-2 bg-white border border-gray-100 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto text-left">
                {#each originSuggestions as loc}
                  <button
                    type="button"
                    onclick={() => {
                      origin = `${loc.name} (${loc.code})`;
                      showOriginSuggestions = false;
                    }}
                    class="w-full text-left px-4 py-2 hover:bg-gray-50 text-[13px] font-medium text-black border-b border-gray-50 last:border-0"
                  >
                    <span class="font-semibold">{loc.name}</span> <span class="text-gray-400">({loc.code})</span> - {loc.country}
                  </button>
                {/each}
              </div>
            {/if}
          </div>

          <!-- Destination input -->
          <div class="flex flex-col text-left px-2 border-r border-gray-100 last:border-0 relative">
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Destination</span>
            <div class="flex items-center gap-1.5">
              <MapPin size={14} class="text-gray-400" />
              <input
                type="text"
                bind:value={destination}
                oninput={() => {
                  searchLocations(destination, 'destination');
                  showDestinationSuggestions = true;
                }}
                onfocus={() => showDestinationSuggestions = true}
                onblur={() => setTimeout(() => showDestinationSuggestions = false, 200)}
                placeholder="Where to?"
                class="w-full bg-transparent text-[14px] font-semibold text-black py-1 placeholder-gray-400 focus:outline-none"
              />
            </div>
            {#if showDestinationSuggestions && destinationSuggestions.length > 0}
              <div class="absolute left-0 right-0 top-[100%] mt-2 bg-white border border-gray-100 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto text-left">
                {#each destinationSuggestions as loc}
                  <button
                    type="button"
                    onclick={() => {
                      destination = `${loc.name} (${loc.code})`;
                      showDestinationSuggestions = false;
                    }}
                    class="w-full text-left px-4 py-2 hover:bg-gray-50 text-[13px] font-medium text-black border-b border-gray-50 last:border-0"
                  >
                    <span class="font-semibold">{loc.name}</span> <span class="text-gray-400">({loc.code})</span> - {loc.country}
                  </button>
                {/each}
              </div>
            {/if}
          </div>

          <!-- Date Selector -->
          <div class="flex flex-col text-left px-2 border-r border-gray-100 last:border-0">
            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Date</span>
            <div class="flex items-center gap-1.5">
              <Calendar size={14} class="text-gray-400" />
              <input type="date" bind:value={date} class="w-full bg-transparent text-[14px] font-semibold text-black py-1 focus:outline-none cursor-pointer" />
            </div>
          </div>

          <!-- Search Button -->
          <button onclick={executeSearch} disabled={isSearching} class="w-full md:w-auto h-[48px] px-8 rounded-lg bg-black text-white font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors">
            {isSearching ? "Searching..." : "SEARCH"}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Available Services Section -->
  <section class="py-20 bg-[#FAFBFE] border-t border-gray-100">
    <div class="mx-auto max-w-[1360px] px-6">
      <div class="text-center mb-14">
        <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">What We Offer</p>
        <h2 class="text-[26px] font-extrabold text-black">Available Services</h2>
        <p class="mx-auto mt-3 max-w-[580px] text-[15px] leading-relaxed text-gray-500">
          From empty-leg deals to private medical transport — explore every way we can get you there.
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {#each services as svc}
          <a
            href={svc.href}
            id="service-{svc.id}"
            class="relative flex flex-col justify-between rounded-2xl p-7 border border-gray-100 bg-white hover:border-black hover:shadow-md transition-all duration-200 overflow-hidden group"
          >
            <div class="relative z-10">
              <!-- Badge pill -->
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-5 border border-gray-200 bg-gray-50 text-gray-600">
                {svc.badge}
              </span>

              <!-- Icon -->
              <div class="w-11 h-11 rounded-xl flex items-center justify-center mb-4 bg-gray-50 border border-gray-100 text-black shadow-sm">
                <svelte:component this={svc.icon} size={20} />
              </div>

              <!-- Text -->
              <h3 class="text-[18px] font-extrabold text-black tracking-tight mb-0.5">{svc.label}</h3>
              <p class="text-[11px] font-bold uppercase tracking-wider mb-3 text-gray-400">{svc.subtitle}</p>
              <p class="text-[13.5px] leading-relaxed text-gray-500">{svc.description}</p>
            </div>

            <!-- CTA arrow -->
            <div class="relative z-10 mt-6 flex items-center gap-1.5 text-[13px] font-bold text-black group-hover:translate-x-0.5 transition-transform">
              <span>Explore</span>
              <ArrowRight size={14} />
            </div>
          </a>
        {/each}
      </div>
    </div>
  </section>

  <!-- Explore Our Fleet Section -->
  <section class="py-20 bg-white">
    <div class="mx-auto max-w-[1360px] px-6 text-center">
      <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Explore Our Fleet</p>
      <h2 class="text-[26px] font-extrabold text-black mb-12">Select your preferred mode of luxury travel</h2>

      <!-- 4-Column Category Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
        <!-- Helicopters -->
        <button onclick={() => selectFleetCategory("Helicopter")} class="group border border-gray-100 rounded-xl p-8 hover:border-black transition-all bg-white shadow-sm hover:shadow-md text-center">
          <div class="h-32 flex items-center justify-center mb-6 overflow-hidden">
            <!-- Icon/Sketch placeholder -->
            <svg viewBox="0 0 100 60" class="h-20 w-auto opacity-75 group-hover:opacity-100 transition-opacity" fill="none" stroke="black" stroke-width="1.5">
              <path d="M10 25 L80 25 M30 25 C30 15, 60 15, 60 25 M45 15 L45 5 M20 5 L70 5 M50 25 L50 40 M30 40 L70 40 M20 45 L80 45" />
            </svg>
          </div>
          <span class="text-[14px] font-bold text-gray-500 group-hover:text-black transition-colors block">Helicopters</span>
        </button>

        <!-- Private Jets -->
        <button onclick={() => selectFleetCategory("Private Jet")} class="group border border-gray-100 rounded-xl p-8 hover:border-black transition-all bg-white shadow-sm hover:shadow-md text-center">
          <div class="h-32 flex items-center justify-center mb-6 overflow-hidden">
            <!-- Icon/Sketch placeholder -->
            <svg viewBox="0 0 100 60" class="h-16 w-auto opacity-75 group-hover:opacity-100 transition-opacity" fill="none" stroke="black" stroke-width="1.5">
              <path d="M15 30 L85 30 M55 30 L35 15 L45 15 L60 30 M55 30 L35 45 L45 45 L60 30" />
            </svg>
          </div>
          <span class="text-[14px] font-bold text-gray-500 group-hover:text-black transition-colors block">Private Jets</span>
        </button>

        <!-- Hot Air Balloons -->
        <button onclick={() => selectFleetCategory("Hot Air Balloon")} class="group border border-gray-100 rounded-xl p-8 hover:border-black transition-all bg-white shadow-sm hover:shadow-md text-center">
          <div class="h-32 flex items-center justify-center mb-6 overflow-hidden">
            <!-- Icon/Sketch placeholder -->
            <svg viewBox="0 0 100 60" class="h-20 w-auto opacity-75 group-hover:opacity-100 transition-opacity" fill="none" stroke="black" stroke-width="1.5">
              <path d="M50 5 C35 5, 30 25, 50 45 C70 25, 65 5, 50 5 Z M42 45 L42 50 L58 50 L58 45 M45 50 L45 55 L55 55 L55 50" />
            </svg>
          </div>
          <span class="text-[14px] font-bold text-gray-500 group-hover:text-black transition-colors block">Hot Air Balloons</span>
        </button>

        <!-- Luxury Yachts -->
        <button onclick={() => selectFleetCategory("Luxury Yacht")} class="group border border-gray-100 rounded-xl p-8 hover:border-black transition-all bg-white shadow-sm hover:shadow-md text-center">
          <div class="h-32 flex items-center justify-center mb-6 overflow-hidden">
            <!-- Icon/Sketch placeholder -->
            <svg viewBox="0 0 100 60" class="h-16 w-auto opacity-75 group-hover:opacity-100 transition-opacity" fill="none" stroke="black" stroke-width="1.5">
              <path d="M10 35 L90 35 L80 48 L20 48 Z M30 35 L30 15 L55 25 Z" />
            </svg>
          </div>
          <span class="text-[14px] font-bold text-gray-500 group-hover:text-black transition-colors block">Luxury Yachts</span>
        </button>
      </div>
    </div>
  </section>

  <!-- Empty Legs Flights Section -->
  <section class="py-20 bg-[#FAFBFE] border-t border-gray-100">
    <div class="mx-auto max-w-[1360px] px-6 text-center">
      <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Empty legs flights</p>
      <h2 class="text-[26px] font-extrabold text-black mb-4">Save up to 75% on private charters.</h2>
      <p class="mx-auto max-w-[760px] text-[15px] leading-7 text-gray-500 mb-12">
        Empty leg flights offer an opportunity to fly private at significantly reduced rates. These one-way deals become available when aircraft reposition for their next charter or return to their home base. Availability changes quickly, but for flexible travellers, empty legs unlock premium private flying without breaking the bank, all with the same transparency and ease.
      </p>

      {#if isDealsLoading}
        <!-- Skeleton loader -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {#each Array(4) as _}
            <div class="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div class="h-44 bg-gray-100"></div>
              <div class="p-5 space-y-3">
                <div class="h-4 w-3/4 bg-gray-100 rounded"></div>
                <div class="h-3 w-1/2 bg-gray-100 rounded"></div>
                <div class="h-3 w-2/5 bg-gray-100 rounded"></div>
                <div class="flex justify-between items-center pt-3 border-t border-gray-50">
                  <div class="h-3 w-1/4 bg-gray-100 rounded"></div>
                  <div class="h-6 w-1/3 bg-gray-100 rounded-md"></div>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="text-left mb-4 flex justify-between items-center max-w-[1240px] mx-auto">
          <span class="text-[14px] font-semibold text-gray-600">{apiEmptyLegs.length > 0 ? apiEmptyLegs.length : emptyLegs.length} empty legs available</span>
        </div>

        <!-- Horizontal scroll deals grid -->
        <div class="overflow-x-auto pb-8 snap-x scroll-smooth">
          <div class="flex gap-6 min-w-max px-2">
            {#each (apiEmptyLegs.length > 0 ? apiEmptyLegs : emptyLegs) as deal}
              <div class="w-[300px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden snap-start hover:shadow-md transition-shadow">
                <div class="h-44 relative bg-gray-100">
                  <div class="w-full h-full bg-cover bg-center" style="background-image: url('{deal.routeImageUrl || deal.imageUrl || 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80'}')"></div>
                  <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px] font-bold text-black shadow-sm">
                    <Plane size={11} /> {deal.aircraftCapacity || deal.capacity || 12}
                  </div>
                </div>
                <div class="p-5 flex flex-col justify-between text-left h-[180px]">
                  <div>
                    <h3 class="text-[16px] font-extrabold text-black leading-tight tracking-tight mb-2 truncate">
                      {deal.origin || deal.departure} - {deal.destination}
                    </h3>
                    <p class="text-[12px] text-gray-400 font-medium mb-1">Departure: {deal.date}</p>
                    <p class="text-[12px] text-gray-400 font-medium">Duration: {deal.duration || 'N/A'}</p>
                  </div>
                  <div class="flex justify-between items-center pt-3 border-t border-gray-50">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Rate</span>
                    <span class="text-[14px] font-extrabold text-black bg-gray-100 px-3 py-1 rounded-md">
                      ${(deal.pricePerHour || deal.price || 55000).toLocaleString()}/aircraft
                    </span>
                  </div>
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/if}

      <button onclick={() => goto("/fleet")} class="mt-8 px-8 py-3.5 bg-black text-white text-[14px] font-bold rounded-lg hover:bg-gray-800 transition-colors">
        Explore empty legs
      </button>
    </div>
  </section>

  <!-- Curated Experiences Section -->
  <section class="py-20 bg-white border-t border-b border-gray-100">
    <div class="mx-auto max-w-[1360px] px-6 text-center">
      <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Curated Experiences</p>
      <h2 class="text-[26px] font-extrabold text-black mb-4">Explore premium tour packages and custom adventures.</h2>
      <p class="mx-auto max-w-[760px] text-[15px] leading-7 text-gray-500 mb-12">
        Discover exceptional hand-crafted flight excursions, private safaris, and local scenic getaways. Perfect for weekend departures, unique celebrations, and bespoke regional travel.
      </p>

      {#if isExperiencesLoading}
        <!-- Skeleton grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {#each Array(6) as _}
            <div class="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div class="h-48 bg-gray-100"></div>
              <div class="p-5 space-y-3">
                <div class="h-4 w-3/4 bg-gray-100 rounded"></div>
                <div class="h-3 w-1/2 bg-gray-100 rounded"></div>
                <div class="h-3 w-2/5 bg-gray-100 rounded"></div>
                <div class="flex justify-between pt-3 border-t border-gray-50">
                  <div class="h-3 w-1/4 bg-gray-100 rounded"></div>
                  <div class="h-6 w-1/3 bg-gray-100 rounded-md"></div>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        {@const fallbackExperiences = [
          { id: 'fe1', title: 'Masai Mara Safari Flight', location: 'Nairobi, Kenya', duration: '3 days', price: 2800, imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
          { id: 'fe2', title: 'Kilimanjaro Aerial Tour', location: 'Arusha, Tanzania', duration: '4 hours', price: 950, imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
          { id: 'fe3', title: 'Zanzibar Island Escape', location: 'Zanzibar, Tanzania', duration: '2 days', price: 1750, imageUrl: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
          { id: 'fe4', title: 'Victoria Falls Fly-Over', location: 'Livingstone, Zambia', duration: '2 hours', price: 620, imageUrl: 'https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
          { id: 'fe5', title: 'Dubai Private City Tour', location: 'Dubai, UAE', duration: '3 hours', price: 1100, imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
          { id: 'fe6', title: 'Cape Town Scenic Charter', location: 'Cape Town, South Africa', duration: '5 hours', price: 1400, imageUrl: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=600&q=80', href: '/experiences' },
        ]}
        {@const displayExperiences = apiExperiences.length > 0 ? apiExperiences : fallbackExperiences}

        <div class="text-left mb-6 flex justify-between items-center">
          <span class="text-[14px] font-semibold text-gray-600">{displayExperiences.length} curated experiences available</span>
        </div>

        <!-- Responsive grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {#each displayExperiences.slice(0, 6) as exp}
            <a
              href={exp.href || `/experiences/${exp.id}`}
              class="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-gray-200 transition-all text-left"
            >
              <div class="h-48 relative bg-gray-100 overflow-hidden">
                <div
                  class="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                  style="background-image: url('{exp.imageUrl || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80'}')"
                ></div>
                <!-- Duration badge -->
                <div class="absolute top-3 left-3 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  {exp.duration || '2 hours'}
                </div>
              </div>
              <div class="p-5">
                <h3 class="text-[15px] font-extrabold text-black leading-tight tracking-tight mb-1.5 line-clamp-2">
                  {exp.title}
                </h3>
                <p class="text-[12px] text-gray-400 font-medium mb-4 flex items-center gap-1">
                  <MapPin size={11} />{exp.location || 'Curated Location'}
                </p>
                <div class="flex justify-between items-center pt-3 border-t border-gray-50">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-gray-400">From</span>
                  <span class="text-[14px] font-extrabold text-black">
                    {exp.price ? `$${Number(exp.price).toLocaleString()}` : 'On request'}
                  </span>
                </div>
              </div>
            </a>
          {/each}
        </div>
      {/if}

      <a
        href="/experiences"
        class="inline-flex items-center gap-2 px-8 py-3.5 bg-black text-white text-[14px] font-bold rounded-lg hover:bg-gray-800 transition-colors"
      >
        <Compass size={16} />
        Explore Experiences
        <ArrowRight size={15} />
      </a>
    </div>
  </section>

  <!-- How Private Jet Rental Works Section -->
  <section class="py-24 bg-white border-t border-gray-100">
    <div class="mx-auto max-w-[1100px] px-6 text-center">
      <h2 class="text-[36px] font-bold text-black tracking-tight mb-3">How private jet rental works</h2>
      <p class="mx-auto max-w-[720px] text-[15px] leading-relaxed text-gray-500 mb-16">
        Fly between airports that work for you, choose your own schedule, and travel directly to your destination.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-16 max-w-[960px] mx-auto">
        <!-- Step 1 -->
        <div class="flex flex-col items-center text-center">
          <div class="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-[14px] font-bold text-gray-800 mb-5 bg-white shadow-sm">
            01
          </div>
          <h3 class="text-[17px] font-bold text-black mb-3">Search your route</h3>
          <p class="text-[14px] leading-relaxed text-gray-500 max-w-[380px]">
            Enter your departure airport, destination, preferred date, and time to view available aircraft.
          </p>
        </div>

        <!-- Step 2 -->
        <div class="flex flex-col items-center text-center">
          <div class="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-[14px] font-bold text-gray-800 mb-5 bg-white shadow-sm">
            02
          </div>
          <h3 class="text-[17px] font-bold text-black mb-3">Review available aircraft</h3>
          <p class="text-[14px] leading-relaxed text-gray-500 max-w-[380px]">
            Compare aircraft based on capacity, range, and suitability for your trip, with upfront pricing shown before booking.
          </p>
        </div>

        <!-- Step 3 -->
        <div class="flex flex-col items-center text-center">
          <div class="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-[14px] font-bold text-gray-800 mb-5 bg-white shadow-sm">
            03
          </div>
          <h3 class="text-[17px] font-bold text-black mb-3">Select your aircraft and additional services</h3>
          <p class="text-[14px] leading-relaxed text-gray-500 max-w-[380px]">
            Choose the aircraft that fits your needs and add optional services such as catering, ground transportation, or special requests.
          </p>
        </div>

        <!-- Step 4 -->
        <div class="flex flex-col items-center text-center">
          <div class="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-[14px] font-bold text-gray-800 mb-5 bg-white shadow-sm">
            04
          </div>
          <h3 class="text-[17px] font-bold text-black mb-3">Confirm and fly</h3>
          <p class="text-[14px] leading-relaxed text-gray-500 max-w-[380px]">
            Once booked, you will receive flight details and updates leading up to departure, so you know exactly what to expect before takeoff.
          </p>
        </div>
      </div>
    </div>
  </section>
</main>

<style>
  /* Custom scrollbar handling for elegant sliders */
  ::-webkit-scrollbar {
    height: 6px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: #E2E8F0;
    border-radius: 99px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: #CBD5E1;
  }
</style>
