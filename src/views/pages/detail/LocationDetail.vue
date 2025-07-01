<script setup>
import LocationDisplay from '@/views/pages/detail/LocationDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

function processLocationReferences(rawLocation, processedLocation) {
    const locationId = rawLocation.id;
    if (!locationId) {
        processedLocation.locationReferences = [];
        return;
    }

    const references = [];

    const individuals = gedcomStore.allIndividualsArray.value || [];
    individuals.forEach((individual) => {
        (individual.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push({
                    ...fact,
                    parentEntity: individual,
                    entityType: 'individual'
                });
            }
        });
    });

    const families = gedcomStore.allFamiliesArray.value || [];
    families.forEach((family) => {
        (family.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push({
                    ...fact,
                    parentEntity: family,
                    entityType: 'family'
                });
            }
        });
    });

    processedLocation.locationReferences = references;
}

function processStandardTabs(rawLocation, processedLocation) {
    const id = rawLocation.id;
    processedLocation.displayMedia = (gedcomStore.getMediaForLocation(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedLocation.displaySources = gedcomStore.getSourcesForLocation(id) || [];
    processedLocation.displayNotes = gedcomStore.getNotesForLocation(id) || [];
}

const locationProcessingPipeline = [processLocationReferences, processStandardTabs];

const { isLoading, processedEntity: currentLocationProcessed } = useEntityLoader(gedcomStore.getLocationById, locationProcessingPipeline);
</script>

<template>
    <div v-if="isLoading" class="text-center">
        <DetailSkeleton />
    </div>

    <LocationDisplay v-else-if="currentLocationProcessed" :location="currentLocationProcessed" />

    <div v-else class="text-center p-10">
        <p>Ort nicht gefunden.</p>
    </div>
</template>
