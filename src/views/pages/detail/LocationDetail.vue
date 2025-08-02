<script setup>
import LocationDisplay from '@/views/pages/detail/LocationDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { getFormattedDate } from '@/utils/date-utils.js';

const gedcomStore = useGedcomStore();

function processCoordinates(rawLocation, processedLocation) {
    processedLocation.displayLatitude = rawLocation.latitude === 0 ? '-' : rawLocation.latitude;
    processedLocation.displayLongitude = rawLocation.longitude === 0 ? '-' : rawLocation.longitude;
}

function processLocationReferences(rawLocation, processedLocation) {
    const locationId = rawLocation.id;
    if (!locationId) {
        processedLocation.locationReferences = [];
        return;
    }

    const references = [];

    // Helferfunktion, um einen Fakt aufzubereiten
    const processFactReference = (fact, parentEntity, entityType) => {
        return {
            ...fact,
            displayLabel: getDisplayLabelForFact(fact),
            displayDate: getFormattedDate(fact.date),
            parentEntity,
            entityType
        };
    };

    // Individuen durchsuchen
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        (individual.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push(processFactReference(fact, individual, 'individual'));
            }
        });
    });

    // Familien durchsuchen
    (gedcomStore.allFamiliesArray.value || []).forEach((family) => {
        (family.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push(processFactReference(fact, family, 'family'));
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

const locationProcessingPipeline = [processCoordinates, processLocationReferences, processStandardTabs];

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
