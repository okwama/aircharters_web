<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { 
    PlaneTakeoff, PlaneLanding, Calendar, Users, ArrowRight, 
    ChevronDown, SlidersHorizontal, Clock, Plane, Star
  } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  // Search state
  let origin = $state('');
  let destination = $state('');
  let departureDate = $state('');
  let passengerCount = $state(1);
  let tripType = $state<'oneway' | 'roundtrip'>('oneway');
  let returnDate = $state('');

  // UI state
  let isLoading = $state(false);
  let hasSearched = $state(false);
  let errorMessage = $state('');

  // Filter state
  let filterDirect = $state(false);
  let filterAircraftType = $state('All');
  let sortBy = $state('price');

  // Results
  let aircraft = $state<any[]>([]);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const mockAircraft = [
    {
      id: 1,
      name: 'Gulfstream G650',
      model: 'Ultra Long Range Jet',
      capacity: 14,
      baseCity: 'Dubai, UAE',
      companyName: 'AirCharters',
      imageUrl: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=800&q=80',
      pricePerHour: 8500,
      repositioningCost: 3200,
      flightDurationHours: 4.5,
      totalPrice: 41450,
      priority: 1,
      tag: null,
    },
    {
      id: 2,
      name: 'Bombardier Challenger 350',
      model: 'Super Midsize Jet',
      capacity: 10,
      baseCity: 'London, UK',
      companyName: 'Apex Aviation',
      imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
      pricePerHour: 5800,
      repositioningCost: 0,
      flightDurationHours: 4.5,
      totalPrice: 26100,
      priority: 1,
      tag: 'Best value',
    },
    {
      id: 3,
      name: 'Cessna Citation Latitude',
      model: 'Midsize Jet',
      capacity: 9,
      baseCity: 'Nairobi, Kenya',
      companyName: 'East Africa Wings',
      imageUrl: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=800&q=80',
      pricePerHour: 4200,
      repositioningCost: 1800,
      flightDurationHours: 4.5,
      totalPrice: 20700,
      priority: 2,
      tag: null,
    },
    {
      id: 4,
      name: 'Embraer Phenom 300',
      model: 'Light Jet',
      capacity: 6,
      baseCity: 'Paris, France',
      companyName: 'Europ Air',
      imageUrl: 'https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=800&q=80',
      pricePerHour: 3100,
      repositioningCost: 0,
      flightDurationHours: 4.5,
      totalPrice: 13950,
      priority: 1,
      tag: 'Fastest',
    },
    {
      id: 5,
      name: 'Dassault Falcon 8X',
      model: 'Ultra Long Range Jet',
      capacity: 16,
      baseCity: 'Geneva, Switzerland',
      companyName: 'Alpine Charters',
      imageUrl: 'https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=800&q=80',
      pricePerHour: 9800,
      repositioningCost: 4500,
      flightDurationHours: 4.5,
      totalPrice: 48600,
      priority: 2,
      tag: null,
    },
  ];

  const formattedDate = $derived(
    departureDate
      ? new Date(departureDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : ''
  );

  const filteredAircraft = $derived(
    aircraft
      .filter(a => !filterDirect || a.repositioningCost === 0)
      .filter(a => filterAircraftType === 'All' || a.model.toLowerCase().includes(filterAircraftType.toLowerCase()))
      .sort((a, b) => sortBy === 'price' ? a.totalPrice - b.totalPrice : a.flightDurationHours - b.flightDurationHours)
  );

  async function doSearch() {
    if (!origin.trim() || !destination.trim()) {
      errorMessage = 'Please enter origin and destination.';
      return;
    }
    if (!departureDate) {
      errorMessage = 'Please select a departure date.';
      return;
    }
    errorMessage = '';
    isLoading = true;
    hasSearched = true;

    try {
      const params = new URLSearchParams({
        origin: origin.trim(),
        destination: destination.trim(),
        departureDateTime: new Date(departureDate).toISOString(),
        passengerCount: String(passengerCount),
        tripType,
      });
      const res = await fetch(`${BASE_URL}/direct-charter/search?${params.toString()}`);
      const result = await res.json();
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        aircraft = result.data;
      } else {
        aircraft = mockAircraft;
      }
    } catch {
      aircraft = mockAircraft;
    } finally {
      isLoading = false;
    }
  }

  function selectAircraft(plane: any) {
    const params = new URLSearchParams({
      aircraftId: String(plane.id),
      aircraftName: plane.name,
      aircraftModel: plane.model,
      capacity: String(plane.capacity),
      company: plane.companyName,
      imageUrl: plane.imageUrl || '',
      pricePerHour: String(plane.pricePerHour),
      repositioningCost: String(plane.repositioningCost),
      flightDurationHours: String(plane.flightDurationHours),
      totalPrice: String(plane.totalPrice),
      from: origin,
      to: destination,
      date: departureDate,
      returnDate: returnDate || '',
      passengers: String(passengerCount),
      tripType,
    });
    goto(`/charter/book?${params.toString()}`);
  }

  function swapLocations() {
    const tmp = origin; origin = destination; destination = tmp;
  }
</script>

<svelte:head>
  <title>Direct Charter | {appConfig.name}</title>
  <meta name="description" content="Search and book private aircraft charter flights instantly." />
</svelte:head>

<main class="min-h-screen bg-white">

  <!-- Top search bar area -->
  <section class="px-6 sm:px-8 pt-10 pb-6 max-w-[960px] mx-auto">

    <!-- Compact inline search bar -->
    <div class="flex items-stretch gap-0 bg-white border border-gray-200 rounded-2xl shadow-md overflow-hidden mb-6">
      
      <!-- Origin -->
      <div class="flex-1 flex items-center gap-2.5 px-5 py-4 border-r border-gray-100 min-w-0">
        <PlaneTakeoff size={16} class="text-gray-400 shrink-0" />
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Origin city or airport</p>
          <input
            id="charter-origin"
            type="text"
            bind:value={origin}
            placeholder="e.g. Nairobi, Kenya"
            class="w-full text-[13px] font-semibold text-black placeholder:text-gray-300 focus:outline-none bg-transparent"
          />
        </div>
      </div>

      <!-- Destination -->
      <div class="flex-1 flex items-center gap-2.5 px-5 py-4 border-r border-gray-100 min-w-0">
        <PlaneLanding size={16} class="text-gray-400 shrink-0" />
        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Destination city or airport</p>
          <input
            id="charter-destination"
            type="text"
            bind:value={destination}
            placeholder="e.g. Dubai, UAE"
            class="w-full text-[13px] font-semibold text-black placeholder:text-gray-300 focus:outline-none bg-transparent"
          />
        </div>
      </div>

      <!-- Date -->
      <div class="flex items-center gap-2.5 px-5 py-4 border-r border-gray-100">
        <Calendar size={16} class="text-gray-400 shrink-0" />
        <div>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Date</p>
          <input
            type="date"
            bind:value={departureDate}
            min={tomorrow}
            class="text-[13px] font-semibold text-black focus:outline-none bg-transparent appearance-none w-[120px]"
          />
        </div>
      </div>

      <!-- Search button -->
      <button
        onclick={doSearch}
        class="w-14 flex items-center justify-center bg-black hover:bg-gray-800 transition-colors shrink-0"
        aria-label="Search charter flights"
      >
        <ArrowRight size={20} class="text-white" />
      </button>
    </div>

    {#if errorMessage}
      <p class="text-[12px] font-semibold text-rose-500 mb-4">{errorMessage}</p>
    {/if}

    <!-- Social proof row -->
    <div class="flex items-center justify-center mb-8">
      <div class="inline-flex items-center gap-3 bg-white border border-gray-100 rounded-full px-5 py-2.5 shadow-sm">
        <!-- Avatar stack -->
        <div class="flex -space-x-2">
          <div class="w-7 h-7 rounded-full bg-orange-400 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">A</div>
          <div class="w-7 h-7 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">S</div>
          <div class="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">K</div>
          <div class="w-7 h-7 rounded-full bg-rose-400 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">J</div>
        </div>
        <div class="w-px h-4 bg-gray-200"></div>
        <Star size={14} class="text-amber-400 fill-amber-400 shrink-0" />
        <span class="text-[13px] font-bold text-black">4.5 Google</span>
        <span class="text-[12px] text-gray-400 font-medium">| 13 Reviews</span>
      </div>
    </div>

  </section>

  <!-- Results area -->
  {#if !hasSearched}
    <!-- Pre-search: empty state with popular routes -->
    <section class="px-6 sm:px-8 pb-16 max-w-[960px] mx-auto">
      <p class="text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-5">Popular Routes</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {#each [
          { from: 'Nairobi', to: 'Dubai' },
          { from: 'London', to: 'Geneva' },
          { from: 'New York', to: 'Miami' },
          { from: 'Paris', to: 'Cannes' },
        ] as route}
          <button
            onclick={() => { origin = route.from; destination = route.to; }}
            class="text-left p-4 bg-gray-50 border border-gray-100 rounded-xl hover:border-black transition-colors group"
          >
            <div class="flex items-center gap-1 text-[13px] font-bold text-black">
              <span class="truncate">{route.from}</span>
              <ArrowRight size={11} class="text-gray-400 shrink-0" />
              <span class="truncate">{route.to}</span>
            </div>
            <span class="text-[11px] text-gray-400 mt-0.5 block">Direct charter</span>
          </button>
        {/each}
      </div>
    </section>

  {:else if isLoading}
    <!-- Loading skeletons (3-col grid) -->
    <section class="px-6 sm:px-8 pb-16 max-w-[960px] mx-auto">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {#each Array(6) as _}
          <div class="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
            <div class="h-44 bg-gray-100"></div>
            <div class="p-4 space-y-2">
              <div class="h-4 w-2/3 bg-gray-100 rounded"></div>
              <div class="h-3 w-1/3 bg-gray-100 rounded"></div>
            </div>
          </div>
        {/each}
      </div>
    </section>

  {:else}
    <!-- Filter chips row -->
    <section class="px-6 sm:px-8 max-w-[960px] mx-auto mb-5">
      <div class="flex flex-wrap items-center gap-2">

        <!-- Passengers pill -->
        <div class="flex items-center gap-1.5 bg-black text-white text-[12px] font-bold px-3 py-1.5 rounded-full">
          <Users size={12} />
          <span>{passengerCount}</span>
          <ChevronDown size={11} />
        </div>

        <!-- Direct flight toggle -->
        <button
          onclick={() => filterDirect = !filterDirect}
          class="flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border transition-all
            {filterDirect ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}"
        >
          <Plane size={12} />
          Direct flight
        </button>

        <!-- Sort -->
        <button
          onclick={() => sortBy = sortBy === 'price' ? 'duration' : 'price'}
          class="flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border border-gray-200 bg-white text-gray-700 hover:border-gray-400 transition-colors"
        >
          <SlidersHorizontal size={12} />
          Sort: {sortBy === 'price' ? 'Price' : 'Duration'}
        </button>

        <!-- Aircraft type filters -->
        {#each ['All', 'Midsize', 'Ultra Long'] as type}
          <button
            onclick={() => filterAircraftType = type}
            class="text-[12px] font-bold px-3 py-1.5 rounded-full border transition-all
              {filterAircraftType === type ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}"
          >
            {type === 'All' ? 'Aircraft: All' : type}
          </button>
        {/each}

      </div>
    </section>

    <!-- Results count + grid -->
    <section class="px-6 sm:px-8 pb-16 max-w-[960px] mx-auto">
      <p class="text-[13px] font-semibold text-gray-500 mb-4">
        <span class="text-black font-extrabold">{filteredAircraft.length}</span> results
        {#if origin && destination}
          · {origin} → {destination}
        {/if}
        {#if formattedDate}
          · {formattedDate}
        {/if}
      </p>

      {#if filteredAircraft.length === 0}
        <div class="text-center py-16 border border-gray-100 rounded-2xl bg-gray-50">
          <Plane size={32} class="text-gray-300 mx-auto mb-3" />
          <p class="text-[15px] font-bold text-black mb-1">No aircraft match your filters</p>
          <p class="text-[13px] text-gray-400">Try adjusting filters or <button onclick={() => filterDirect = false} class="underline text-black">removing "Direct flight"</button></p>
        </div>
      {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {#each filteredAircraft as plane}
            <button
              onclick={() => selectAircraft(plane)}
              class="text-left bg-white rounded-2xl border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all overflow-hidden group relative"
            >
              <!-- Tag badge -->
              {#if plane.tag}
                <span class="absolute top-3 left-3 z-10 bg-black text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
                  {plane.tag}
                </span>
              {/if}

              <!-- Aircraft image -->
              <div class="h-44 bg-gray-50 overflow-hidden flex items-center justify-center">
                {#if plane.imageUrl}
                  <div class="w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                    style="background-image: url('{plane.imageUrl}')">
                  </div>
                {:else}
                  <Plane size={40} class="text-gray-200" />
                {/if}
              </div>

              <!-- Info -->
              <div class="p-4">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 class="text-[14px] font-extrabold text-black leading-tight">{plane.name}</h3>
                    <p class="text-[11px] text-gray-400 font-medium mt-0.5">{plane.model}</p>
                  </div>
                </div>

                <div class="flex items-center justify-between mt-3">
                  <div class="flex items-center gap-3 text-[12px] text-gray-500">
                    <span class="flex items-center gap-1"><Users size={12} /> {plane.capacity}</span>
                    <span class="flex items-center gap-1"><Clock size={12} /> {plane.flightDurationHours.toFixed(0)}h {Math.round((plane.flightDurationHours % 1) * 60)}m</span>
                  </div>
                  <div class="text-right">
                    <p class="text-[14px] font-extrabold text-black">${plane.totalPrice.toLocaleString()}</p>
                    <p class="text-[10px] text-gray-400">/aircraft</p>
                  </div>
                </div>
              </div>
            </button>
          {/each}
        </div>
      {/if}
    </section>
  {/if}

</main>
