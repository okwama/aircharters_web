<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { 
    ChevronLeft, Users, MapPin, Building2, Clock, ArrowRight, 
    CreditCard, Plane, Search, AlertCircle
  } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  let { data } = $props();

  const { from, to, date, returnDate, passengers, tripType } = data;

  let aircraft = $state<any[]>([]);
  let isLoading = $state(true);
  let errorMessage = $state('');

  // Rich mock aircraft data (fallback)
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
    },
  ];

  async function searchAircraft() {
    isLoading = true;
    errorMessage = '';
    try {
      const params = new URLSearchParams({
        origin: from,
        destination: to,
        departureDateTime: new Date(date).toISOString(),
        passengerCount: String(passengers),
        tripType,
      });
      if (returnDate) params.set('returnDateTime', new Date(returnDate).toISOString());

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
      from,
      to,
      date,
      returnDate: returnDate || '',
      passengers: String(passengers),
      tripType,
    });
    goto(`/charter/book?${params.toString()}`);
  }

  const formattedDate = $derived(date ? new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '');
  const formattedReturnDate = $derived(returnDate ? new Date(returnDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '');

  onMount(searchAircraft);
</script>

<svelte:head>
  <title>Available Aircraft: {from} → {to} | {appConfig.name}</title>
</svelte:head>

<main class="min-h-screen bg-[#FAFBFE] py-10 px-6 sm:px-8">
  <div class="mx-auto max-w-[1100px]">

    <!-- Back + Search Summary -->
    <button onclick={() => history.back()} class="flex items-center gap-1.5 text-[12px] font-semibold text-gray-400 hover:text-black mb-6 transition-colors">
      <ChevronLeft size={14} /> Modify Search
    </button>

    <!-- Route summary bar -->
    <div class="bg-white border border-gray-100 rounded-xl shadow-sm px-6 py-4 mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Charter Route</p>
        <h1 class="text-[20px] font-extrabold text-black">{from} → {to}</h1>
        <div class="flex flex-wrap gap-3 mt-1 text-[12px] text-gray-500 font-medium">
          <span>{formattedDate}</span>
          {#if formattedReturnDate}
            <span>· Return {formattedReturnDate}</span>
          {/if}
          <span>· {passengers} passenger{passengers > 1 ? 's' : ''}</span>
          <span>· {tripType === 'roundtrip' ? 'Round Trip' : 'One Way'}</span>
        </div>
      </div>
      {#if !isLoading}
        <span class="text-[12px] font-bold text-gray-500 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg">
          {aircraft.length} aircraft available
        </span>
      {/if}
    </div>

    {#if isLoading}
      <!-- Skeleton -->
      <div class="space-y-5">
        {#each Array(3) as _}
          <div class="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
            <div class="h-52 bg-gray-100"></div>
            <div class="p-6 space-y-3">
              <div class="h-5 w-1/3 bg-gray-100 rounded"></div>
              <div class="h-4 w-1/4 bg-gray-100 rounded"></div>
              <div class="h-16 bg-gray-50 rounded-xl mt-4"></div>
            </div>
          </div>
        {/each}
      </div>

    {:else if aircraft.length === 0}
      <!-- Empty state -->
      <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
        <div class="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
          <Plane size={32} class="text-gray-300" />
        </div>
        <h2 class="text-[22px] font-extrabold text-black mb-2">No aircraft available</h2>
        <p class="text-gray-400 text-[14px] max-w-[380px] mx-auto mb-7 leading-relaxed">
          No direct charter aircraft matched your criteria. Try adjusting your dates or route.
        </p>
        <button onclick={() => history.back()} class="inline-flex items-center gap-2 px-6 py-3 bg-black text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors">
          <Search size={14} /> Modify Search
        </button>
      </div>

    {:else}
      <!-- Aircraft list -->
      <div class="space-y-5">
        {#each aircraft as plane}
          <div class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div class="grid grid-cols-1 lg:grid-cols-[320px_1fr] items-stretch">

              <!-- Aircraft image -->
              <div class="h-52 lg:h-auto relative bg-gray-100 overflow-hidden">
                {#if plane.imageUrl}
                  <div class="w-full h-full bg-cover bg-center absolute inset-0" style="background-image: url('{plane.imageUrl}')"></div>
                {:else}
                  <div class="w-full h-full flex items-center justify-center">
                    <Plane size={40} class="text-gray-300" />
                  </div>
                {/if}
                <!-- Priority badge -->
                {#if plane.priority === 1}
                  <span class="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                    Same City
                  </span>
                {/if}
              </div>

              <!-- Details -->
              <div class="p-6 flex flex-col justify-between gap-4">
                <div>
                  <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <h2 class="text-[19px] font-extrabold text-black leading-tight">{plane.name}</h2>
                      <p class="text-[12.5px] text-gray-500 font-medium mt-0.5">{plane.model}</p>
                    </div>
                    <div class="text-right">
                      <p class="text-[24px] font-extrabold text-black leading-none">${plane.totalPrice.toLocaleString()}</p>
                      <p class="text-[11px] text-gray-400 font-medium mt-0.5">Total charter price</p>
                    </div>
                  </div>

                  <!-- Specs row -->
                  <div class="flex flex-wrap gap-4 text-[12px] text-gray-500 font-medium mb-4">
                    <span class="flex items-center gap-1.5"><Users size={13} /> {plane.capacity} seats</span>
                    <span class="flex items-center gap-1.5"><MapPin size={13} /> {plane.baseCity}</span>
                    <span class="flex items-center gap-1.5"><Building2 size={13} /> {plane.companyName}</span>
                    <span class="flex items-center gap-1.5"><Clock size={13} /> {plane.flightDurationHours.toFixed(1)}h est. flight</span>
                  </div>

                  <!-- Pricing breakdown pill -->
                  <div class="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 grid grid-cols-3 gap-4 text-[12px]">
                    <div>
                      <span class="text-gray-400 block mb-0.5">Per hour</span>
                      <span class="font-bold text-black">${plane.pricePerHour.toLocaleString()}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 block mb-0.5">Repositioning</span>
                      <span class="font-bold text-black">{plane.repositioningCost > 0 ? `$${plane.repositioningCost.toLocaleString()}` : 'Included'}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 block mb-0.5">Duration</span>
                      <span class="font-bold text-black">{plane.flightDurationHours.toFixed(1)} hrs</span>
                    </div>
                  </div>
                </div>

                <!-- Book CTA -->
                <button
                  onclick={() => selectAircraft(plane)}
                  class="flex items-center justify-center gap-2 w-full py-3.5 bg-black text-white text-[13px] font-bold rounded-xl hover:bg-gray-900 transition-colors"
                >
                  <CreditCard size={15} />
                  Book This Aircraft
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}

  </div>
</main>
