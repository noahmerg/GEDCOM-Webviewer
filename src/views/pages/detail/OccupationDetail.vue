<script setup>
import OccupationDisplay from '@/views/pages/detail/OccupationDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { createPersonSummary } from '@/utils/personsummary-utils.js';

const gedcomStore = useGedcomStore();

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

function processStandardTabs(rawOccupation, processedOccupation) {
    const id = rawOccupation.id;
    processedOccupation.displayMedia = (gedcomStore.getMediaForOccupation(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedOccupation.displaySources = gedcomStore.getSourcesForOccupation(id) || [];
    processedOccupation.displayNotes = gedcomStore.getNotesForOccupation(id) || [];
}

const occupationProcessingPipeline = [processPeopleWithOccupation, processStandardTabs];

const { isLoading, processedEntity: currentOccupationProcessed } = useEntityLoader(gedcomStore.getOccupationById, occupationProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <OccupationDisplay v-else-if="currentOccupationProcessed" :occupation="currentOccupationProcessed" />

        <div v-else class="text-center p-10">
            <p>Beruf nicht gefunden.</p>
        </div>
    </div>
</template>
