<script setup>
import SourceDisplay from '@/views/pages/detail/SourceDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const sourceIdFromRoute = computed(() => useRoute().params.id);
const currentSourceProcessed = ref(null);

function fetchAndSetSource(id) {
    if (!id) {
        currentSourceProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawSourceData = gedcomStore.getSourceById(id);

    if (rawSourceData) {
        currentSourceProcessed.value = { ...rawSourceData };
    } else {
        currentSourceProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log(['SourceDetail'], sourceIdFromRoute.value);
    fetchAndSetSource(sourceIdFromRoute.value);
});

watch(sourceIdFromRoute, (newId) => {
    console.log('[SourceDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetSource(newId);
    }
});
</script>

<template>
    <SourceDisplay v-if="currentSourceProcessed" :source="currentSourceProcessed" />
</template>

<style scoped></style>
