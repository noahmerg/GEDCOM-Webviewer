<script setup>
// This component is responsible for loading and processing the data for a single occupation.
// It finds all people with this occupation and passes the processed data to the OccupationDisplay component.

import OccupationDisplay from '@/views/pages/detail/OccupationDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { createPersonSummary } from '@/utils/personsummary-utils.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Finds all people who have this occupation.
 * @param {object} rawOccupation - The raw occupation object from the store.
 * @param {object} processedOccupation - The occupation object being processed.
 */
function processPeopleWithOccupation(rawOccupation, processedOccupation) {
    const occupationId = rawOccupation.id;
    const occupationName = rawOccupation.occupationName;

    const people = gedcomStore.allIndividualsArray.value.filter((individual) => {
        if (individual.occupations?.includes(occupationId)) {
            return true;
        }
        return !!individual.facts?.some((fact) => fact.tag === 'OCCU' && fact.value === occupationName);
    });

    processedOccupation.peopleWithOccupation = people.map(createPersonSummary);
}

/**
 * Processes the standard tabs for the occupation (media, sources, notes).
 * @param {object} rawOccupation - The raw occupation object from the store.
 * @param {object} processedOccupation - The occupation object being processed.
 */
function processStandardTabs(rawOccupation, processedOccupation) {
    const id = rawOccupation.id;
    processedOccupation.displayMedia = (gedcomStore.getMediaForOccupation(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedOccupation.displaySources = gedcomStore.getSourcesForOccupation(id) || [];
    processedOccupation.displayNotes = gedcomStore.getNotesForOccupation(id) || [];
}

// The pipeline of functions to be executed to process the occupation data.
const occupationProcessingPipeline = [processPeopleWithOccupation, processStandardTabs];

// Use the entity loader to load and process the occupation data.
const { isLoading, processedEntity: currentOccupationProcessed } = useEntityLoader(gedcomStore.getOccupationById, occupationProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <!-- Show the occupation display component if the data is loaded. -->
        <OccupationDisplay v-else-if="currentOccupationProcessed" :occupation="currentOccupationProcessed" />

        <!-- Show a not found message if the occupation could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Beruf nicht gefunden.</p>
        </div>
    </div>
</template>
