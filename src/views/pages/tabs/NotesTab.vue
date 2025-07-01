<!-- src/components/tabs/NoteListTab.vue -->
<script setup>
import { defineProps } from 'vue';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';
import Divider from 'primevue/divider';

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
                <div v-for="note in notes" :key="note.id" class="p-4 border rounded-lg">
                    <!-- Der Notiztext. 'whitespace-pre-wrap' behält Zeilenumbrüche bei. -->
                    <p class="text-sm text-gray-600 whitespace-pre-wrap">
                        {{ note.text || 'Fehler beim Anzeigen der Notiz' }}
                    </p>

                    <Divider class="my-2" />

                    <!-- Link zur Detailseite der Notiz -->
                    <div class="mt-2">
                        <RouterLink
                            :to="generateRoute(note.id, 'note')"
                            class="link text-sm"
                        >
                            <i class="pi pi-arrow-up-right" style="font-size: 0.8rem; vertical-align: middle;"></i>
                            <span class="ml-1" style="vertical-align: middle;">Mehr Informationen zur Notiz</span>
                        </RouterLink>
                    </div>
                </div>
            </div>
        </div>
        <p v-else class="text-center p-4 text-gray-500">Keine Notizen erfasst.</p>
    </div>
</template>
