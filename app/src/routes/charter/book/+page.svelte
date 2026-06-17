<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { 
    ChevronLeft, Plane, MapPin, Users, Clock, Building2, CreditCard, 
    ShieldCheck, AlertCircle, Check, Plus, Trash2, ArrowRight
  } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  // Parse URL params
  const q = $derived(page.url.searchParams);

  const aircraft = $derived({
    id: Number(q.get('aircraftId') || 1),
    name: q.get('aircraftName') || 'Gulfstream G650',
    model: q.get('aircraftModel') || 'Ultra Long Range Jet',
    capacity: Number(q.get('capacity') || 14),
    companyName: q.get('company') || 'AirCharters',
    imageUrl: q.get('imageUrl') || 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=800&q=80',
    pricePerHour: Number(q.get('pricePerHour') || 8500),
    repositioningCost: Number(q.get('repositioningCost') || 0),
    flightDurationHours: Number(q.get('flightDurationHours') || 4.5),
    totalPrice: Number(q.get('totalPrice') || 41450),
  });

  const searchData = $derived({
    from: q.get('from') || 'Origin',
    to: q.get('to') || 'Destination',
    date: q.get('date') || '',
    returnDate: q.get('returnDate') || '',
    passengers: Number(q.get('passengers') || 1),
    tripType: q.get('tripType') || 'oneway',
  });

  // Stops
  let stops = $state<Array<{ name: string; order: number }>>([]);
  let newStopName = $state('');
  let showStopForm = $state(false);

  function addStop() {
    if (!newStopName.trim()) return;
    stops.push({ name: newStopName.trim(), order: stops.length + 1 });
    newStopName = '';
    showStopForm = false;
  }

  function removeStop(idx: number) {
    stops.splice(idx, 1);
    stops.forEach((s, i) => (s.order = i + 1));
  }

  // Special requests
  let specialRequests = $state('');
  let agreeTerms = $state(false);
  let paymentMethod = $state<'card' | 'wire'>('card');

  // Submission
  let isSubmitting = $state(false);
  let errorMessage = $state('');

  // Pricing
  const feesAndTaxes = $derived(aircraft.totalPrice * 0.038);
  const grandTotal = $derived(aircraft.totalPrice + feesAndTaxes);

  function getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (typeof localStorage !== 'undefined') {
      const jwt = localStorage.getItem('airlogix_jwt');
      if (jwt) headers.Authorization = `Bearer ${jwt}`;
    }
    return headers;
  }

  async function confirmBooking() {
    if (!agreeTerms) {
      errorMessage = 'Please agree to the Terms and Conditions to continue.';
      return;
    }
    isSubmitting = true;
    errorMessage = '';

    try {
      const payload = {
        aircraftId: aircraft.id,
        origin: searchData.from,
        destination: searchData.to,
        departureDateTime: searchData.date ? new Date(searchData.date).toISOString() : new Date().toISOString(),
        returnDateTime: searchData.returnDate ? new Date(searchData.returnDate).toISOString() : null,
        passengerCount: searchData.passengers,
        totalPrice: grandTotal,
        pricePerHour: aircraft.pricePerHour,
        repositioningCost: aircraft.repositioningCost,
        tripType: searchData.tripType,
        specialRequests: specialRequests.trim() || null,
        stops: stops.length > 0 ? stops.map(s => ({ stopName: s.name, stopOrder: s.order })) : null,
      };

      const res = await fetch(`${BASE_URL}/direct-charter/book`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || 'Failed to create charter booking.');
      }

      const booking = result.data?.booking || result.data;
      const referenceNumber = booking?.referenceNumber;

      if (!referenceNumber) throw new Error('Booking created but reference number missing.');

      goto(`/booking/${referenceNumber}/success`);
    } catch (err: any) {
      console.error(err);
      errorMessage = err.message || 'Something went wrong. Please try again.';
    } finally {
      isSubmitting = false;
    }
  }

  const formattedDate = $derived(
    searchData.date
      ? new Date(searchData.date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })
      : '—'
  );
  const formattedReturn = $derived(
    searchData.returnDate
      ? new Date(searchData.returnDate).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })
      : null
  );
</script>

<svelte:head>
  <title>Confirm Charter Booking — {aircraft.name} | {appConfig.name}</title>
</svelte:head>

<main class="min-h-screen bg-[#FAFBFE] py-10 px-6 sm:px-8">
  <div class="mx-auto max-w-[1100px]">

    <!-- Back -->
    <button onclick={() => history.back()} class="flex items-center gap-1.5 text-[12px] font-semibold text-gray-400 hover:text-black mb-8 transition-colors">
      <ChevronLeft size={14} /> Back to Results
    </button>

    <div class="mb-8">
      <h1 class="text-[28px] font-extrabold text-black tracking-tight leading-tight">Confirm Booking</h1>
      <p class="text-[13.5px] text-gray-400 font-medium mt-1">Review your flight details and complete the booking.</p>
    </div>

    {#if errorMessage}
      <div class="mb-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-5 py-4 flex items-center gap-3 text-[13px] font-semibold">
        <AlertCircle size={18} class="shrink-0" />
        {errorMessage}
      </div>
    {/if}

    <div class="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">

      <!-- LEFT COLUMN -->
      <div class="space-y-6">

        <!-- Flight Summary -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 class="text-[13px] font-extrabold text-black uppercase tracking-wider mb-5 pb-3 border-b border-gray-100">Flight Summary</h2>

          <!-- Route display -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <div class="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4">
              <div class="w-9 h-9 rounded-lg bg-black flex items-center justify-center shrink-0">
                <Plane size={16} class="text-white rotate-[-45deg]" />
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">From</span>
                <p class="text-[14px] font-extrabold text-black leading-tight">{searchData.from}</p>
              </div>
            </div>
            <div class="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4">
              <div class="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                <Plane size={16} class="text-gray-500 rotate-[45deg]" />
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">To</span>
                <p class="text-[14px] font-extrabold text-black leading-tight">{searchData.to}</p>
              </div>
            </div>
          </div>

          <!-- Date / return / passengers -->
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-gray-50 border border-gray-100 rounded-xl p-3">
              <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Departure</span>
              <span class="text-[12.5px] font-bold text-black leading-tight">{formattedDate}</span>
            </div>
            {#if formattedReturn}
              <div class="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Return</span>
                <span class="text-[12.5px] font-bold text-black leading-tight">{formattedReturn}</span>
              </div>
            {:else}
              <div class="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Trip Type</span>
                <span class="text-[12.5px] font-bold text-black">One Way</span>
              </div>
            {/if}
            <div class="bg-gray-50 border border-gray-100 rounded-xl p-3">
              <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Passengers</span>
              <span class="text-[12.5px] font-bold text-black">{searchData.passengers}</span>
            </div>
          </div>
        </div>

        <!-- Aircraft Details -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 class="text-[13px] font-extrabold text-black uppercase tracking-wider mb-5 pb-3 border-b border-gray-100">Aircraft Details</h2>
          <div class="flex gap-4 items-start">
            <div class="w-20 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('{aircraft.imageUrl}')"></div>
            </div>
            <div>
              <h3 class="text-[16px] font-extrabold text-black">{aircraft.name}</h3>
              <p class="text-[12px] text-gray-500 font-medium">{aircraft.model}</p>
              <div class="flex flex-wrap gap-3 mt-2 text-[12px] text-gray-500">
                <span class="flex items-center gap-1"><Users size={12} /> {aircraft.capacity} seats</span>
                <span class="flex items-center gap-1"><Building2 size={12} /> {aircraft.companyName}</span>
                <span class="flex items-center gap-1"><Clock size={12} /> {aircraft.flightDurationHours.toFixed(1)}h flight</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stops Section -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div class="flex items-center justify-between mb-5 pb-3 border-b border-gray-100">
            <h2 class="text-[13px] font-extrabold text-black uppercase tracking-wider">Stops / Waypoints</h2>
            <button
              onclick={() => showStopForm = !showStopForm}
              class="flex items-center gap-1.5 text-[12px] font-bold text-gray-500 hover:text-black transition-colors"
            >
              <Plus size={14} /> Add Stop
            </button>
          </div>

          {#if stops.length === 0 && !showStopForm}
            <p class="text-[12.5px] text-gray-400 text-center py-3">No additional stops. Direct flight.</p>
          {/if}

          {#if stops.length > 0}
            <div class="space-y-2 mb-4">
              {#each stops as stop, i}
                <div class="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                  <div class="flex items-center gap-3">
                    <span class="w-6 h-6 rounded-full bg-black text-white text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <span class="text-[13px] font-semibold text-black">{stop.name}</span>
                  </div>
                  <button onclick={() => removeStop(i)} class="text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              {/each}
            </div>
          {/if}

          {#if showStopForm}
            <div class="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
              <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Stop Location</label>
              <input
                type="text"
                bind:value={newStopName}
                placeholder="e.g. Addis Ababa, Ethiopia"
                class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-[13px] focus:outline-none focus:border-black"
              />
              <div class="flex gap-2">
                <button onclick={addStop} class="flex-1 py-2 bg-black text-white text-[12px] font-bold rounded-lg hover:bg-gray-800 transition-colors">
                  Add Stop
                </button>
                <button onclick={() => { showStopForm = false; newStopName = ''; }} class="px-4 py-2 border border-gray-200 text-[12px] font-bold rounded-lg hover:border-gray-400 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          {/if}
        </div>

        <!-- Special Requests -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 class="text-[13px] font-extrabold text-black uppercase tracking-wider mb-5 pb-3 border-b border-gray-100">Special Requests</h2>
          <textarea
            bind:value={specialRequests}
            placeholder="e.g. Catering preferences, accessibility requirements, specific pickup instructions..."
            class="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-[13px] text-black focus:outline-none focus:border-black h-24 resize-none"
          ></textarea>
        </div>

        <!-- Payment Method -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 class="text-[13px] font-extrabold text-black uppercase tracking-wider mb-5 pb-3 border-b border-gray-100">Payment Method</h2>
          <div class="grid grid-cols-2 gap-3 mb-5">
            <label class="flex items-center gap-3 border-2 rounded-xl p-4 cursor-pointer transition-all {paymentMethod === 'card' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}">
              <input type="radio" name="pm" value="card" bind:group={paymentMethod} class="sr-only" />
              <CreditCard size={18} class="text-gray-600 shrink-0" />
              <div>
                <span class="text-[13px] font-bold text-black block">Card Payment</span>
                <span class="text-[11px] text-gray-400">Visa, Mastercard, Amex</span>
              </div>
              {#if paymentMethod === 'card'}
                <Check size={14} class="text-black ml-auto shrink-0" />
              {/if}
            </label>
            <label class="flex items-center gap-3 border-2 rounded-xl p-4 cursor-pointer transition-all {paymentMethod === 'wire' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}">
              <input type="radio" name="pm" value="wire" bind:group={paymentMethod} class="sr-only" />
              <ShieldCheck size={18} class="text-gray-600 shrink-0" />
              <div>
                <span class="text-[13px] font-bold text-black block">Wire Transfer</span>
                <span class="text-[11px] text-gray-400">Pay within 8 hrs</span>
              </div>
              {#if paymentMethod === 'wire'}
                <Check size={14} class="text-black ml-auto shrink-0" />
              {/if}
            </label>
          </div>

          {#if paymentMethod === 'wire'}
            <div class="bg-gray-50 border border-gray-100 rounded-xl p-4 text-[12.5px] text-gray-500 leading-relaxed">
              Wire transfer instructions will be sent to your registered email upon booking confirmation. Payment must be received within 8 hours.
            </div>
          {/if}

          <!-- Terms -->
          <label class="flex items-start gap-3 mt-5 cursor-pointer select-none">
            <input type="checkbox" bind:checked={agreeTerms} class="mt-0.5 h-4 w-4 accent-black shrink-0 rounded" />
            <span class="text-[12.5px] text-gray-500 leading-relaxed">
              I confirm that all information is correct and I agree to the
              <a href="/terms" target="_blank" class="font-bold text-black underline">Terms of Service</a> and
              <a href="/privacy" target="_blank" class="font-bold text-black underline">Privacy Policy</a>.
            </span>
          </label>
        </div>

        <!-- Mobile-only CTA -->
        <div class="lg:hidden">
          <button
            onclick={confirmBooking}
            disabled={isSubmitting}
            class="w-full py-4 bg-black text-white text-[14px] font-extrabold rounded-xl hover:bg-gray-900 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-300"
          >
            {#if isSubmitting}
              <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            {:else}
              <ShieldCheck size={16} />
              Confirm Charter Booking
            {/if}
          </button>
        </div>

      </div>

      <!-- RIGHT SIDEBAR -->
      <div class="lg:sticky lg:top-24 space-y-4">

        <!-- Price summary -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 class="text-[13px] font-extrabold text-black uppercase tracking-wider mb-5 pb-3 border-b border-gray-100">Pricing Breakdown</h3>

          <div class="flex items-start gap-3 mb-5">
            <div class="w-14 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('{aircraft.imageUrl}')"></div>
            </div>
            <div>
              <p class="text-[13px] font-extrabold text-black">{aircraft.name}</p>
              <p class="text-[11px] text-gray-400">{searchData.from} → {searchData.to}</p>
            </div>
          </div>

          <div class="space-y-2.5 text-[12.5px] text-gray-500 font-medium mb-4">
            <div class="flex justify-between">
              <span>Price per hour</span>
              <span class="text-black font-semibold">${aircraft.pricePerHour.toLocaleString()}</span>
            </div>
            <div class="flex justify-between">
              <span>Duration ({aircraft.flightDurationHours.toFixed(1)}h)</span>
              <span class="text-black font-semibold">${(aircraft.pricePerHour * aircraft.flightDurationHours).toLocaleString()}</span>
            </div>
            {#if aircraft.repositioningCost > 0}
              <div class="flex justify-between">
                <span>Repositioning</span>
                <span class="text-black font-semibold">${aircraft.repositioningCost.toLocaleString()}</span>
              </div>
            {/if}
            <div class="flex justify-between">
              <span>Fees & Taxes (3.8%)</span>
              <span class="text-black font-semibold">${feesAndTaxes.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div class="flex justify-between items-baseline pt-3 border-t border-gray-100 text-black font-extrabold">
              <span class="text-[14px]">Total (USD)</span>
              <span class="text-[22px]">${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <!-- Desktop CTA -->
          <button
            onclick={confirmBooking}
            disabled={isSubmitting}
            class="hidden lg:flex w-full py-4 bg-black text-white text-[13.5px] font-extrabold rounded-xl hover:bg-gray-900 transition-colors items-center justify-center gap-2 disabled:bg-gray-300"
          >
            {#if isSubmitting}
              <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            {:else}
              <ShieldCheck size={15} />
              Confirm Charter Booking
            {/if}
          </button>

          <p class="text-[11px] text-gray-400 text-center mt-3 leading-relaxed">
            You'll only be charged once booking is confirmed by our team.
          </p>
        </div>

        <!-- Important info -->
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3 text-[12px] text-gray-500">
          <h4 class="text-[11px] font-bold uppercase tracking-wider text-gray-400">Important Information</h4>
          <div>
            <p class="font-bold text-black mb-0.5">Cancellation Policy</p>
            <p>Direct charter bookings are subject to operator cancellation terms. Review before confirming.</p>
          </div>
          <div class="pt-2 border-t border-gray-100">
            <p class="font-bold text-black mb-0.5">Slot Availability</p>
            <p>Aircraft slots are provisional until payment is confirmed. Submit promptly to secure your booking.</p>
          </div>
          <div class="pt-2 border-t border-gray-100">
            <p class="font-bold text-black mb-0.5">Booking Subject to Approval</p>
            <p>All direct charter bookings are confirmed by our operations team within 2 hours.</p>
          </div>
        </div>

      </div>
    </div>
  </div>
</main>
