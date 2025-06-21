<script setup>
import OccupationDisplay from '@/views/pages/detail/OccupationDisplay.vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const occupationIdFromRoute = computed(() => useRoute().params.id);
const currentOccupationProcessed = ref(null);

function fetchAndSetOccupation(id) {
    if (!id) {
        currentOccupationProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawOccupationData = gedcomStore.getOccupationById(id);

    if (rawOccupationData) {
        const processedOccupation = { ...rawOccupationData };

        // Personen mit diesem Beruf finden - bevorzugt über occupations Array
        processedOccupation.peopleWithOccupation = gedcomStore.allIndividualsArray.value.filter(individual => {
            // Primär: Prüfe occupations Array (neue Struktur)
            if (individual.occupations && Array.isArray(individual.occupations)) {
                return individual.occupations.includes(id);
            }

            // Fallback: Prüfe Facts mit OCCU tag (alte Struktur)
            if (individual.facts && Array.isArray(individual.facts)) {
                return individual.facts.some(fact =>
                    fact.tag === 'OCCU' && fact.value === rawOccupationData.occupationName
                );
            }

            return false;
        });

        // Notizen und Quellen hinzufügen
        processedOccupation.resolvedNotes = gedcomStore.getNotesForOccupation(id);
        processedOccupation.resolvedSources = gedcomStore.getSourcesForOccupation(id);

        currentOccupationProcessed.value = processedOccupation;
    } else {
        currentOccupationProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log('[OccupationDetail]', occupationIdFromRoute.value);
    fetchAndSetOccupation(occupationIdFromRoute.value);
});

watch(occupationIdFromRoute, (newId) => {
    console.log('[OccupationDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetOccupation(newId);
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

        <OccupationDisplay v-else-if="currentOccupationProcessed" :occupation="currentOccupationProcessed" />

        <div v-else class="text-center p-10">
            <p>Beruf nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
