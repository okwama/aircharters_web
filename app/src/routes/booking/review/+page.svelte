<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { 
    Plane, ChevronLeft, User, Users, Plus, ShieldCheck, CreditCard, Landmark, 
    ArrowRight, Info, Compass, Sparkles, Check, Trash2, Calendar, Clock, DollarSign,
    AlertCircle, PlaneTakeoff, PlaneLanding, CircleDot
  } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  let dealId = $derived(page.url.searchParams.get('dealId') || '1');

  let selectedDeal = $state<any>(null);
  let isLoading = $state(true);
  let errorMessage = $state('');

  // Form states
  let onboardDining = $state(false);
  let transportation = $state(false);
  let paymentMethod = $state('card'); // 'card' or 'wire'
  let agreeTerms = $state(false);
  let isSubmitting = $state(false);

  // Dynamic Passenger Input State
  let showPassengerForm = $state(false);
  let passengers = $state<Array<{ firstName: string; lastName: string; age: number; nationality: string; idPassportNumber: string }>>([]);
  
  // Temporary fields for adding a passenger
  let newFirstName = $state('');
  let newLastName = $state('');
  let newAge = $state(25);
  let newNationality = $state('');
  let newPassportNumber = $state('');

  // Computed pricing details
  const price = $derived(selectedDeal?.pricePerSeat || selectedDeal?.price || 55000);
  const feesAndTaxes = $derived(price * 0.038); // 3.8% standard fees
  const totalAmount = $derived(price + feesAndTaxes);

  function getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (typeof localStorage !== 'undefined') {
      const jwt = localStorage.getItem('airlogix_jwt');
      if (jwt) {
        headers.Authorization = `Bearer ${jwt}`;
      }
    }
    return headers;
  }

  async function loadDealDetails() {
    isLoading = true;
    errorMessage = '';
    try {
      const response = await fetch(`${BASE_URL}/charter-deals/${dealId}`, {
        headers: getAuthHeaders()
      });
      const result = await response.json();
      if (result.success && result.data) {
        const deal = result.data;
        selectedDeal = {
          id: deal.id,
          departure: deal.originName || deal.origin || 'Unknown Location',
          destination: deal.destinationName || deal.destination || 'Unknown Location',
          departureCode: deal.originName?.split(',')[1]?.trim() || deal.origin || 'OCC',
          destinationCode: deal.destinationName?.split(',')[1]?.trim() || deal.destination || 'YYZ',
          capacity: deal.aircraftCapacity || 12,
          date: deal.date 
            ? new Date(deal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) 
            : 'Jul. 13, 10:00',
          duration: deal.duration || '2h 30m',
          price: deal.pricePerSeat || deal.price || 55000,
          aircraftType: deal.aircraftType || deal.aircraftName || 'Gulfstream G650',
          imageUrl: deal.aircraftImages?.[0] || 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80',
          amenities: deal.amenities || []
        };
      } else {
        useMocks();
      }
    } catch (e) {
      console.warn("Failed to fetch deal from API, using fallback mocks", e);
      useMocks();
    } finally {
      isLoading = false;
    }
  }

  function useMocks() {
    const mocks = [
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
        imageUrl: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80',
        amenities: [{ name: 'WiFi' }, { name: 'Cabin Crew' }]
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
        imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
        amenities: [{ name: 'WiFi' }, { name: 'Lavatory' }]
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
        imageUrl: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=600&q=80',
        amenities: [{ name: 'WiFi' }, { name: 'Pets Allowed' }]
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
        imageUrl: 'https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=600&q=80',
        amenities: [{ name: 'WiFi' }]
      }
    ];
    selectedDeal = mocks.find(d => d.id === dealId) || mocks[0];
  }

  function addPassenger() {
    if (!newFirstName || !newLastName) {
      alert("Please provide at least a first name and last name.");
      return;
    }
    passengers.push({
      firstName: newFirstName,
      lastName: newLastName,
      age: Number(newAge),
      nationality: newNationality || 'Unknown',
      idPassportNumber: newPassportNumber || 'N/A'
    });
    // Reset fields
    newFirstName = '';
    newLastName = '';
    newAge = 25;
    newNationality = '';
    newPassportNumber = '';
    showPassengerForm = false;
  }

  function removePassenger(index: number) {
    passengers.splice(index, 1);
  }

  async function executePayment() {
    if (!agreeTerms) {
      alert("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }
    isSubmitting = true;
    errorMessage = '';

    try {
      // 1. Submit Booking Request
      const bookingPayload = {
        dealId: Number(dealId),
        totalPrice: totalAmount,
        onboardDining: onboardDining,
        specialRequirements: transportation ? "Ground transportation required" : "",
        passengers: passengers
      };

      const bookingResponse = await fetch(`${BASE_URL}/bookings`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(bookingPayload)
      });

      const bookingResult = await bookingResponse.json();
      if (!bookingResponse.ok || !bookingResult.success) {
        throw new Error(bookingResult.message || 'Failed to create booking request');
      }

      const booking = bookingResult.data?.booking || bookingResult.data;
      const bookingId = booking?.id;
      const referenceNumber = booking?.referenceNumber;

      if (!bookingId || !referenceNumber) {
        throw new Error('Booking response was missing reference identifiers.');
      }

      // 2. Process / Confirm Payment
      // For Card payments, we call complete-payment or process-payment to mark the booking as PAID/CONFIRMED
      const paymentPayload = {
        paymentTransactionId: `TXN-${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
        paymentMethod: paymentMethod === 'card' ? 'card' : 'bank_transfer',
        amount: totalAmount
      };

      const paymentResponse = await fetch(`${BASE_URL}/bookings/${bookingId}/process-payment`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(paymentPayload)
      });

      const paymentResult = await paymentResponse.json();
      if (!paymentResponse.ok) {
        throw new Error(paymentResult.message || 'Payment processing failed');
      }

      // 3. Redirect to the success screen with reference number
      goto(`/booking/${referenceNumber}/success`);
    } catch (err: any) {
      console.error(err);
      errorMessage = err.message || 'Something went wrong during the booking process. Please try again.';
    } finally {
      isSubmitting = false;
    }
  }

  onMount(() => {
    loadDealDetails();
  });
</script>

<svelte:head>
  <title>Review trip | AirCharters</title>
</svelte:head>

<main class="min-h-screen bg-white py-12 px-6 sm:px-8">
  <div class="mx-auto max-w-[1200px]">
    
    <!-- Back arrow -->
    <button onclick={() => history.back()} class="flex items-center gap-1.5 text-[13px] font-semibold text-gray-500 hover:text-black mb-6 transition-colors">
      <ChevronLeft size={16} /> Back
    </button>

    <!-- Page Title -->
    <div class="mb-10 text-left">
      <h1 class="text-[32px] font-extrabold text-black leading-tight tracking-tight">Review trip</h1>
      <p class="text-gray-400 text-[14px] font-medium mt-1">Please confirm your flight details below.</p>
    </div>

    {#if isLoading}
      <div class="flex flex-col items-center justify-center py-20">
        <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-black mb-4"></div>
        <p class="text-gray-400 text-[14px] font-medium">Fetching details from API...</p>
      </div>
    {:else if selectedDeal}
      <!-- Main Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-12 items-start">
        
        <!-- Left Column Details -->
        <div class="space-y-10">
          
          {#if errorMessage}
            <div class="bg-red-50 border border-red-100 rounded-xl p-4 text-[13px] text-red-600 font-semibold flex items-center gap-2">
              <AlertCircle size={15} class="shrink-0" />
              {errorMessage}
            </div>
          {/if}

          <!-- Flight details block -->
          <div>
            <h2 class="text-[16px] font-bold text-black uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Flight details</h2>
            <div class="space-y-6">
              <!-- Jet Details Row -->
              <div class="flex items-start gap-4">
                <div class="h-14 w-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                  <div class="w-full h-full bg-cover bg-center" style="background-image: url('{selectedDeal.imageUrl}')"></div>
                </div>
                <div>
                  <h4 class="text-[15px] font-bold text-black leading-snug">{selectedDeal.aircraftType}</h4>
                  <p class="text-[12px] text-gray-400 font-medium mt-0.5">{selectedDeal.capacity} seater • Private Jet</p>
                </div>
              </div>

              <!-- Departure Row -->
              <div class="flex items-start gap-4 border-t border-gray-50 pt-4">
                <div class="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-gray-50 text-black shrink-0">
                  <PlaneTakeoff size={14} />
                </div>
                <div>
                  <p class="text-[14px] font-bold text-black">Departure</p>
                  <p class="text-[13px] text-gray-800 font-semibold mt-0.5">{selectedDeal.date}</p>
                  <p class="text-[12px] text-gray-400 font-medium">{selectedDeal.departure} ({selectedDeal.departureCode})</p>
                </div>
              </div>

              <!-- Arrival Row -->
              <div class="flex items-start gap-4 border-t border-gray-50 pt-4">
                <div class="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-gray-50 text-black shrink-0">
                  <PlaneLanding size={14} />
                </div>
                <div>
                  <p class="text-[14px] font-bold text-black">Arrival</p>
                  <p class="text-[13px] text-gray-800 font-semibold mt-0.5">{selectedDeal.date} (Est. + {selectedDeal.duration})</p>
                  <p class="text-[12px] text-gray-400 font-medium">{selectedDeal.destination} ({selectedDeal.destinationCode})</p>
                </div>
              </div>

              <!-- Direct flight hint -->
              <div class="flex items-center gap-3 border-t border-gray-50 pt-4 text-[13px] font-medium text-gray-600">
                <div class="h-5 w-5 rounded-full bg-gray-50 flex items-center justify-center text-black shrink-0"><CircleDot size={12} /></div>
                <span><strong>Direct flight</strong> — Your trip from {selectedDeal.departureCode} to {selectedDeal.destinationCode} is non-stop.</span>
              </div>

              <!-- Private flight indicator -->
              <div class="flex items-center gap-3 border-t border-gray-50 pt-4 text-[13px] font-medium text-gray-600">
                <div class="h-5 w-5 rounded-full bg-gray-50 flex items-center justify-center shrink-0"><User size={12} /></div>
                <span><strong>Have the aircraft to yourself</strong> — Private flight ({selectedDeal.capacity} seats).</span>
              </div>
            </div>
          </div>

          <!-- Travellers block -->
          <div>
            <h2 class="text-[16px] font-bold text-black uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Travellers</h2>
            <p class="text-[13px] text-gray-400 mb-4 font-medium">Please provide the traveller details required.</p>
            
            <!-- List of Added Passengers -->
            {#if passengers.length > 0}
              <div class="mb-4 space-y-2">
                {#each passengers as passenger, index}
                  <div class="flex items-center justify-between p-3.5 border border-gray-100 rounded-xl bg-gray-50/50 text-[13px]">
                    <div class="flex items-center gap-2.5">
                      <span class="font-bold text-black">{index + 1}.</span>
                      <div>
                        <span class="font-bold text-black">{passenger.firstName} {passenger.lastName}</span>
                        <span class="text-gray-400 ml-1.5">({passenger.age} yrs · {passenger.nationality})</span>
                      </div>
                    </div>
                    <button 
                      onclick={() => removePassenger(index)}
                      class="text-gray-400 hover:text-red-500 transition-colors"
                      aria-label="Remove passenger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                {/each}
              </div>
            {/if}

            <div class="space-y-3">
              <!-- Add Passenger Toggle Button -->
              <button 
                onclick={() => showPassengerForm = !showPassengerForm} 
                class="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-black transition-colors text-left text-[14px] font-semibold"
              >
                <span class="flex items-center gap-3"><User size={15} /> Add Passenger Details</span>
                <span class="text-[13px] text-[#0B7D6B] font-bold">
                  {showPassengerForm ? 'Close form' : '+ Add new'}
                </span>
              </button>

              <!-- Inline Add Passenger Form -->
              {#if showPassengerForm}
                <div class="border border-gray-200 rounded-xl p-5 space-y-4 bg-gray-50/40">
                  <h4 class="text-[13px] font-bold text-black uppercase tracking-wider">Passenger Info</h4>
                  <div class="grid grid-cols-2 gap-3">
                    <input 
                      type="text" 
                      placeholder="First Name" 
                      bind:value={newFirstName} 
                      class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black" 
                    />
                    <input 
                      type="text" 
                      placeholder="Last Name" 
                      bind:value={newLastName} 
                      class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black" 
                    />
                  </div>
                  <div class="grid grid-cols-3 gap-3">
                    <input 
                      type="number" 
                      placeholder="Age" 
                      bind:value={newAge} 
                      class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black" 
                    />
                    <input 
                      type="text" 
                      placeholder="Nationality" 
                      bind:value={newNationality} 
                      class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black" 
                    />
                    <input 
                      type="text" 
                      placeholder="Passport Number" 
                      bind:value={newPassportNumber} 
                      class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-black" 
                    />
                  </div>
                  <button 
                    onclick={addPassenger}
                    class="w-full py-2 bg-black text-white text-[12px] font-bold rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Add Passenger to Flight
                  </button>
                </div>
              {/if}
            </div>
          </div>

          <!-- Special requests block -->
          <div>
            <h2 class="text-[16px] font-bold text-black uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Special requests</h2>
            <p class="text-[13px] text-gray-400 mb-4 font-medium">Requests will be of additional charge.</p>

            <div class="space-y-4">
              <!-- Dining Toggle -->
              <div class="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                <div class="text-left">
                  <h4 class="text-[14px] font-bold text-black">Onboard dining</h4>
                  <p class="text-[12px] text-gray-400 font-medium">Our team will reach out so we can provide a tailored dining experience</p>
                </div>
                <button 
                  onclick={() => onboardDining = !onboardDining} 
                  class="w-11 h-6 rounded-full transition-colors relative focus:outline-none"
                  class:bg-black={onboardDining}
                  class:bg-gray-200={!onboardDining}
                  aria-label="Toggle onboard dining"
                >
                  <div class="w-4 h-4 rounded-full bg-white absolute top-1 transition-transform" class:translate-x-6={onboardDining} class:translate-x-1={!onboardDining}></div>
                </button>
              </div>

              <!-- Transportation Toggle -->
              <div class="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                <div class="text-left">
                  <h4 class="text-[14px] font-bold text-black">Transportation</h4>
                  <p class="text-[12px] text-gray-400 font-medium">We will arrange for transportation throughout your journey to ensure a seamless experience</p>
                </div>
                <button 
                  onclick={() => transportation = !transportation} 
                  class="w-11 h-6 rounded-full transition-colors relative focus:outline-none"
                  class:bg-black={transportation}
                  class:bg-gray-200={!transportation}
                  aria-label="Toggle transportation"
                >
                  <div class="w-4 h-4 rounded-full bg-white absolute top-1 transition-transform" class:translate-x-6={transportation} class:translate-x-1={!transportation}></div>
                </button>
              </div>
            </div>
          </div>

          <!-- Important Information block -->
          <div class="space-y-6">
            <h2 class="text-[16px] font-bold text-black uppercase tracking-wider border-b border-gray-100 pb-2">Important information</h2>
            
            <div class="space-y-4 text-[13px] text-gray-500 font-medium">
              <div>
                <h4 class="text-black font-bold mb-1">Cancellation policy</h4>
                <p>Empty leg deals are non-refundable.</p>
              </div>
              
              <div class="flex items-center justify-between border-t border-gray-100 pt-3">
                <span class="text-black font-bold">Terms & Conditions</span>
                <span class="text-gray-400">›</span>
              </div>

              <div class="border-t border-gray-100 pt-3">
                <h4 class="text-black font-bold mb-1">About empty leg deals</h4>
                <p>Empty leg deals are made possible because they are repositioning flights for the aircraft. As such, they are subject to last minute changes and/or cancellation.</p>
              </div>

              <div class="border-t border-gray-100 pt-3">
                <h4 class="text-black font-bold mb-1">Booking subject to approval</h4>
                <p>This trip is subject to confirmation by our team.</p>
              </div>
            </div>
          </div>

          <!-- Choose how to pay block -->
          <div>
            <h2 class="text-[16px] font-bold text-black uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Choose how to pay</h2>
            
            <div class="grid grid-cols-2 gap-4">
              <button 
                onclick={() => paymentMethod = 'card'}
                class="border-2 rounded-xl p-4 flex items-center gap-3 font-bold text-[14px] justify-center transition-all"
                class:border-black={paymentMethod === 'card'}
                class:border-gray-200={paymentMethod !== 'card'}
              >
                <CreditCard size={16} /> Credit Card
              </button>

              <button 
                onclick={() => paymentMethod = 'wire'}
                class="border-2 rounded-xl p-4 flex items-center gap-3 font-bold text-[14px] justify-center transition-all"
                class:border-black={paymentMethod === 'wire'}
                class:border-gray-200={paymentMethod !== 'wire'}
              >
                <Landmark size={16} /> Wire Transfer
              </button>
            </div>
          </div>

          <!-- Payment inputs Card -->
          <div class="border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 class="text-[15px] font-bold text-black">Payment details</h3>
            
            {#if paymentMethod === 'card'}
              <div class="space-y-3">
                <input type="text" placeholder="Card number" class="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-black" />
                <div class="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="MM/YY" class="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-black" />
                  <input type="text" placeholder="CVC" class="w-full bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-black" />
                </div>
              </div>
            {:else}
              <div class="bg-gray-50 rounded-xl p-4 text-[13px] text-gray-500 leading-relaxed">
                Wire transfer: By selecting the wire transfer option, you agree to a hold on your card for the full booking amount and commit to paying by wire transfer within 8 hours of flight confirmation. Instructions on how to pay by wire transfer will be sent to your key email. Once the wire payment is received, the hold on your card will be released.
              </div>
            {/if}

            <!-- Terms acceptance -->
            <div class="flex items-start gap-3 pt-2">
              <input type="checkbox" id="terms" bind:checked={agreeTerms} class="mt-1 accent-black h-4 w-4 shrink-0 rounded cursor-pointer" />
              <label for="terms" class="text-[12px] text-gray-500 font-medium cursor-pointer">
                I agree to the <span class="underline text-black font-semibold">terms of use</span> and <span class="underline text-black font-semibold">privacy policy</span>
              </label>
            </div>
          </div>

          <!-- Request button -->
          <button 
            onclick={executePayment} 
            disabled={isSubmitting} 
            class="w-full py-4 bg-black text-white font-bold text-[14px] rounded-xl hover:bg-gray-800 transition-colors focus:outline-none flex items-center justify-center gap-2"
          >
            {#if isSubmitting}
              <div class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
              <span>Processing Booking...</span>
            {:else}
              <span>Request and Pay</span>
            {/if}
          </button>

        </div>

        <!-- Right Column Sidebar (Pricing breakdown) -->
        <aside class="space-y-4 lg:sticky lg:top-24">
          <div class="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 class="text-[15px] font-extrabold text-black uppercase tracking-wider mb-4 pb-2 border-b border-gray-50">Pricing breakdown</h3>
            
            <div class="space-y-4 text-[13px] font-semibold text-gray-700">
              <!-- Route code -->
              <div class="flex justify-between items-center text-[14px] font-bold text-black">
                <span>{selectedDeal.departureCode} → {selectedDeal.destinationCode}</span>
                <span class="text-[#0B7D6B] bg-[#E0F2F1] px-2 py-0.5 rounded text-[11px]">Private</span>
              </div>

              <!-- Price -->
              <div class="flex justify-between items-center mt-3">
                <span class="text-gray-400 font-medium">Aircraft rate</span>
                <span class="text-black font-bold">US${price.toLocaleString()}</span>
              </div>

              <!-- Fees -->
              <div class="flex justify-between items-center">
                <span class="text-gray-400 font-medium">Fees & Taxes</span>
                <span class="text-black font-bold">US${feesAndTaxes.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>

              <!-- Total -->
              <div class="flex justify-between items-center pt-3 border-t border-gray-100 text-[15px] font-bold text-black">
                <span>Total USD</span>
                <span class="text-[18px] font-extrabold">US${totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>

              <div class="bg-gray-50 rounded-xl p-3 text-[11px] text-gray-500 font-medium leading-relaxed mt-4">
                You will only be charged if the request is approved.
              </div>
            </div>
          </div>
        </aside>

      </div>
    {:else}
      <div class="text-center py-20">
        <p class="text-red-500 text-[15px] font-bold">Failed to load deal details.</p>
        <button onclick={loadDealDetails} class="mt-4 px-4 py-2 bg-black text-white text-[13px] font-bold rounded-xl">Retry</button>
      </div>
    {/if}
  </div>
</main>

