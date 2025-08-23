<script setup>
// This component is responsible for loading and processing the data for a single media object.
// It uses a processing pipeline to enrich the raw media data before passing it to the MediaDisplay component.

import MediaDisplay from '@/views/pages/detail/MediaDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Processes the media tabs (media, sources, notes) for the media object.
 * @param {object} rawMedia - The raw media object from the store.
 * @param {object} processedMedia - The media object being processed.
 */
function processMediaTabs(rawMedia, processedMedia) {
    const id = rawMedia.id;

    processedMedia.fullUrl = generateFullUrl(rawMedia.relativePath);
    processedMedia.displayMedia = (gedcomStore.getMediaForMedia(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedMedia.displaySources = gedcomStore.getSourcesForMedia(id) || [];
    processedMedia.displayNotes = gedcomStore.getNotesForMedia(id) || [];
}

// The pipeline of functions to be executed to process the media data.
const mediaProcessingPipeline = [processMediaTabs];

// Use the entity loader to load and process the media data.
const { isLoading, processedEntity: currentMediaProcessed } = useEntityLoader(gedcomStore.getMediaById, mediaProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <!-- Show the media display component if the data is loaded. -->
        <MediaDisplay v-else-if="currentMediaProcessed" :media="currentMediaProcessed" />

        <!-- Show a not found message if the media could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Medium nicht gefunden.</p>
        </div>
    </div>
</template>
