<script setup>
import Hero from '../pages/HomePages/Hero.vue';
import TentangKami from '../pages/HomePages/TentangKami.vue';
import Agenda from '../pages/HomePages/Agenda.vue';
import PodcastHome from '@/pages/HomePages/PodcastHome.vue';
import KTA from '@/pages/HomePages/KTA.vue';
import Carrer from '@/pages/HomePages/Carrer.vue';

import { onMounted } from "vue";
import { useCareerStore } from "@/stores/career";

const careerStore = useCareerStore();

onMounted(() => {
  careerStore.fetchAll();
});
</script>

<template>
  <div class="flex flex-col items-center justify-center">
     <Hero />
  <TentangKami />
  <Agenda />
  <PodcastHome />
  <KTA />
  <Carrer />
  </div>
 
</template>