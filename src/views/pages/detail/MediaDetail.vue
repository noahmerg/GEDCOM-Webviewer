<script setup>
import MediaDisplay from '@/views/pages/detail/MediaDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const mediaIdFromRoute = computed(() => useRoute().params.id);
const currentMediaProcessed = ref(null);

function fetchAndSetMedia(id) {
    if (!id) {
        currentMediaProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawMediaData = gedcomStore.getMediaById(id);

    if (rawMediaData) {
        currentMediaProcessed.value = { ...rawMediaData };
    } else {
        currentMediaProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log(['MediaDetail'], mediaIdFromRoute.value);
    fetchAndSetMedia(mediaIdFromRoute.value);
});

watch(mediaIdFromRoute, (newId) => {
    console.log('[MediaDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetMedia(newId);
    }
});

</script>

<template>
    <MediaDisplay v-if="currentMediaProcessed" :media="currentMediaProcessed" />
</template>

<style scoped></style>
