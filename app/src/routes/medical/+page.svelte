<script lang="ts">
  import { HeartPulse, Phone, Clock, Shield, Plane, ArrowRight, AlertCircle } from 'lucide-svelte';
  import { appConfig } from '$lib/config/appConfig';

  const features = [
    {
      icon: Clock,
      title: '24/7 Dispatch',
      description: 'Round-the-clock coordination center staffed by certified flight medics and dispatchers.'
    },
    {
      icon: HeartPulse,
      title: 'Mobile ICU',
      description: 'Aircraft configured with full intensive care equipment: ventilators, cardiac monitors, defibrillators.'
    },
    {
      icon: Shield,
      title: 'Certified Medical Crew',
      description: 'Every flight includes at minimum a flight nurse and/or paramedic with ATLS certification.'
    },
    {
      icon: Plane,
      title: 'Intercontinental Reach',
      description: 'Long-range jets capable of repatriating patients across continents without intermediate stops.'
    }
  ];

  const fleetTypes = [
    {
      name: 'Beechcraft King Air 350',
      role: 'Regional Air Ambulance',
      range: '1,800 nm',
      config: '1 stretcher + 2 medical crew',
      imageUrl: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Cessna Citation XLS',
      role: 'Continental MedEvac',
      range: '2,100 nm',
      config: '1 stretcher + full ICU pod',
      imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Bombardier Challenger 604',
      role: 'Intercontinental Repatriation',
      range: '4,077 nm',
      config: '2 stretchers + intensive care team',
      imageUrl: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=600&q=80'
    }
  ];
</script>

<svelte:head>
  <title>Medical Air Transport | {appConfig.name}</title>
  <meta name="description" content="24/7 air ambulance and medical evacuation services. Rapid response, certified medical crews, and global coverage." />
</svelte:head>

<main class="min-h-screen bg-[#FAFBFE]">

  <!-- Hero -->
  <section class="py-16 px-6 sm:px-8 border-b border-gray-100 bg-white">
    <div class="mx-auto max-w-[1360px]">
      <div class="max-w-[720px]">
        <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-3">Medical Air Transport</p>
        <h1 class="text-[clamp(2.4rem,4vw,3.6rem)] font-extrabold text-black leading-tight tracking-tight mb-5">
          Critical care,<br />at altitude.
        </h1>
        <p class="text-gray-500 text-[15px] leading-relaxed mb-8 max-w-[580px]">
          When minutes matter, we move. Our dedicated air ambulance and MedEvac fleet operates 24/7, staffed by certified flight medics and equipped with full ICU-grade life support systems.
        </p>
        <div class="flex flex-wrap gap-3">
          <a
            href="/contact"
            class="inline-flex items-center gap-2 px-6 py-3 bg-black text-white text-[13px] font-bold rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Phone size={14} /> Request MedEvac now
          </a>
          <a
            href="tel:+1-800-AIRMED"
            class="inline-flex items-center gap-2 px-6 py-3 bg-gray-50 text-black text-[13px] font-bold rounded-lg border border-gray-200 hover:border-black transition-colors"
          >
            <AlertCircle size={14} class="text-gray-400" /> Emergency Desk: +1-800-AIRMED
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- Features grid -->
  <section class="py-16 px-6 sm:px-8 bg-[#FAFBFE] border-b border-gray-100">
    <div class="mx-auto max-w-[1360px]">
      <div class="text-center mb-12">
        <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Our Capabilities</p>
        <h2 class="text-[26px] font-extrabold text-black">Full-spectrum medical aviation</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {#each features as feat}
          {@const Icon = feat.icon}
          <div class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:border-black transition-colors">
            <div class="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mb-4 border border-gray-100">
              <Icon size={20} class="text-black" />
            </div>
            <h3 class="text-[15px] font-extrabold text-black mb-2">{feat.title}</h3>
            <p class="text-[13px] text-gray-500 leading-relaxed">{feat.description}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Fleet section -->
  <section class="py-16 px-6 sm:px-8 bg-white">
    <div class="mx-auto max-w-[1360px]">
      <div class="text-center mb-12">
        <p class="text-[12px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-2">Medical Fleet</p>
        <h2 class="text-[26px] font-extrabold text-black">Purpose-built for patient care</h2>
        <p class="mx-auto mt-3 max-w-[560px] text-[15px] text-gray-500 leading-relaxed">
          Each aircraft in our medical fleet is configured and certified to CAMTS and EURAMI standards.
        </p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each fleetTypes as aircraft}
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div class="h-44 bg-gray-100">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('{aircraft.imageUrl}')"></div>
            </div>
            <div class="p-5 text-left">
              <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">{aircraft.role}</span>
              <h3 class="text-[15px] font-extrabold text-black mb-3">{aircraft.name}</h3>
              <div class="space-y-1.5 text-[12px] text-gray-500 font-medium">
                <div class="flex items-center gap-2"><Plane size={12} class="text-gray-400" /> Range: {aircraft.range}</div>
                <div class="flex items-center gap-2"><HeartPulse size={12} class="text-gray-400" /> Config: {aircraft.config}</div>
              </div>
              <div class="mt-4 pt-3 border-t border-gray-100">
                <a href="/contact" class="flex items-center gap-1.5 text-[12px] font-bold text-black hover:underline">
                  Request this aircraft <ArrowRight size={12} />
                </a>
              </div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- CTA banner -->
  <section class="py-14 px-6 sm:px-8 bg-black">
    <div class="mx-auto max-w-[1360px] text-center">
      <h2 class="text-[24px] font-extrabold text-white mb-3">Ready to mobilize?</h2>
      <p class="text-gray-400 text-[14px] mb-8 max-w-[480px] mx-auto leading-relaxed">
        Our dispatch team is on standby 24/7. A dedicated air ambulance coordinator will call you back within 4 minutes of your request.
      </p>
      <a
        href="/contact"
        class="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black text-[13px] font-bold rounded-lg hover:bg-gray-100 transition-colors"
      >
        <Phone size={14} /> Contact our MedEvac team
      </a>
    </div>
  </section>

</main>
