<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import FamilyDisplay from '@/views/pages/detail/FamilyDisplay.vue';

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';

const route = useRoute();
const gedcomStore = useGedcomStore();

const isLoading = ref(true);
const familyIdFromRoute = computed(() => {
    console.log('[FamilyDetail] Computed familyIdFromRoute is re-evaluating. New ID:', route.params.id);
    return route.params.id;
});
const currentFamilyProcessed = ref(null);

function generateImagePath(relativePath) {
    if (!relativePath) return null;
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `/data/${path}`;
}

function processImageUrl(rawFamily, processedFamily) {
    if (rawFamily.primaryImage) {
        const mediaObject = gedcomStore.getMediaById(rawFamily.primaryImage);
        if (mediaObject && mediaObject.relativePath) {
            processedFamily.displayPrimaryImageUrl = generateImagePath(mediaObject.relativePath);
        } else {
            processedFamily.displayPrimaryImageUrl = null;
        }
    } else {
        processedFamily.displayPrimaryImageUrl = null;
    }
}

function processFamilyData(rawFamily, processedFamily) {
    // Ehemann und Ehefrau verarbeiten
    if (rawFamily.husband) {
        const husband = gedcomStore.getIndividualById(rawFamily.husband);
        processedFamily.husbandObject = husband;
        processedFamily.displayHusbandName = husband ? `${husband.givenName} ${husband.surname}` : '–';
    } else {
        processedFamily.husbandObject = null;
        processedFamily.displayHusbandName = '–';
    }

    if (rawFamily.wife) {
        const wife = gedcomStore.getIndividualById(rawFamily.wife);
        processedFamily.wifeObject = wife;
        processedFamily.displayWifeName = wife ? `${wife.givenName} ${wife.surname}` : '–';
    } else {
        processedFamily.wifeObject = null;
        processedFamily.displayWifeName = '–';
    }

    // Familienname erstellen
    const husbandSurname = processedFamily.husbandObject?.surname || '';
    const wifeSurname = processedFamily.wifeObject?.surname || '';
    if (husbandSurname && wifeSurname && husbandSurname !== wifeSurname) {
        processedFamily.displayFamilyName = `${husbandSurname} - ${wifeSurname}`;
    } else if (husbandSurname) {
        processedFamily.displayFamilyName = husbandSurname;
    } else if (wifeSurname) {
        processedFamily.displayFamilyName = wifeSurname;
    } else {
        processedFamily.displayFamilyName = 'Unbekannte Familie';
    }

    // Heiratsdaten verarbeiten
    processedFamily.displayMarriageDate = getFormattedDate(rawFamily.marriageDate, { prefix: '⚭' });
    processedFamily.displayDivorceDate = getFormattedDate(rawFamily.divorceDate, { prefix: '⚮' });

    // Heiratsort
    if (rawFamily.marriageLocation) {
        const loc = gedcomStore.getLocationById(rawFamily.marriageLocation);
        processedFamily.displayMarriageLocation = loc?.name || '–';
    } else {
        processedFamily.displayMarriageLocation = '–';
    }

    // Scheidungsort
    if (rawFamily.divorceLocation) {
        const loc = gedcomStore.getLocationById(rawFamily.divorceLocation);
        processedFamily.displayDivorceLocation = loc?.name || '–';
    } else {
        processedFamily.displayDivorceLocation = '–';
    }

    // Kinder verarbeiten
    if (rawFamily.children && rawFamily.children.length > 0) {
        processedFamily.childrenObjects = rawFamily.children
            .map(childId => gedcomStore.getIndividualById(childId))
            .filter(Boolean);
        processedFamily.displayChildrenCount = `${processedFamily.childrenObjects.length} Kind${processedFamily.childrenObjects.length !== 1 ? 'er' : ''}`;
    } else {
        processedFamily.childrenObjects = [];
        processedFamily.displayChildrenCount = 'Keine Kinder';
    }

    processedFamily.resolvedNotes = gedcomStore.getNotesForFamily(rawFamily.id);

    // Medien laden
    processedFamily.resolvedMedia = gedcomStore.getMediaForFamily(rawFamily.id);

    if (rawFamily.sources && Array.isArray(rawFamily.sources)) {
        processedFamily.resolvedSources = rawFamily.sources
            .map(sourceRef => {
                const sourceObject = gedcomStore.getSourceById(sourceRef.sourceId);
                if (sourceObject) {
                    return {
                        ...sourceRef,
                        sourceObject: sourceObject,
                    };
                }
                return null;
            })
            .filter(Boolean);
    } else {
        processedFamily.resolvedSources = [];
    }
}

function fetchAndSetFamily(id) {
    if (!id) {
        currentFamilyProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawFamilyData = gedcomStore.getFamilyById(id);

    if (rawFamilyData) {
        const processedFamily = { ...rawFamilyData };

        processImageUrl(rawFamilyData, processedFamily);
        processFamilyData(rawFamilyData, processedFamily);

        console.log(processedFamily);

        currentFamilyProcessed.value = processedFamily;
    } else {
        currentFamilyProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(async () => {
    console.log('[FamilyDetail] ONMOUNTED');
    fetchAndSetFamily(familyIdFromRoute.value);
});

watch(familyIdFromRoute, (newId) => {
    console.log('[FamilyDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetFamily(newId);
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
        <FamilyDisplay v-else-if="currentFamilyProcessed" :family="currentFamilyProcessed" />
        <div v-else class="text-center p-10">
            <p>Familie nicht gefunden.</p>
        </div>
    </div>
</template>
