<script>
  import { appConfig } from '$lib/config/appConfig';
  import logo from '$lib/assets/logo.png';
  import InteractiveNetworkMap from '$lib/components/ui/InteractiveNetworkMap.svelte';

  const milestones = [
    { year: '2018', title: 'Regional Launch', description: 'Started scheduled operations with core East Africa routes.' },
    { year: '2021', title: 'Cargo Expansion', description: 'Added dedicated cargo handling and express regional freight services.' },
    { year: '2024', title: 'Digital Upgrade', description: 'Introduced seamless online booking, manage-booking, and e-documents.' },
    { year: '2026', title: 'Network Growth', description: 'Expanded destination footprint across East, Central, and Southern Africa.' }
  ];

  const values = [
    { title: 'Safety First', description: 'Every operation follows strict safety and maintenance standards.' },
    { title: 'Reliable Service', description: 'Punctual flights, transparent communication, and traveler-first support.' },
    { title: 'Regional Connection', description: 'Built to connect business, family, and trade across Africa.' }
  ];
</script>

<svelte:head>
  <title>Our Story | {appConfig.name}</title>
</svelte:head>

<main class="bg-surface min-h-[calc(100vh-58px)] pb-16">
  <section class="bg-brand-navy py-14">
    <div class="container mx-auto px-7 max-w-[1240px] text-center">
      <p class="text-white/80 text-[12px] uppercase tracking-[0.2em] mb-4">Who We Are</p>
      <h1 class="text-white text-[38px] leading-tight mb-4">Our Story</h1>
      <p class="text-white/75 text-[15px] max-w-[760px] mx-auto">
        {appConfig.name} is a premium aviation platform offering private jet charters, helicopter sightseeing, and luxury yacht bookings worldwide.
      </p>
    </div>
  </section>

  <section class="container mx-auto px-7 max-w-[1240px] py-14 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8">
    <article class="bg-white border border-border rounded-xl p-8">
      <h2 class="text-black text-[24px] mb-4">Built for Premium Mobility</h2>
      <p class="text-text-body leading-relaxed mb-4">
        From day one, our mission has been simple: offer an ultra-premium booking portal for private charter flights and luxury sea travel with dynamic real-time pricing and coordinates.
      </p>
      <p class="text-text-body leading-relaxed">
        Our platform interfaces directly with authorized carriers and premium operators to offer real-time empty leg inventory, curated tours, and VIP experiences.
      </p>
      <div class="mt-6 rounded-lg border border-border bg-slate-50 p-4 flex items-center gap-4">
        <img src={logo} alt={appConfig.name} class="h-10 w-auto object-contain opacity-80" />
        <div>
          <p class="text-black text-[13px] font-medium">Head Office</p>
          <p class="text-text-body text-[13px]">Wilson Airport, Nairobi serving regional and global destinations.</p>
        </div>
      </div>
    </article>

    <aside class="bg-white border border-border rounded-xl p-8">
      <h3 class="text-brand-navy text-[20px] mb-4">Our Values</h3>
      <div class="space-y-4">
        {#each values as value}
          <div>
            <h4 class="text-brand-navy font-medium mb-1">{value.title}</h4>
            <p class="text-text-body text-[14px]">{value.description}</p>
          </div>
        {/each}
      </div>
    </aside>
  </section>

  <section class="container mx-auto px-7 max-w-[1240px]">
    <div class="bg-white border border-border rounded-xl p-8">
      <h3 class="text-brand-navy text-[20px] mb-6">Milestones</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        {#each milestones as item}
          <div class="border border-border rounded-lg p-4">
            <p class="text-brand-blue text-[12px] uppercase tracking-wide mb-1">{item.year}</p>
            <h4 class="text-brand-navy font-medium mb-1">{item.title}</h4>
            <p class="text-text-body text-[14px]">{item.description}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Interactive Network Map Section -->
  <InteractiveNetworkMap />
</main>
