<script setup>
import RepositoryDisplay from '@/views/pages/detail/RepositoryDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

function processSourcesInRepository(rawRepository, processedRepository) {
    const repositoryId = rawRepository.id;
    processedRepository.sourcesInRepository = (gedcomStore.allSourcesArray.value || []).filter((source) => source.repository === repositoryId);
}

function processStandardTabs(rawRepository, processedRepository) {
    const id = rawRepository.id;
    processedRepository.displayMedia = (gedcomStore.getMediaForRepository(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedRepository.displaySources = gedcomStore.getSourcesForRepository(id) || [];
    processedRepository.displayNotes = gedcomStore.getNotesForRepository(id) || [];
}

const repositoryProcessingPipeline = [processSourcesInRepository, processStandardTabs];

const { isLoading, processedEntity: currentRepositoryProcessed } = useEntityLoader(gedcomStore.getRepositoryById, repositoryProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <RepositoryDisplay v-else-if="currentRepositoryProcessed" :repository="currentRepositoryProcessed" />

        <div v-else class="text-center p-10">
            <p>Repository nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
