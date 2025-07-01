<script setup>
import MediaDisplay from '@/views/pages/detail/MediaDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

function processMediaTabs(rawMedia, processedMedia) {
    const id = rawMedia.id;

    processedMedia.fullUrl = generateFullUrl(rawMedia.relativePath);
    processedMedia.displayMedia = (gedcomStore.getMediaForMedia(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedMedia.displaySources = gedcomStore.getSourcesForMedia(id) || [];
    processedMedia.displayNotes = gedcomStore.getNotesForMedia(id) || [];
}

const mediaProcessingPipeline = [processMediaTabs];

const { isLoading, processedEntity: currentMediaProcessed } = useEntityLoader(gedcomStore.getMediaById, mediaProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <MediaDisplay v-else-if="currentMediaProcessed" :media="currentMediaProcessed" />

        <div v-else class="text-center p-10">
            <p>Medium nicht gefunden.</p>
        </div>
    </div>
</template>
