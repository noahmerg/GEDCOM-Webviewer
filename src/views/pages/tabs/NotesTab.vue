<!-- This component is a reusable tab for displaying a list of notes. -->
<script setup>
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';
import Divider from 'primevue/divider';

// Defines the component's props.
// `notes`: An array of note objects to display.
defineProps({
    notes: {
        type: Array,
        required: true
    }
});
</script>

<template>
    <div>
        <h3 class="mb-2">Notizen</h3>
        <div v-if="notes?.length > 0">
            <div class="space-y-4">
                <!-- Loop through each note and display it in a card. -->
                <div v-for="note in notes" :key="note.id" class="p-4 border rounded-lg">
                    <!-- The note text. 'whitespace-pre-wrap' preserves line breaks. -->
                    <p class="text-sm text-gray-600 whitespace-pre-wrap">
                        {{ note.text || 'Fehler beim Anzeigen der Notiz' }}
                    </p>

                    <Divider class="my-2" />

                    <!-- Link to the detail page of the note. -->
                    <div class="mt-2">
                        <RouterLink :to="generateRoute(note.id, 'note')" class="link text-sm">
                            <i class="pi pi-arrow-up-right" style="font-size: 0.8rem; vertical-align: middle"></i>
                            <span class="ml-1" style="vertical-align: middle">Mehr Informationen zur Notiz</span>
                        </RouterLink>
                    </div>
                </div>
            </div>
        </div>
        <!-- Show a message if there are no notes to display. -->
        <p v-else class="text-center p-4 text-gray-500">Keine Notizen erfasst.</p>
    </div>
</template>
