<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import IndividualDisplay from '@/views/pages/detail/IndividualDisplay.vue';

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';

const route = useRoute();
const gedcomStore = useGedcomStore();

const isLoading = ref(true);

const personIdFromRoute = computed(() => route.params.id);

const currentPersonProcessed = ref(null); // NEU

function fetchAndSetPerson(id) {
    console.log(`[IndividualDetail] fetchAndSetPerson CALLED with ID: ${id}`);
    if (!id) {
        console.log('[IndividualDetail] No ID provided, setting currentPersonProcessed to null.');
        currentPersonProcessed.value = null; // NEU: aufbereitetes Objekt
        isLoading.value = false;
        return;
    }
    isLoading.value = true;
    console.log('[IndividualDetail] isLoading SET to true.');

    const rawPersonData = gedcomStore.getIndividualById(id);
    console.log(`[IndividualDetail] Raw data from store for ID ${id}:`, JSON.parse(JSON.stringify(rawPersonData || {})));

    if (rawPersonData) {
        const processedPerson = { ...rawPersonData }; // Kopiere alle ursprünglichen Eigenschaften

        if (rawPersonData.birthLocation) {
            // Es gibt eine birthLocation, also mit ID
            const locationObject = gedcomStore.getLocationById(rawPersonData.birthLocation);
            if (locationObject && locationObject.name) {
                processedPerson.displayBirthLocation = locationObject.name;
                processedPerson.birthLocationIdForLink = rawPersonData.birthLocation; // ID für den Link
            } else {
                // Fallback, falls ID nicht auflösbar, dann wie Option B behandeln (oder was in birthPlace steht)
                processedPerson.displayBirthLocation = rawPersonData.birthPlace || '–';
                processedPerson.birthLocationIdForLink = null; // Kein Link, da ID nicht aufgelöst
            }
        } else if (rawPersonData.birthPlace) {
            // Es gibt nur birthPlace, also den String
            processedPerson.displayBirthLocation = rawPersonData.birthPlace;
            processedPerson.birthLocationIdForLink = null;
        } else {
            // Keins von beidem
            processedPerson.displayBirthLocation = '–';
            processedPerson.birthLocationIdForLink = null;
        }

        // --- Todesort Logik (analog zu Geburtsort) ---
        if (rawPersonData.deathLocation) {
            const locationObject = gedcomStore.getLocationById(rawPersonData.deathLocation);
            if (locationObject && locationObject.name) {
                processedPerson.displayDeathLocation = locationObject.name;
                processedPerson.deathLocationIdForLink = rawPersonData.deathLocation;
            } else {
                processedPerson.displayDeathLocation = rawPersonData.deathPlace || '–';
                processedPerson.deathLocationIdForLink = null;
            }
        } else if (rawPersonData.deathPlace) {
            processedPerson.displayDeathLocation = rawPersonData.deathPlace;
            processedPerson.deathLocationIdForLink = null;
        } else {
            processedPerson.displayDeathLocation = '–';
            processedPerson.deathLocationIdForLink = null;
        }
        processedPerson.displayBirthDate = getFormattedDate(rawPersonData.birthDate, { prefix: '*' });
        processedPerson.displayDeathDate = getFormattedDate(rawPersonData.deathDate, { prefix: '†' });

        // Weise das aufbereitete Objekt der reaktiven Variable zu
        currentPersonProcessed.value = processedPerson;
        console.log('[IndividualDetail] currentPersonProcessed SET with new data.');
    } else {
        currentPersonProcessed.value = null;
        console.warn(`[IndividualDetail] Person mit ID ${id} nicht gefunden.`);
    }

    isLoading.value = false;
    console.log('[IndividualDetail] isLoading SET to false. currentPersonProcessed is now:', JSON.parse(JSON.stringify(currentPersonProcessed.value || {})));
}

onMounted(async () => {
    console.log('[IndividualDetail] Component MOUNTED. Current route ID:', personIdFromRoute.value);
    fetchAndSetPerson(personIdFromRoute.value);
});

watch(personIdFromRoute, (newId) => {
    if (newId) {
        fetchAndSetPerson(newId);
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div v-if="isLoading">
                <div class="card p-4 md:p-6">
                    <div class="mb-6">
                        <Skeleton width="40%" height="1.75rem"></Skeleton>
                    </div>

                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="w-full md:w-1/3 lg:w-1/4">
                            <div class="flex flex-col gap-6">
                                <Skeleton width="100%" height="220px" class="rounded-lg"></Skeleton>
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
        </div>
        <IndividualDisplay v-else-if="currentPersonProcessed" :person="currentPersonProcessed" />
        <div v-else class="text-center p-10">
            <p>Person not found.</p>
        </div>
    </div>
</template>
