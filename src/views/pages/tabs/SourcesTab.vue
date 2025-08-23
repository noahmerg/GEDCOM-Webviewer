<!-- This component is a reusable tab for displaying a list of source references. -->
<script setup>
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';

// Defines the component's props.
// `sources`: An array of source reference objects to display.
defineProps({
    sources: {
        type: Array,
        required: true
    }
});
</script>

<template>
    <div>
        <h3 class="mb-2">Quellen</h3>
        <div v-if="sources?.length > 0">
            <div class="space-y-4">
                <!-- Loop through each source reference and display it in a card. -->
                <div v-for="sourceRef in sources" :key="`${sourceRef.sourceId}-${sourceRef.page || 'no-page'}`" class="border rounded-lg p-4">
                    <h4 class="mb-2">
                        <RouterLink :to="generateRoute(sourceRef.sourceId, 'source')" class="font-medium link">
                            {{ sourceRef.sourceObject?.title || 'Unbenannte Quelle' }}
                        </RouterLink>
                    </h4>

                    <div class="space-y-2">
                        <!-- Detail Information -->
                        <div class="text-sm text-gray-600 space-y-1">
                            <div v-if="sourceRef.page"><strong>Seite:</strong> {{ sourceRef.page }}</div>
                            <div v-if="sourceRef.textFromCitation"><strong>Zitat:</strong> {{ sourceRef.textFromCitation }}</div>
                            <div v-if="sourceRef.sourceObject?.author"><strong>Autor:</strong> {{ sourceRef.sourceObject.author }}</div>
                            <div v-if="sourceRef.sourceObject?.publication"><strong>Publikation:</strong> {{ sourceRef.sourceObject.publication }}</div>
                            <div v-if="sourceRef.sourceObject?.abbreviation"><strong>Abkürzung:</strong> {{ sourceRef.sourceObject.abbreviation }}</div>
                            <div v-if="sourceRef.sourceObject?.text"><strong>Text:</strong> {{ sourceRef.sourceObject.text }}</div>
                        </div>

                        <!-- Quality Badge -->
                        <span v-if="sourceRef.quality && sourceRef.quality !== 'UNKNOWN'" class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                            {{ sourceRef.quality }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <!-- Show a message if there are no sources to display. -->
        <p v-else class="text-center p-4 text-gray-500">Keine Quellen erfasst.</p>
    </div>
</template>
