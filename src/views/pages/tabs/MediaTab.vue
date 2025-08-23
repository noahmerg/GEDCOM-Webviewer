<!-- This component is a reusable tab for displaying a list of media objects. -->
<script setup>
import Image from 'primevue/image';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';

// Defines the component's props.
// `media`: An array of media objects to display.
defineProps({
    media: {
        type: Array,
        required: true
    }
});
</script>

<template>
    <div>
        <h3 class="mb-2">Medien</h3>
        <div v-if="media?.length > 0">
            <div class="space-y-4">
                <!-- Loop through each media item and display it in a card. -->
                <div v-for="mediaItem in media" :key="mediaItem.id" class="border rounded-lg p-4">
                    <h4 class="mb-3">
                        <RouterLink :to="generateRoute(mediaItem.id, 'media')" class="font-medium link">
                            {{ mediaItem.title || 'Unbenanntes Medium' }}
                        </RouterLink>
                    </h4>

                    <div class="flex flex-col sm:flex-row gap-4">
                        <div class="w-full sm:w-1/3">
                            <!-- Display an image preview if the media is an image. -->
                            <Image v-if="mediaItem.image && mediaItem.fullUrl" :src="mediaItem.fullUrl" :alt="mediaItem.title" imageClass="w-full rounded-md cursor-pointer" preview />

                            <!-- Display a placeholder for non-image files, which links to the media detail page. -->
                            <RouterLink v-else :to="generateRoute(mediaItem.id, 'media')">
                                <div class="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-md text-center p-4 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                    <i class="pi pi-file text-4xl text-gray-400"></i>
                                </div>
                            </RouterLink>
                        </div>
                        <!-- Display media details. -->
                        <div class="flex-1 text-sm text-gray-600 dark:text-gray-400">
                            <div class="space-y-2">
                                <div v-if="mediaItem.format"><strong>Format:</strong> {{ mediaItem.format }}</div>
                                <div v-if="mediaItem.type"><strong>Typ:</strong> {{ mediaItem.type }}</div>
                                <div v-if="mediaItem.relativePath" class="break-all"><strong>Dateipfad:</strong> {{ mediaItem.relativePath }}</div>
                                <div v-if="mediaItem.image !== undefined"><strong>Ist Bild:</strong> {{ mediaItem.image ? 'Ja' : 'Nein' }}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- Show a message if there are no media to display. -->
        <p v-else class="text-center p-4 text-gray-500">Keine Medien erfasst.</p>
    </div>
</template>
