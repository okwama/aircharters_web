<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { 
    Compass, MapPin, Calendar, Clock, ArrowRight, ChevronLeft, User, Users, Plus, 
    Trash2, Check, ShieldCheck, HeartPulse, CreditCard, Star, AlertCircle
  } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';

  const experienceId = $derived(page.params.id);

  let experience = $state<any>(null);
  let isLoading = $state(true);
  let errorMessage = $state('');

  // Mock experiences fallback matching Experiences page
  const mockExperiences = [
    {
      id: '1',
      title: 'Serengeti Aerial Safari',
      location: 'Tanzania',
      duration: '3 days',
      price: 4800,
      category: 'Safari',
      imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      description: 'Witness the great wildebeest migration from a private charter above the Serengeti plains.',
      amenities: ['Professional Photography', 'Expert Guide', 'All-inclusive Lodging', 'First Aid Kit'],
      pickup: 'Serengeti Airstrip (SEU)',
      maxSeats: 8
    },
    {
      id: '2',
      title: 'Alps Hot Air Balloon',
      location: 'Switzerland',
      duration: '4 hours',
      price: 1200,
      category: 'Balloon',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      description: 'Drift silently over snow-capped Alpine peaks at sunrise with champagne and gourmet breakfast.',
      amenities: ['Gourmet Breakfast', 'Champagne Toast', 'Flight Certificate', 'Safety Gear'],
      pickup: 'Interlaken Heliport',
      maxSeats: 6
    },
    {
      id: '3',
      title: 'Dubai City Helicopter Tour',
      location: 'UAE',
      duration: '45 minutes',
      price: 650,
      category: 'Helicopter',
      imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
      description: "A bird's eye view of the Burj Khalifa, Palm Jumeirah, and the world's finest skyline.",
      amenities: ['Expert Audio Guide', 'Carbon Offset', 'Safety Briefing', 'Water & Snacks'],
      pickup: 'Dubai Marina Heliport',
      maxSeats: 5
    },
    {
      id: '4',
      title: 'Maldives Island Hopper',
      location: 'Maldives',
      duration: '2 days',
      price: 3400,
      category: 'Seaplane',
      imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
      description: 'Private seaplane transfers between exclusive overwater bungalow resorts.',
      amenities: ['Private Seaplane Access', 'Luggage Handling', 'Luxury Lounge Access', 'Expert Pilot'],
      pickup: 'Male International Airport (MLE)',
      maxSeats: 10
    },
    {
      id: '5',
      title: 'Northern Lights Flight',
      location: 'Iceland',
      duration: '2 hours',
      price: 900,
      category: 'Charter',
      imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=600&q=80',
      description: 'Chase the aurora borealis at altitude on a dedicated night charter above Iceland.',
      amenities: ['Aurora Forecast App', 'Hot Drinks', 'Expert Astronomer', 'Cozy blankets'],
      pickup: 'Reykjavik Airport (RKV)',
      maxSeats: 12
    },
    {
      id: '6',
      title: 'Victoria Falls Scenic Flight',
      location: 'Zimbabwe',
      duration: '30 minutes',
      price: 420,
      category: 'Helicopter',
      imageUrl: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=600&q=80',
      description: "Soar over the smoke that thunders — the world's largest waterfall from the air.",
      amenities: ['Safety Equipment', 'Certified Pilot', 'Photo Opportunities', 'Guide Booklet'],
      pickup: 'Victoria Falls Heliport',
      maxSeats: 6
    }
  ];

  // Wizard state: 'detail' | 'passengers' | 'summary'
  let currentStep = $state<'detail' | 'passengers' | 'summary'>('detail');

  // Booking parameters
  let selectedDate = $state('');
  let selectedTime = $state('10:00 AM');
  let passengerCount = $state(1);

  // Time slots matching mobile app style
  const timeSlots = ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'];

  // Form states
  let passengers = $state<Array<{ firstName: string; lastName: string; age: number; nationality: string; idPassportNumber: string }>>([
    { firstName: '', lastName: '', age: 25, nationality: '', idPassportNumber: '' }
  ]);

  let onboardDining = $state(false);
  let specialRequirements = $state('');
  let paymentMethod = $state('card'); // 'card' or 'wire'
  let agreeTerms = $state(false);
  let isSubmitting = $state(false);

  // Price calculations
  const basePrice = $derived(experience ? experience.price || 1000 : 1000);
  const subtotal = $derived(basePrice * passengerCount);
  const feesAndTaxes = $derived(subtotal * 0.038); // 3.8% standard fees
  const totalAmount = $derived(subtotal + feesAndTaxes);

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

  async function loadExperience() {
    isLoading = true;
    errorMessage = '';
    try {
      const res = await fetch(`${BASE_URL}/experiences/${experienceId}`);
      const result = await res.json();
      if (result.success && result.data) {
        const mainImage = result.data.images?.find((img: any) => img.imageSlot === 'image1')?.url || 
                          result.data.images?.[0]?.url || 
                          'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
        experience = {
          ...result.data,
          location: `${result.data.city || ''}, ${result.data.country || ''}`,
          imageUrl: mainImage,
          price: Number(result.data.total || result.data.price || 1000),
          amenities: result.data.amenities || ['Safety Equipment', 'Professional Guide', 'First Aid Kit'],
          pickup: result.data.locationName || 'Main Airport Terminal',
          maxSeats: result.data.maxSeats || 8
        };
      } else {
        useMocks();
      }
    } catch (e) {
      console.error('Error loading experience details:', e);
      useMocks();
    } finally {
      isLoading = false;
    }
  }

  function useMocks() {
    const found = mockExperiences.find(e => e.id === experienceId);
    if (found) {
      experience = found;
    } else {
      experience = mockExperiences[0];
    }
  }

  function adjustPassengerArray() {
    const currentLength = passengers.length;
    if (passengerCount > currentLength) {
      for (let i = currentLength; i < passengerCount; i++) {
        passengers.push({ firstName: '', lastName: '', age: 25, nationality: '', idPassportNumber: '' });
      }
    } else if (passengerCount < currentLength) {
      passengers = passengers.slice(0, passengerCount);
    }
  }

  function incrementPassengers() {
    if (passengerCount < (experience?.maxSeats || 10)) {
      passengerCount++;
      adjustPassengerArray();
    }
  }

  function decrementPassengers() {
    if (passengerCount > 1) {
      passengerCount--;
      adjustPassengerArray();
    }
  }

  function handleProceedToPassengers() {
    if (!selectedDate) {
      errorMessage = 'Please select a date for your experience';
      return;
    }
    errorMessage = '';
    currentStep = 'passengers';
  }

  function handleProceedToSummary() {
    // Validate passenger forms
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim() || !p.nationality.trim() || !p.idPassportNumber.trim()) {
        errorMessage = `Please complete all details for Passenger #${i + 1}`;
        return;
      }
    }
    errorMessage = '';
    currentStep = 'summary';
  }

  async function handleConfirmBooking() {
    if (!agreeTerms) {
      errorMessage = 'You must agree to the Terms of Service to book';
      return;
    }

    isSubmitting = true;
    errorMessage = '';

    try {
      // Create booking payload
      const bookingPayload = {
        experienceTemplateId: Number(experienceId),
        experienceScheduleId: 1, // Fallback schedule ID
        totalPrice: totalAmount,
        onboardDining: onboardDining,
        specialRequirements: specialRequirements,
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

      // Process payment (Simulate processes/payments matching review page)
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

      // Redirect to the success screen
      goto(`/booking/${referenceNumber}/success`);
    } catch (err: any) {
      console.error(err);
      errorMessage = err.message || 'Something went wrong during the booking process. Please try again.';
    } finally {
      isSubmitting = false;
    }
  }

  onMount(loadExperience);
</script>

<svelte:head>
  <title>Book {experience ? experience.title : 'Experience'} | {appConfig.name}</title>
</svelte:head>

<main class="min-h-screen bg-[#FAFBFE] py-12 px-6 sm:px-8">
  <div class="mx-auto max-w-[1000px]">
    
    <!-- Back to Experiences link -->
    <button onclick={() => {
      if (currentStep === 'summary') currentStep = 'passengers';
      else if (currentStep === 'passengers') currentStep = 'detail';
      else goto('/experiences');
    }} class="flex items-center gap-2 text-gray-500 hover:text-black font-semibold text-[13px] mb-8 transition-colors">
      <ChevronLeft size={16} />
      Back
    </button>

    {#if isLoading}
      <div class="flex justify-center items-center py-32">
        <svg class="animate-spin w-8 h-8 text-black" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-10" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5"/>
          <path class="opacity-80" fill="currentColor" d="M12 2a10 10 0 0 1 10 10h-2.5A7.5 7.5 0 0 0 12 4.5V2z"/>
        </svg>
      </div>
    {:else if experience}
      <!-- Wizard Progress Header -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[13px] {currentStep === 'detail' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500'}">1</div>
          <span class="text-[13px] font-bold text-gray-700 hidden sm:inline">Select Schedule</span>
        </div>
        <div class="h-px bg-gray-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[13px] {currentStep === 'passengers' ? 'bg-black text-white' : currentStep === 'summary' ? 'bg-gray-100 text-gray-500' : 'bg-gray-50 text-gray-400'}">2</div>
          <span class="text-[13px] font-bold text-gray-700 hidden sm:inline">Passenger Details</span>
        </div>
        <div class="h-px bg-gray-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[13px] {currentStep === 'summary' ? 'bg-black text-white' : 'bg-gray-50 text-gray-400'}">3</div>
          <span class="text-[13px] font-bold text-gray-700 hidden sm:inline">Checkout Summary</span>
        </div>
      </div>

      {#if errorMessage}
        <div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 mb-8 flex items-center gap-3 text-[13.5px]">
          <AlertCircle size={18} class="shrink-0" />
          <span>{errorMessage}</span>
        </div>
      {/if}

      <div class="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8">
        <!-- Main Column -->
        <div class="space-y-6">
          {#if currentStep === 'detail'}
            <!-- STEP 1: Details & Selection -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div class="h-72 bg-gray-100 relative">
                <div class="w-full h-full bg-cover bg-center" style="background-image: url('{experience.imageUrl}')"></div>
                <span class="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full text-black shadow-sm">
                  {experience.category}
                </span>
              </div>
              <div class="p-8">
                <h1 class="text-[26px] font-extrabold text-black tracking-tight leading-tight mb-2">{experience.title}</h1>
                <div class="flex flex-wrap gap-4 text-[13px] text-gray-500 font-medium mb-6">
                  <span class="flex items-center gap-1.5"><MapPin size={14} /> {experience.location}</span>
                  <span class="flex items-center gap-1.5"><Clock size={14} /> {experience.duration}</span>
                </div>
                <p class="text-[14.5px] leading-relaxed text-gray-600 mb-8">{experience.description}</p>
                
                <h3 class="text-[15px] font-bold text-black mb-4">What's Included</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {#each experience.amenities as amenity}
                    <div class="flex items-center gap-2 text-[13px] text-gray-600">
                      <div class="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Check size={11} strokeWidth={3} />
                      </div>
                      <span>{amenity}</span>
                    </div>
                  {/each}
                </div>
              </div>
            </div>

            <!-- Date & Time Selector Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <h3 class="text-[16px] font-extrabold text-black mb-6">Select Date & Time</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Preferred Date</label>
                  <input type="date" bind:value={selectedDate} min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                </div>
                <div>
                  <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Available Slot</label>
                  <div class="grid grid-cols-2 gap-2">
                    {#each timeSlots as slot}
                      <button 
                        onclick={() => selectedTime = slot}
                        class="border rounded-lg py-2.5 text-[12.5px] font-bold transition-all {selectedTime === slot ? 'bg-black border-black text-white' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400'}"
                      >
                        {slot}
                      </button>
                    {/each}
                  </div>
                </div>
              </div>
            </div>

            <!-- Passengers Stepper Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <h3 class="text-[16px] font-extrabold text-black mb-2">Passengers</h3>
              <p class="text-[12.5px] text-gray-400 mb-6">Select how many guest seats to book for this tour (maximum {experience.maxSeats} passengers).</p>
              <div class="flex items-center justify-between max-w-[320px] bg-gray-50 rounded-xl p-4 border border-gray-100">
                <button onclick={decrementPassengers} disabled={passengerCount <= 1} class="w-10 h-10 rounded-lg bg-white shadow-sm border border-gray-100 flex items-center justify-center font-bold text-gray-700 disabled:opacity-50">-</button>
                <span class="text-xl font-black text-black">{passengerCount}</span>
                <button onclick={incrementPassengers} disabled={passengerCount >= (experience.maxSeats || 10)} class="w-10 h-10 rounded-lg bg-white shadow-sm border border-gray-100 flex items-center justify-center font-bold text-gray-700">+</button>
              </div>
            </div>

          {:else if currentStep === 'passengers'}
            <!-- STEP 2: Passenger Info Forms -->
            <div class="space-y-6">
              {#each passengers as p, i}
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                  <div class="flex items-center gap-2.5 pb-4 border-b border-gray-100 mb-6">
                    <User size={18} class="text-gray-400" />
                    <h3 class="text-[16px] font-extrabold text-black">Passenger #{i + 1}</h3>
                  </div>
                  
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">First Name</label>
                      <input type="text" bind:value={p.firstName} placeholder="First name as in passport" class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                    </div>
                    <div>
                      <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Last Name</label>
                      <input type="text" bind:value={p.lastName} placeholder="Last name as in passport" class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                    </div>
                  </div>

                  <div class="grid grid-cols-3 gap-4">
                    <div>
                      <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Age</label>
                      <input type="number" bind:value={p.age} class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                    </div>
                    <div>
                      <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Nationality</label>
                      <input type="text" bind:value={p.nationality} placeholder="e.g. Canada" class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                    </div>
                    <div>
                      <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Passport / ID</label>
                      <input type="text" bind:value={p.idPassportNumber} placeholder="Passport No." class="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-black focus:outline-none focus:border-black" />
                    </div>
                  </div>
                </div>
              {/each}
            </div>

          {:else if currentStep === 'summary'}
            <!-- STEP 3: Summary and Checkout options -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
              <h3 class="text-[16px] font-extrabold text-black pb-4 border-b border-gray-100">Review Services & Addons</h3>
              
              <!-- Dining & Transport Add-ons -->
              <div class="space-y-4">
                <label class="flex items-start gap-3 p-4 border border-gray-100 rounded-xl hover:border-gray-300 transition-colors cursor-pointer select-none">
                  <input type="checkbox" bind:checked={onboardDining} class="mt-1 h-4.5 w-4.5 accent-black" />
                  <div>
                    <span class="text-[13.5px] font-extrabold text-black block mb-0.5">Gourmet Catering Add-on</span>
                    <span class="text-[12px] text-gray-400">Upgrade to premium catering, hot dishes, and customized snacks during the tour.</span>
                  </div>
                </label>

                <div class="flex flex-col gap-1.5">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Special Requirements / Ground Transport</label>
                  <textarea bind:value={specialRequirements} placeholder="e.g., wheelchair assistance, pickup directions, specific dietary requirements..." class="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-[13px] focus:outline-none focus:border-black h-20"></textarea>
                </div>
              </div>

              <!-- Payment Method Selection -->
              <h3 class="text-[16px] font-extrabold text-black pt-4 pb-2 border-b border-gray-100">Payment Option</h3>
              <div class="grid grid-cols-2 gap-4">
                <label class="border rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all {paymentMethod === 'card' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'}">
                  <input type="radio" name="payment" value="card" bind:group={paymentMethod} class="accent-black h-4 w-4" />
                  <div class="flex items-center gap-2">
                    <CreditCard size={18} class="text-gray-500" />
                    <span class="text-[13.5px] font-bold text-black">Stripe / Card</span>
                  </div>
                </label>

                <label class="border rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all {paymentMethod === 'wire' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'}">
                  <input type="radio" name="payment" value="wire" bind:group={paymentMethod} class="accent-black h-4 w-4" />
                  <div class="flex items-center gap-2">
                    <ShieldCheck size={18} class="text-gray-500" />
                    <span class="text-[13.5px] font-bold text-black">Bank Transfer</span>
                  </div>
                </label>
              </div>

              <!-- Terms agreement -->
              <label class="flex items-start gap-3 pt-4 cursor-pointer select-none">
                <input type="checkbox" bind:checked={agreeTerms} class="mt-0.5 h-4.5 w-4.5 accent-black" />
                <span class="text-[12.5px] text-gray-500 leading-relaxed">
                  I certify that all passenger information is correct and agree to the 
                  <a href="/terms" target="_blank" class="text-black font-bold underline">Terms of Service</a> and 
                  <a href="/privacy" target="_blank" class="text-black font-bold underline">Privacy Policy</a>.
                </span>
              </label>
            </div>
          {/if}
        </div>

        <!-- Sidebar / Details Summary -->
        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
            <h3 class="text-[15px] font-extrabold text-black pb-3 border-b border-gray-100">Booking Details</h3>
            
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                <Compass size={20} class="text-gray-600" />
              </div>
              <div>
                <p class="text-[13px] font-extrabold text-black truncate max-w-[200px]">{experience.title}</p>
                <p class="text-[11px] text-gray-400">{experience.location}</p>
              </div>
            </div>

            <div class="space-y-2.5 text-[12.5px] text-gray-500 font-medium">
              <div class="flex items-center justify-between">
                <span>Duration</span>
                <span class="text-black font-semibold">{experience.duration}</span>
              </div>
              <div class="flex items-center justify-between">
                <span>Departure Point</span>
                <span class="text-black font-semibold">{experience.pickup}</span>
              </div>
              {#if selectedDate}
                <div class="flex items-center justify-between">
                  <span>Selected Date</span>
                  <span class="text-black font-semibold">{new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Selected Time</span>
                  <span class="text-black font-semibold">{selectedTime}</span>
                </div>
              {/if}
              <div class="flex items-center justify-between">
                <span>Passengers</span>
                <span class="text-black font-semibold">{passengerCount}</span>
              </div>
            </div>

            <!-- Price Breakdown -->
            <div class="pt-4 border-t border-gray-100 space-y-2 text-[12.5px] text-gray-500 font-medium">
              <div class="flex justify-between">
                <span>Rate per person</span>
                <span>${basePrice.toLocaleString()}</span>
              </div>
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              <div class="flex justify-between">
                <span>Taxes & Fees (3.8%)</span>
                <span>${feesAndTaxes.toLocaleString()}</span>
              </div>
              <div class="flex justify-between items-baseline pt-2 text-black font-extrabold">
                <span class="text-[13.5px]">Total Amount</span>
                <span class="text-lg">${totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <!-- Primary Wizard Actions -->
            <div class="pt-2">
              {#if currentStep === 'detail'}
                <button onclick={handleProceedToPassengers} class="w-full h-11 bg-black text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-1.5">
                  PROCEED TO PASSENGERS
                  <ArrowRight size={14} />
                </button>
              {:else if currentStep === 'passengers'}
                <button onclick={handleProceedToSummary} class="w-full h-11 bg-black text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-1.5">
                  PROCEED TO SUMMARY
                  <ArrowRight size={14} />
                </button>
              {:else}
                <button onclick={handleConfirmBooking} disabled={isSubmitting} class="w-full h-11 bg-black text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-1.5 disabled:bg-gray-300">
                  {isSubmitting ? 'PROCESSING...' : 'CONFIRM & BOOK NOW'}
                  <ShieldCheck size={15} />
                </button>
              {/if}
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</main>
