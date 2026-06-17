<script lang="ts">
  import { Compass, Star, MapPin, Clock, ArrowRight, Sparkles, Globe } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';
  import { BASE_URL } from '$lib/services/booking/bookingService';
  import { onMount } from 'svelte';

  let experiences = $state<any[]>([]);
  let isLoading = $state(true);

  const mockExperiences = [
    {
      id: '1',
      title: 'Serengeti Aerial Safari',
      location: 'Tanzania',
      duration: '3 days',
      price: 4800,
      category: 'Safari',
      imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      description: 'Witness the great wildebeest migration from a private charter above the Serengeti plains.'
    },
    {
      id: '2',
      title: 'Alps Hot Air Balloon',
      location: 'Switzerland',
      duration: '4 hours',
      price: 1200,
      category: 'Balloon',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      description: 'Drift silently over snow-capped Alpine peaks at sunrise with champagne and gourmet breakfast.'
    },
    {
      id: '3',
      title: 'Dubai City Helicopter Tour',
      location: 'UAE',
      duration: '45 minutes',
      price: 650,
      category: 'Helicopter',
      imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
      description: "A bird's eye view of the Burj Khalifa, Palm Jumeirah, and the world's finest skyline."
    },
    {
      id: '4',
      title: 'Maldives Island Hopper',
      location: 'Maldives',
      duration: '2 days',
      price: 3400,
      category: 'Seaplane',
      imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
      description: 'Private seaplane transfers between exclusive overwater bungalow resorts.'
    },
    {
      id: '5',
      title: 'Northern Lights Flight',
      location: 'Iceland',
      duration: '2 hours',
      price: 900,
      category: 'Charter',
      imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=600&q=80',
      description: 'Chase the aurora borealis at altitude on a dedicated night charter above Iceland.'
    },
    {
      id: '6',
      title: 'Victoria Falls Scenic Flight',
      location: 'Zimbabwe',
      duration: '30 minutes',
      price: 420,
      category: 'Helicopter',
      imageUrl: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=600&q=80',
      description: "Soar over the smoke that thunders — the world's largest waterfall from the air."
    }
  ];

  const categories = ['All', 'Safari', 'Balloon', 'Helicopter', 'Seaplane', 'Charter'];
  let activeCategory = $state('All');

  const filtered = $derived(
    activeCategory === 'All'
      ? experiences
      : experiences.filter(e => e.category === activeCategory)
  );

  async function loadExperiences() {
    try {
      const res = await fetch(`${BASE_URL}/experiences`);
      const result = await res.json();
      if (result.success && result.data?.categories) {
        const allDeals = [];
        for (const cat of result.data.categories) {
          if (Array.isArray(cat.deals)) {
            for (const deal of cat.deals) {
              allDeals.push({
                id: String(deal.id),
                title: deal.title,
                location: deal.location,
                duration: deal.duration,
                price: typeof deal.price === 'string' ? parseFloat(deal.price.replace('$', '').replace(/,/g, '')) : Number(deal.price),
                category: cat.title,
                imageUrl: deal.imageUrl,
                description: deal.description || 'Exclusive private luxury charter flight and experience.'
              });
            }
          }
        }
        experiences = allDeals;
      } else {
        experiences = mockExperiences;
      }
    } catch (e) {
      console.error('Error loading experiences:', e);
      experiences = mockExperiences;
    } finally {
      isLoading = false;
    }
  }

  onMount(loadExperiences);
</script>

<svelte:head>
  <title>Curated Experiences | {appConfig.name}</title>
  <meta name="description" content="Explore hand-crafted aerial tours, safaris, balloon rides, and luxury travel experiences." />
</svelte:head>

<main class="min-h-screen bg-white py-16 px-6 sm:px-8">
  <div class="mx-auto max-w-[1360px]">

    <!-- Header -->
    <div class="text-center max-w-[800px] mx-auto mb-12">
      <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Curated Experiences</p>
      <h1 class="text-[clamp(2.4rem,4vw,3.6rem)] font-extrabold text-black leading-tight tracking-tight mb-4">
        Extraordinary journeys from above.
      </h1>
      <p class="text-gray-500 text-[15px] leading-relaxed">
        Hand-crafted aerial tours, private safaris, hot air balloon rides, and scenic helicopter excursions across the world's most breathtaking destinations.
      </p>
    </div>

    <!-- Category filters -->
    <div class="flex flex-wrap items-center gap-2 justify-center mb-10">
      {#each categories as cat}
        <button
          onclick={() => activeCategory = cat}
          class="px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-colors {activeCategory === cat ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200'}"
        >
          {cat}
        </button>
      {/each}
    </div>

    <!-- Count -->
    <div class="text-left mb-6 max-w-[1240px] mx-auto">
      <span class="text-[14px] font-semibold text-gray-500">{filtered.length} experience{filtered.length !== 1 ? 's' : ''} available</span>
    </div>

    <!-- Cards grid -->
    {#if isLoading}
      <div class="flex justify-center py-24">
        <svg class="animate-spin w-7 h-7 text-black" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-10" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5"/>
          <path class="opacity-80" fill="currentColor" d="M12 2a10 10 0 0 1 10 10h-2.5A7.5 7.5 0 0 0 12 4.5V2z"/>
        </svg>
      </div>
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each filtered as exp}
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <!-- Image -->
            <div class="h-52 relative bg-gray-100">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('{exp.imageUrl}')"></div>
              <span class="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full text-gray-700">
                {exp.category}
              </span>
            </div>

            <!-- Body -->
            <div class="p-5">
              <h2 class="text-[16px] font-extrabold text-black leading-tight mb-1">{exp.title}</h2>
              <div class="flex items-center gap-3 text-[12px] text-gray-400 font-medium mb-3">
                <span class="flex items-center gap-1"><MapPin size={11} /> {exp.location}</span>
                <span class="flex items-center gap-1"><Clock size={11} /> {exp.duration}</span>
              </div>
              <p class="text-[13px] text-gray-500 leading-relaxed mb-4">{exp.description}</p>
              <div class="flex items-center justify-between pt-3 border-t border-gray-50">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">From</span>
                  <span class="text-[16px] font-extrabold text-black">${exp.price?.toLocaleString()}</span>
                </div>
                <a href="/experiences/{exp.id}" class="flex items-center gap-1.5 text-[12px] font-bold text-black bg-gray-100 px-4 py-2 rounded-lg">
                  Book now <ArrowRight size={13} />
                </a>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}

  </div>
</main>
