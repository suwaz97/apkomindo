<template>
  <div class="relative pt-5 w-full h-full">
    <!-- Main Card -->
    <div class="bg-green-600 text-white h-52 p-6 rounded-3xl relative overflow-hidden z-10">
      
      <!-- Overlay -->
      <div class="dim-overlay absolute inset-0 transition-opacity duration-500 ease-in-out"></div>

      <!-- Job Type -->
      <span class="text-xs mb-1 block">
        {{ contributor.job_type || 'Lowongan' }}
      </span>

      <!-- Job Title -->
      <h3 class="text-lg font-semibold">
        {{ contributor.position_title || 'Judul Posisi' }}
      </h3>

      <!-- Description -->
      <p class="text-sm text-white mt-2">
        {{ contributorDescription }}
      </p>

      <!-- ICON BULAT DI POJOK -->
      <div class="absolute -bottom-10 -right-10 pointer-events-none">

        <!-- Lingkaran Besar -->
        <div class="size-32 bg-[#2ec56f]/40 rounded-full flex items-center justify-center">

          <!-- Lingkaran Kecil -->
          <div class="size-24 bg-[#2ec56f]/70 rounded-full flex items-center justify-center">

            <!-- Panah Putih -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-6 h-6 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fill-rule="evenodd" clip-rule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 011.08 1.04l-4.25 4.25a.75.75 0 01-1.08 0L5.21 8.25a.75.75 0 01.02-1.04z"
              />
            </svg>

          </div>
        </div>
      </div>

    </div>
  </div>
</template>


<script setup>
import { computed } from 'vue'

const props = defineProps({
  contributor: {
    type: Object,
    default: () => ({
      job_type: '',
      position_title: '',
      ringkasan: '',
      description: ''
    }),
  },
})

// Deskripsi -> description > ringkasan > fallback
const contributorDescription = computed(() => {
  if (props.contributor.description) return props.contributor.description

  if (!props.contributor.ringkasan) return 'Deskripsi lowongan tidak tersedia'

  const doc = new DOMParser().parseFromString(
    props.contributor.ringkasan,
    'text/html'
  )
  return doc.body.textContent || ''
})
</script>


<style scoped>
/* Tambahan styling bisa ditaruh di sini bila perlu */
</style>
