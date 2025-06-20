<script setup>
import LocationDisplay from '@/views/pages/detail/LocationDisplay.vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const locationIdFromRoute = computed(() => useRoute().params.id);
const currentLocationProcessed = ref(null);

function fetchAndSetLocation(id) {
    if (!id) {
        currentLocationProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawLocationData = gedcomStore.getLocationById(id);

    if (rawLocationData) {
        currentLocationProcessed.value = { ...rawLocationData };
    } else {
        currentLocationProcessed.value = null;
    }

    isLoading.value = false;
}



onMounted(()=>{
    console.log(['LocationDetail'], locationIdFromRoute.value);
    fetchAndSetLocation(locationIdFromRoute.value);
})

watch(locationIdFromRoute, (newId) => {
    console.log('[LocationDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetLocation(newId);
    }
});


</script>


<template>
    <LocationDisplay v-if="currentLocationProcessed" :location="currentLocationProcessed" />
</template>

<style scoped></style>
