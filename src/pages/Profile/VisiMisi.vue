<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from "vue";
import { useAboutusStore } from "@/stores/aboutus";
import { BookIcon, HandshakeIcon, TargetIcon } from "lucide-vue-next";
import Badge from "@/components/UI/Badge.vue";
import AOS from "aos";
import "aos/dist/aos.css";

// Gunakan aboutus store
const aboutusStore = useAboutusStore();

const selectedItemIndex = ref(0);
const itemRefs = ref([]);
const activeLineHeight = ref(0);
let observer = null;

// --- FIX UTAMA: Ambil desc yang benar (description vs descroption)
function getDesc(item) {
  return (item.description || item.descroption || "")
    .replace(/<[^>]*>/g, "")
    .trim();
}

// Filter data yang display_on_home = false dan hanya kategori Visi, Misi, Sejarah
const filteredAboutus = computed(() => {
  if (!aboutusStore.list) return [];

  const dataArray = Array.isArray(aboutusStore.list)
    ? aboutusStore.list
    : [];

  const allowedCategories = ["visi", "misi", "sejarah"];

  return dataArray.filter((item) => {
    const name = item.category?.name?.toLowerCase() || "";
    return allowedCategories.some((key) => name.includes(key));
  });
});

// Fungsi untuk memisahkan VISI dan MISI dari 1 description
function splitVisiMisi(description) {
  if (!description) {
    return {
      visi: "",
      misi: ""
    };
  }

  // Hilangkan tag HTML
  const clean = description.replace(/<[^>]*>/g, "").trim();

  // Pisahkan berdasarkan kata "Misi" (huruf besar/kecil bebas)
  const parts = clean.split(/misi|Misi/i);

  return {
    visi: parts[0]?.trim() || "",
    misi: parts[1]?.trim() || ""
  };
}

// Format timeline items dari data API
const timelineItems = computed(() => {
  if (filteredAboutus.value.length === 0) return [];

  let output = [];

  filteredAboutus.value.forEach((item) => {
    const clean = (item.description || "")
      .replace(/<[^>]*>/g, "")
      .trim();

    const category = item.category?.name?.toLowerCase() || "";

    // VISI
    if (category.includes("visi")) {
      output.push({
        type: "visi",
        id: item.id,
        title: "Visi APTIKNAS",
        content: clean,
image: item.image_url || getImageUrl(item.image),
        icon: TargetIcon,
      });
    }

    // MISI
    if (category.includes("misi")) {
      output.push({
        type: "misi",
        id: item.id,
        title: "Misi APTIKNAS",
        content: clean,
image: item.image_url || getImageUrl(item.image),
        icon: HandshakeIcon,
      });
    }

    // SEJARAH
    if (category.includes("sejarah")) {
      output.push({
        type: "sejarah",
        id: item.id,
        title: item.title,
        content: clean,
image: item.image_url || getImageUrl(item.image),
        icon: BookIcon,
      });
    }
  });

// Sort urutan: visi → misi → sejarah
output.sort((a, b) => {
  const order = { visi: 1, misi: 2, sejarah: 3 };
  return order[a.type] - order[b.type];
});

return output;
});


const selectedItem = computed(
  () => timelineItems.value[selectedItemIndex.value]
);

// Fungsi untuk mendapatkan URL gambar lengkap
const getImageUrl = (imagePath) => {
  if (!imagePath)
    return "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";

  // Jika gambar sudah berupa URL lengkap, langsung kembalikan
  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // Jika gambar adalah path relatif, tambahkan base URL
  const baseUrl = "https://cms-aptiknas.hexagon.co.id";

  // Jika path sudah mengandung 'storage/', langsung gabungkan. Jika tidak, tambahkan '/storage/'.
  const imageFinalPath = imagePath.startsWith("storage/")
    ? imagePath
    : `storage/${imagePath}`;
  return `${baseUrl}/${imageFinalPath.replace(/^\//, "")}`;
};

onMounted(async () => {
  await aboutusStore.fetchAll();

  console.log("RAW STORE:", aboutusStore.list);
  console.log("RAW DATA:", aboutusStore.list?.data);

  // Print seluruh hasil dari API
  console.log(
    "🔥 FULL ABOUTUS LIST:",
    JSON.parse(JSON.stringify(aboutusStore.list))
  );

  console.log(
    "FILTERED (visi/misi/sejarah):",
    JSON.parse(JSON.stringify(filteredAboutus.value))
  );

  console.log("📸 FULL ABOUTUS STORE:", JSON.stringify(aboutusStore.list, null, 2));

  nextTick(() => {
    updateActiveLine();
    setupIntersectionObserver();
  });
});


function selectItem(index) {
  selectedItemIndex.value = index;
}

function updateActiveLine() {
  const activeItemEl = itemRefs.value[selectedItemIndex.value];
  if (activeItemEl) {
    const circleEl = activeItemEl.querySelector(".numbered-circle");
    if (circleEl) {
      const circleCenter = activeItemEl.offsetTop + circleEl.offsetHeight / 2;
      activeLineHeight.value = circleCenter;
    }
  }
}

function setupIntersectionObserver() {
  observer = new IntersectionObserver(
    (entries) => {
      const intersectingEntry = entries.find((entry) => entry.isIntersecting);
      if (intersectingEntry) {
        const index = itemRefs.value.findIndex(
          (ref) => ref === intersectingEntry.target
        );
        if (index !== -1) {
          selectedItemIndex.value = index;
        }
      }
    },
    {
      root: null,
      rootMargin: "-50% 0px -50% 0px",
      threshold: 0,
    }
  );

  itemRefs.value.forEach((el) => {
    if (el) observer.observe(el);
  });
}

watch(selectedItemIndex, () => {
  nextTick(updateActiveLine);
});

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
  }
});

if (typeof window !== "undefined") {
  window.aboutus = aboutusStore;
  window.filtered = filteredAboutus;
}
</script>

<template>
  <div class="w-full dark:bg-neutral-950 py-16 font-sans">
    <div
      class="max-w-7xl mx-auto px-4 md:px-10 flex flex-col md:flex-row gap-16 items-center"
    >
      <!-- Left Image and Title -->
      <div
        class="md:w-1/2 flex flex-col items-start"
        data-aos="fade-right"
        data-aos-delay="100"
      >
        <Badge text="Tentang Kami" customClass="text-sm" />

        <!-- Loading State -->
        <div v-if="aboutusStore.loading" class="w-full text-center py-10">
          <p class="text-neutral-500 dark:text-neutral-400">Memuat data...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="aboutusStore.error" class="w-full text-center py-10">
          <p class="text-red-500 dark:text-red-400">
            Gagal memuat data: {{ aboutusStore.error }}
          </p>
        </div>

        <!-- Content -->
        <Transition name="fade" mode="out-in" v-else-if="selectedItem">
          <div :key="selectedItem?.id" class="w-full">
            <!-- Responsive title -->
            <h2
              class="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-semibold mb-2 mt-3"
            >
              {{ selectedItem.title }}
            </h2>
            <!-- Responsive image -->
            <img
              :src="selectedItem.image"
              :alt="selectedItem.title"
              class="w-full h-64 sm:h-72 md:h-80 lg:h-96 xl:h-[420px] 2xl:h-[480px] rounded-xl object-cover mb-4"
              @error="
                (event) => {
                  event.target.src =
                    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
                }
              "
            />
          </div>
        </Transition>

        <!-- Empty state -->
        <div
          v-else-if="timelineItems.length === 0"
          class="w-full text-center py-10"
        >
          <p class="text-neutral-500 dark:text-neutral-400">
            Tidak ada data tentang kami yang tersedia.
          </p>
        </div>
      </div>

      <!-- Right Timeline -->
      <div
        class="md:w-1/2 relative"
        v-if="
          !aboutusStore.loading &&
          !aboutusStore.error &&
          timelineItems.length > 0
        "
        data-aos="fade-left"
        data-aos-delay="200"
      >
        <!-- Vertical Line -->
        <div
          class="absolute left-5 top-2 bottom-0 w-0.5 bg-gray-200 dark:bg-neutral-700"
        ></div>
        <!-- Active line -->
        <div
          class="absolute left-5 top-2 w-0.5 bg-green-600 transition-all duration-300 ease-in-out"
          :style="{ height: activeLineHeight + 'px' }"
        ></div>

        <!-- Timeline Items (max 3 items) -->
        <div
          v-for="(item, index) in timelineItems"
          :key="item.id"
          class="relative flex items-start gap-8 mb-10 top-0 cursor-pointer"
          @click="selectItem(index)"
          :ref="
            (el) => {
              if (el) itemRefs[index] = el;
            }
          "
        >
          <!-- Numbered Circle -->
          <div
            class="numbered-circle relative z-10 flex h-10 w-10 items-center justify-center rounded-full shrink-0 font-bold text-lg transition-colors duration-300"
            :class="
              selectedItemIndex === index
                ? 'bg-green-600 text-white border-4 border-green-300'
                : 'bg-white dark:bg-neutral-800 border-4 border-gray-300/80 dark:border-neutral-700 text-gray-500 dark:text-neutral-400'
            "
          >
            {{ index + 1 }}
          </div>

          <!-- Content -->
          <div
            class="flex-1 transition-opacity duration-300"
            :class="selectedItemIndex === index ? 'opacity-100' : 'opacity-60'"
          >
            <div
              class="mb-2"
              :class="
                selectedItemIndex === index
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-neutral-500'
              "
            >
              <component :is="item.icon" class="w-8 h-8" />
            </div>
            <h3
              class="text-base sm:text-lg lg:text-xl font-bold mb-1 text-black dark:text-white"
            >
              {{ item.title }}
            </h3>
<p class="text-sm text-neutral-600 dark:text-neutral-400">
  {{ item.content }}
</p>

          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
