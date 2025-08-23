<script setup>
// This component is responsible for loading and processing the data for a single location.
// It uses a processing pipeline to enrich the raw location data before passing it to the LocationDisplay component.

import LocationDisplay from '@/views/pages/detail/LocationDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { getFormattedDate } from '@/utils/date-utils.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Processes the coordinates of the location.
 * @param {object} rawLocation - The raw location object from the store.
 * @param {object} processedLocation - The location object being processed.
 */
function processCoordinates(rawLocation, processedLocation) {
    processedLocation.displayLatitude = rawLocation.latitude === 0 ? '-' : rawLocation.latitude;
    processedLocation.displayLongitude = rawLocation.longitude === 0 ? '-' : rawLocation.longitude;
}

/**
 * Finds all references to this location in the facts of individuals and families.
 * @param {object} rawLocation - The raw location object from the store.
 * @param {object} processedLocation - The location object being processed.
 */
function processLocationReferences(rawLocation, processedLocation) {
    const locationId = rawLocation.id;
    if (!locationId) {
        processedLocation.locationReferences = [];
        return;
    }

    const references = [];

    // Helper function to process a fact reference.
    const processFactReference = (fact, parentEntity, entityType) => {
        return {
            ...fact,
            displayLabel: getDisplayLabelForFact(fact),
            displayDate: getFormattedDate(fact.date),
            parentEntity,
            entityType
        };
    };

    // Search through all individuals.
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        (individual.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push(processFactReference(fact, individual, 'individual'));
            }
        });
    });

    // Search through all families.
    (gedcomStore.allFamiliesArray.value || []).forEach((family) => {
        (family.facts || []).forEach((fact) => {
            if (fact.location === locationId) {
                references.push(processFactReference(fact, family, 'family'));
            }
        });
    });

    processedLocation.locationReferences = references;
}

/**
 * Processes the standard tabs for the location (media, sources, notes).
 * @param {object} rawLocation - The raw location object from the store.
 * @param {object} processedLocation - The location object being processed.
 */
function processStandardTabs(rawLocation, processedLocation) {
    const id = rawLocation.id;
    processedLocation.displayMedia = (gedcomStore.getMediaForLocation(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedLocation.displaySources = gedcomStore.getSourcesForLocation(id) || [];
    processedLocation.displayNotes = gedcomStore.getNotesForLocation(id) || [];
}

// The pipeline of functions to be executed to process the location data.
const locationProcessingPipeline = [processCoordinates, processLocationReferences, processStandardTabs];

// Use the entity loader to load and process the location data.
const { isLoading, processedEntity: currentLocationProcessed } = useEntityLoader(gedcomStore.getLocationById, locationProcessingPipeline);
</script>

<template>
    <!-- Show a skeleton loader while the data is loading. -->
    <div v-if="isLoading" class="text-center">
        <DetailSkeleton />
    </div>

    <!-- Show the location display component if the data is loaded. -->
    <LocationDisplay v-else-if="currentLocationProcessed" :location="currentLocationProcessed" />

    <!-- Show a not found message if the location could not be loaded. -->
    <div v-else class="text-center p-10">
        <p>Ort nicht gefunden.</p>
    </div>
</template>
