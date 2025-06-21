<script setup>
import RepositoryDisplay from '@/views/pages/detail/RepositoryDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import Skeleton from 'primevue/skeleton';
import Divider from 'primevue/divider';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const repositoryIdFromRoute = computed(() => useRoute().params.id);
const currentRepositoryProcessed = ref(null);

function fetchAndSetRepository(id) {
    if (!id) {
        currentRepositoryProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawRepositoryData = gedcomStore.getRepositoryById(id);

    if (rawRepositoryData) {
        const processedRepository = { ...rawRepositoryData };

        // Finde alle Sources die dieses Repository verwenden
        processedRepository.sourcesInRepository = gedcomStore.allSourcesArray.value.filter(
            source => source.repository === id
        );

        // Notizen und Medien hinzufügen
        processedRepository.resolvedNotes = gedcomStore.getNotesForRepository(id);
        processedRepository.resolvedMedia = gedcomStore.getMediaForRepository(id);

        currentRepositoryProcessed.value = processedRepository;
    } else {
        currentRepositoryProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log('[RepositoryDetail]', repositoryIdFromRoute.value);
    fetchAndSetRepository(repositoryIdFromRoute.value);
});

watch(repositoryIdFromRoute, (newId) => {
    console.log('[RepositoryDetail] FOUND NEW ID', newId);
    if (newId) {
        fetchAndSetRepository(newId);
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div class="card p-4 md:p-6">
                <div class="mb-6">
                    <Skeleton width="40%" height="1.75rem"></Skeleton>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 lg:w-1/4">
                        <div class="flex flex-col gap-6">
                            <Skeleton width="100%" height="80px" class="rounded-lg"></Skeleton>
                            <Skeleton width="100%" height="120px" class="rounded-lg"></Skeleton>
                        </div>
                    </div>
                    <Divider layout="vertical" />
                    <div class="flex-1">
                        <div class="h-full">
                            <Skeleton width="100%" height="100%"></Skeleton>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <RepositoryDisplay v-else-if="currentRepositoryProcessed" :repository="currentRepositoryProcessed" />

        <div v-else class="text-center p-10">
            <p>Repository nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
