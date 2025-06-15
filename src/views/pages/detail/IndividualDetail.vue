<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import IndividualDisplay from '@/views/pages/detail/IndividualDisplay.vue';

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';

const route = useRoute();
const gedcomStore = useGedcomStore();

const isLoading = ref(true);
const personIdFromRoute = computed(() => {
    console.log('[IndividualDetail] Computed personIdFromRoute is re-evaluating. New ID:', route.params.id);
    return route.params.id;
});
const currentPersonProcessed = ref(null);

const MALE_SYMBOL = '\u2642';
const FEMALE_SYMBOL = '\u2640';
const UNKNOWN_SYMBOL = '-';
const MALE_TEXT = 'männlich';
const FEMALE_TEXT = 'weiblich';
const UNKNOWN_TEXT = 'nicht spezifiziert';

function generateImagePath(relativePath) {
    if (!relativePath) return null;
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `/data/${path}`;
}

function processImageUrl(rawPerson, processedPerson) {
    if (rawPerson.primaryImage) {
        const mediaObject = gedcomStore.getMediaById(rawPerson.primaryImage);
        if (mediaObject && mediaObject.relativePath) {
            processedPerson.displayPrimaryImageUrl = generateImagePath(mediaObject.relativePath);
        } else {
            processedPerson.displayPrimaryImageUrl = null;
        }
    } else {
        processedPerson.displayPrimaryImageUrl = null;
    }
}

function processCoreBioData(rawPerson, processedPerson) {
    // surname is already "processed"
    // givenName is already "processed"
    // alternativeNames is already "processed"

    if (rawPerson.isMale === true) {
        processedPerson.genderSymbol = MALE_SYMBOL;
        processedPerson.genderText = MALE_TEXT;
    } else if (rawPerson.isMale === false) {
        processedPerson.genderSymbol = FEMALE_SYMBOL;
        processedPerson.genderText = FEMALE_TEXT;
    } else {
        processedPerson.genderSymbol = UNKNOWN_SYMBOL;
        processedPerson.genderText = UNKNOWN_TEXT;
    }

    processedPerson.displayBirthDate = getFormattedDate(rawPerson.birthDate, { prefix: '*' });
    processedPerson.displayDeathDate = getFormattedDate(rawPerson.deathDate, { prefix: '†' });

    if (rawPerson.birthLocation) {
        const loc = gedcomStore.getLocationById(rawPerson.birthLocation);
        processedPerson.displayBirthLocation = loc?.name || rawPerson.birthPlace || '–';
    } else if (rawPerson.birthPlace) {
        processedPerson.displayBirthLocation = rawPerson.birthPlace;
    } else {
        processedPerson.displayBirthLocation = '–';
    }

    if (rawPerson.deathLocation) {
        const loc = gedcomStore.getLocationById(rawPerson.deathLocation);
        processedPerson.displayDeathLocation = loc?.name || rawPerson.deathPlace || '–';
    } else if (rawPerson.deathPlace) {
        processedPerson.displayDeathLocation = rawPerson.deathPlace;
    } else {
        processedPerson.displayDeathLocation = '–';
    }

    const deathFact = (rawPerson.facts || []).find((f) => f.tag === 'DEAT');
    processedPerson.deathCause = deathFact?.cause || '';
}

function fetchAndSetPerson(id) {
    if (!id) {
        currentPersonProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawPersonData = gedcomStore.getIndividualById(id);

    if (rawPersonData) {
        const processedPerson = { ...rawPersonData }; // Kopiere alle ursprünglichen Eigenschaften

        processImageUrl(rawPersonData, processedPerson);
        processCoreBioData(rawPersonData, processedPerson);

        currentPersonProcessed.value = processedPerson;
    } else {
        currentPersonProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(async () => {
    console.log('[IndividualDetail] ONMOUNTED');
    fetchAndSetPerson(personIdFromRoute.value);
});

watch(personIdFromRoute, (newId) => {
    console.log('[IndividualDetail] FOUND NEW ID' + newId);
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
