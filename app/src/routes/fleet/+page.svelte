<script lang="ts">
    import { Plane, Users, SlidersHorizontal, ChevronDown, DollarSign, ShieldAlert, Sparkles, X, Wifi, Info, UserCheck, PawPrint, Bath, Briefcase, Backpack } from 'lucide-svelte';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  let emptyLegs = $state<any[]>([]);
  let isLoading = $state(true);

  // Filters state
  let showRouteFilter = $state(false);
  let showPriceFilter = $state(false);
  let showCapacityFilter = $state(false);
  let showAircraftFilter = $state(false);

  let routeQuery = $state('');
  let priceRange = $state(60000);
  let minCapacity = $state(1);
  let selectedAircraft = $state('All');

  // Modal State
  let selectedDeal = $state<any>(null);
  let showModal = $state(false);

  // Filter computation
  const filteredLegs = $derived(
    emptyLegs.filter(leg => {
      const matchRoute = leg.departure.toLowerCase().includes(routeQuery.toLowerCase()) || 
                          leg.destination.toLowerCase().includes(routeQuery.toLowerCase());
      const matchPrice = leg.price <= priceRange;
      const matchCapacity = leg.capacity >= minCapacity;
      const matchAircraft = selectedAircraft === 'All' || leg.aircraftType === selectedAircraft;
      return matchRoute && matchPrice && matchCapacity && matchAircraft;
    })
  );

  async function loadEmptyLegs() {
    try {
      const response = await fetch(`${BASE_URL}/charter-deals`);
      const result = await response.json();
      // Backend returns: { success, data: [...deals flat array], total, page, limit }
      const deals = result.success && Array.isArray(result.data)
        ? result.data
        : result.success && result.data?.deals && Array.isArray(result.data.deals)
          ? result.data.deals
          : null;

      if (deals && deals.length > 0) {
        emptyLegs = deals.map((deal: any) => ({
          id: String(deal.id),
          departure: deal.originName || deal.origin || 'Unknown Location',
          destination: deal.destinationName || deal.destination || 'Unknown Location',
          departureCode: (deal.originName || deal.origin || 'OCC').split(',')[0]?.trim().substring(0, 3).toUpperCase() || 'OCC',
          destinationCode: (deal.destinationName || deal.destination || 'YYZ').split(',')[0]?.trim().substring(0, 3).toUpperCase() || 'YYZ',
          capacity: deal.aircraftCapacity || deal.aircraft?.capacity || deal.availableSeats || 12,
          date: deal.date
            ? new Date(`${deal.date}T${deal.time || '10:00:00'}`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Jul. 13, 10:00',
          duration: deal.duration || '2h 30m',
          price: deal.pricePerSeat || deal.pricePerHour || deal.price || 55000,
          aircraftType: deal.aircraftName || deal.aircraft?.name || 'Gulfstream G650',
          imageUrl: deal.aircraftImages?.[0] || deal.aircraft?.images?.[0] || 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80'
        }));
      } else {
        useMocks();
      }
    } catch (e) {
      console.warn("Failed to fetch charter deals from API, using fallback mocks", e);
      useMocks();
    } finally {
      isLoading = false;
    }
  }

  function useMocks() {
    emptyLegs = [
      {
        id: '1',
        departure: 'Montpellier/Mediterranee, OCC',
        destination: 'Toronto, ON',
        departureCode: 'OCC',
        destinationCode: 'YYZ',
        capacity: 12,
        date: 'Jul. 13, 10:00',
        duration: '8h 50m',
        price: 55059,
        aircraftType: 'Gulfstream G650',
        imageUrl: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: '2',
        departure: 'Bern, BE',
        destination: 'Toronto, ON',
        departureCode: 'BRN',
        destinationCode: 'YYZ',
        capacity: 12,
        date: 'Jun. 23, 13:19',
        duration: '8h 45m',
        price: 54812,
        aircraftType: 'Bombardier Challenger 350',
        imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: '3',
        departure: 'Saint-Louis, GES',
        destination: 'Toronto, ON',
        departureCode: 'GES',
        destinationCode: 'YYZ',
        capacity: 12,
        date: 'Sep. 12, 10:00',
        duration: '8h 50m',
        price: 55059,
        aircraftType: 'Cessna Citation Latitude',
        imageUrl: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: '4',
        departure: 'London, ENG',
        destination: 'Bedford, MA',
        departureCode: 'LHR',
        destinationCode: 'BED',
        capacity: 12,
        date: 'Jun. 19, 16:02',
        duration: '7h 3m',
        price: 55059,
        aircraftType: 'Embraer Legacy 500',
        imageUrl: 'https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=600&q=80'
      }
    ];
  }

  function openDealModal(deal: any) {
    selectedDeal = deal;
    showModal = true;
  }

  function confirmAircraft() {
    showModal = false;
    goto(`/booking/review?dealId=${selectedDeal.id}`);
  }

  onMount(() => {
    loadEmptyLegs();
  });
</script>

<svelte:head>
  <title>Find an empty leg flight | AirCharters</title>
</svelte:head>

<main class="min-h-screen bg-white py-16 px-6 sm:px-8">
  <div class="mx-auto max-w-[1360px]">
    
    <!-- Title & Description Section -->
    <div class="text-center max-w-[800px] mx-auto mb-12">
      <h1 class="text-[clamp(2.4rem,4vw,3.6rem)] font-extrabold text-black leading-tight tracking-tight mb-4">
        Find an empty leg flight
      </h1>
      <p class="text-gray-500 text-[15px] leading-relaxed">
        Search available empty leg routes in real time and discover exclusive private jet deals across popular domestic and international destinations. New empty leg flights are added daily as aircraft reposition, so checking frequently increases your chances of finding the perfect match.
      </p>
    </div>

    <!-- Filter Buttons Bar (Matching Mockup exactly) -->
    <div class="flex flex-wrap items-center gap-3 border-y border-gray-100 py-4 mb-10 text-[13px] font-semibold text-gray-700">
      
      <!-- Route Filter Dropdown -->
      <div class="relative">
        <button 
          onclick={() => { showRouteFilter = !showRouteFilter; showPriceFilter = false; showCapacityFilter = false; showAircraftFilter = false; }} 
          class="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full hover:border-black transition-colors"
        >
          <SlidersHorizontal size={13} />
          <span>{routeQuery ? `Route: ${routeQuery}` : 'Routes filter'}</span>
          <ChevronDown size={12} />
        </button>

        {#if showRouteFilter}
          <div class="absolute left-0 mt-2 w-64 bg-white border border-gray-100 rounded-xl p-3 shadow-lg z-50">
            <input 
              type="text" 
              bind:value={routeQuery} 
              placeholder="Search origin/destination..." 
              class="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black"
            />
          </div>
        {/if}
      </div>

      <!-- Price Range Filter Dropdown -->
      <div class="relative">
        <button 
          onclick={() => { showPriceFilter = !showPriceFilter; showRouteFilter = false; showCapacityFilter = false; showAircraftFilter = false; }} 
          class="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full hover:border-black transition-colors"
        >
          <span>Price range: Up to ${priceRange.toLocaleString()}</span>
          <ChevronDown size={12} />
        </button>

        {#if showPriceFilter}
          <div class="absolute left-0 mt-2 w-64 bg-white border border-gray-100 rounded-xl p-4 shadow-lg z-50">
            <span class="text-[11px] text-gray-400 block mb-2">Max Price</span>
            <input 
              type="range" 
              min="50000" 
              max="60000" 
              step="500" 
              bind:value={priceRange} 
              class="w-full accent-black cursor-pointer"
            />
            <div class="flex justify-between text-[11px] text-gray-500 mt-2">
              <span>$50,000</span>
              <span>$60,000</span>
            </div>
          </div>
        {/if}
      </div>

      <!-- Passengers Filter Dropdown -->
      <div class="relative">
        <button 
          onclick={() => { showCapacityFilter = !showCapacityFilter; showRouteFilter = false; showPriceFilter = false; showAircraftFilter = false; }} 
          class="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full hover:border-black transition-colors"
        >
          <Users size={13} />
          <span>{minCapacity} Traveler{minCapacity > 1 ? 's' : ''}</span>
          <ChevronDown size={12} />
        </button>

        {#if showCapacityFilter}
          <div class="absolute left-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl p-3 shadow-lg z-50">
            <span class="text-[11px] text-gray-400 block mb-2">Min Seats Required</span>
            <div class="flex gap-2">
              {#each [1, 2, 4, 8, 12] as cap}
                <button 
                  onclick={() => { minCapacity = cap; showCapacityFilter = false; }} 
                  class="flex-1 h-8 text-[12px] font-bold rounded-lg border border-gray-100 hover:border-black transition-colors"
                  class:bg-black={minCapacity === cap}
                  class:text-white={minCapacity === cap}
                >
                  {cap}
                </button>
              {/each}
            </div>
          </div>
        {/if}
      </div>

      <!-- Aircraft Filter Dropdown -->
      <div class="relative">
        <button 
          onclick={() => { showAircraftFilter = !showAircraftFilter; showRouteFilter = false; showPriceFilter = false; showCapacityFilter = false; }} 
          class="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full hover:border-black transition-colors"
        >
          <Plane size={13} />
          <span>Aircraft: {selectedAircraft}</span>
          <ChevronDown size={12} />
        </button>

        {#if showAircraftFilter}
          <div class="absolute left-0 mt-2 w-64 bg-white border border-gray-100 rounded-xl p-2 shadow-lg z-50">
            {#each ['All', 'Gulfstream G650', 'Bombardier Challenger 350', 'Cessna Citation Latitude', 'Embraer Legacy 500'] as jet}
              <button 
                onclick={() => { selectedAircraft = jet; showAircraftFilter = false; }} 
                class="w-full text-left px-3 py-2 text-[12px] rounded-lg hover:bg-gray-50 transition-colors"
                class:font-bold={selectedAircraft === jet}
              >
                {jet}
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Results count title -->
    <div class="mb-6">
      <span class="text-[14px] font-bold text-black">{filteredLegs.length} results</span>
    </div>

    <!-- 3-Column Cards Grid Layout (Matching Mockup exactly) -->
    {#if filteredLegs.length > 0}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
        {#each filteredLegs as leg}
          <button 
            onclick={() => openDealModal(leg)}
            class="w-full text-left focus:outline-none cursor-pointer group"
          >
            <!-- Jet Image on runway (Only this has the rounded border) -->
            <div class="w-full h-52 rounded-2xl border border-gray-200 overflow-hidden relative mb-3 bg-gray-50">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('{leg.imageUrl}')"></div>
            </div>
            
            <!-- Metadata Area (Completely outside the border box) -->
            <div class="w-full">
              <!-- Route & Capacity Row -->
              <div class="flex justify-between items-center text-[15px] font-bold text-black tracking-tight">
                <span>{leg.departure} - {leg.destination}</span>
                <span class="flex items-center gap-1 text-[13px] font-medium text-gray-800">
                  <Users size={13} class="text-gray-500" /> {leg.capacity}
                </span>
              </div>

              <!-- Date & Price Row -->
              <div class="flex justify-between items-center mt-1 text-[13px] text-gray-400">
                <span>{leg.date}</span>
                <span class="text-[12px] font-bold text-black border border-gray-200 bg-gray-50/70 rounded-full px-3.5 py-1">
                  US${leg.price.toLocaleString()}/aircraft
                </span>
              </div>

              <!-- Duration Row -->
              <div class="text-[13px] text-gray-400 mt-0.5">
                <span>{leg.duration}</span>
              </div>
            </div>
          </button>
        {/each}
      </div>
    {:else}
      <div class="bg-gray-50 rounded-xl border border-gray-100 p-16 text-center max-w-[500px] mx-auto mt-12">
        <Plane size={40} class="mx-auto text-gray-300 mb-4" />
        <p class="text-[15px] font-medium text-gray-500">No empty legs found matching your criteria.</p>
        <button 
          onclick={() => { routeQuery = ''; priceRange = 60000; minCapacity = 1; selectedAircraft = 'All'; }} 
          class="mt-4 text-[13px] font-bold text-black underline"
        >
          Clear filters
        </button>
      </div>
    {/if}
  </div>

  <!-- Selection Modal Dialog (Matching Mockup exactly) -->
  {#if showModal && selectedDeal}
    <div class="fixed inset-0 z-[200] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
      <div class="bg-white rounded-2xl w-full max-w-[580px] shadow-2xl overflow-hidden flex flex-col border border-gray-100 max-h-[92vh]">
        
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 relative">
          <button 
            onclick={() => showModal = false}
            class="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-black transition-colors focus:outline-none"
          >
            <X size={16} />
          </button>
          <div class="text-center absolute inset-x-0 top-3 pointer-events-none">
            <h3 class="text-[15px] font-bold text-black">{selectedDeal.departure} – {selectedDeal.destination}</h3>
            <p class="text-[11px] text-gray-400 font-semibold">{selectedDeal.date}</p>
          </div>
          <div class="w-8"></div> <!-- Spacer to center the title -->
        </div>

        <!-- Scrollable content -->
        <div class="p-6 overflow-y-auto space-y-6">
          
          <!-- Image with page tag -->
          <div class="h-60 rounded-xl overflow-hidden relative bg-gray-50 border border-gray-100">
            <div class="w-full h-full bg-cover bg-center" style="background-image: url('{selectedDeal.imageUrl}')"></div>
            <span class="absolute bottom-3 right-3 bg-black/50 text-white/90 px-2 py-0.5 rounded text-[10px] font-bold">1 / 5</span>
          </div>

          <!-- Description info -->
          <div>
            <p class="text-[12px] text-gray-400 font-semibold uppercase tracking-wider">Ultra long range business jet</p>
            <h2 class="text-[20px] font-extrabold text-black mt-0.5">{selectedDeal.aircraftType}</h2>
            <p class="text-[13px] text-gray-500 font-medium mt-1">{selectedDeal.capacity} seater • {selectedDeal.duration} flight</p>
          </div>

          <!-- Amenities -->
          <div>
            <h4 class="text-[13px] font-bold text-black uppercase tracking-wider mb-3">Amenities</h4>
            <div class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] font-medium text-gray-600">
              <span class="flex items-center gap-2"><Wifi size={14} class="text-gray-400" /> Wifi</span>
              <span class="flex items-center gap-2"><UserCheck size={14} class="text-gray-400" /> Cabin crew</span>
              <span class="flex items-center gap-2"><PawPrint size={14} class="text-gray-400" /> Pets allowed</span>
              <span class="flex items-center gap-2"><Bath size={14} class="text-gray-400" /> Lavatory</span>
              <span class="flex items-center gap-2"><PawPrint size={14} class="text-gray-400" /> Service animals allowed</span>
              <span class="flex items-center gap-2"><Briefcase size={14} class="text-gray-400" /> Up to 1 luggage per person</span>
              <span class="flex items-center gap-2"><Backpack size={14} class="text-gray-400" /> Up to 1 carry-on per person</span>
            </div>
          </div>

          <!-- Private Flight Option Box -->
          <div class="border-2 border-black rounded-xl p-4 flex items-center justify-between">
            <div class="text-left">
              <h4 class="text-[15px] font-extrabold text-black">Private flight</h4>
              <p class="text-[13px] text-gray-800 font-bold mt-0.5">
                <span class="text-[#0B7D6B]">US${selectedDeal.price.toLocaleString()}</span> 
                <span class="text-gray-400 line-through font-medium ml-1.5">US${(selectedDeal.price * 4.2).toLocaleString()}</span>
              </p>
              <p class="text-[11px] text-gray-400 font-medium mt-0.5">Purchase all {selectedDeal.capacity} seats</p>
            </div>
            <div class="h-5 w-5 rounded-full border-2 border-black flex items-center justify-center">
              <div class="h-2.5 w-2.5 bg-black rounded-full"></div>
            </div>
          </div>
        </div>

        <!-- Confirm Button -->
        <div class="p-6 border-t border-gray-100 bg-white">
          <button 
            onclick={confirmAircraft}
            class="w-full py-4 bg-black text-white text-[14px] font-bold rounded-xl hover:bg-gray-800 transition-colors focus:outline-none"
          >
            Confirm aircraft
          </button>
        </div>
      </div>
    </div>
  {/if}
</main>
