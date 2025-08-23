<script setup>
// This component is responsible for loading and processing the data for a single repository.
// It finds all sources in this repository and passes the processed data to the RepositoryDisplay component.

import RepositoryDisplay from '@/views/pages/detail/RepositoryDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Finds all sources that are located in this repository.
 * @param {object} rawRepository - The raw repository object from the store.
 * @param {object} processedRepository - The repository object being processed.
 */
function processSourcesInRepository(rawRepository, processedRepository) {
    const repositoryId = rawRepository.id;
    processedRepository.sourcesInRepository = (gedcomStore.allSourcesArray.value || []).filter((source) => source.repository === repositoryId);
}

/**
 * Processes the standard tabs for the repository (media, sources, notes).
 * @param {object} rawRepository - The raw repository object from the store.
 * @param {object} processedRepository - The repository object being processed.
 */
function processStandardTabs(rawRepository, processedRepository) {
    const id = rawRepository.id;
    processedRepository.displayMedia = (gedcomStore.getMediaForRepository(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedRepository.displaySources = gedcomStore.getSourcesForRepository(id) || [];
    processedRepository.displayNotes = gedcomStore.getNotesForRepository(id) || [];
}

// The pipeline of functions to be executed to process the repository data.
const repositoryProcessingPipeline = [processSourcesInRepository, processStandardTabs];

// Use the entity loader to load and process the repository data.
const { isLoading, processedEntity: currentRepositoryProcessed } = useEntityLoader(gedcomStore.getRepositoryById, repositoryProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <!-- Show the repository display component if the data is loaded. -->
        <RepositoryDisplay v-else-if="currentRepositoryProcessed" :repository="currentRepositoryProcessed" />

        <!-- Show a not found message if the repository could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Repository nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
