<script setup>
import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const noteIdFromRoute = computed(() => useRoute().params.id);
const currentNoteProcessed = ref(null);

function fetchAndSetNote(id) {
    if (!id) {
        currentNoteProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawNoteData = gedcomStore.getNoteById(id);

    if (rawNoteData) {
        currentNoteProcessed.value = { ...rawNoteData };
    } else {
        currentNoteProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log(['NoteDetail'], noteIdFromRoute.value);
    fetchAndSetNote(noteIdFromRoute.value);
});

watch(noteIdFromRoute, (newId) => {
    console.log('[NoteDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetNote(newId);
    }
});
</script>

<template>
    <NoteDisplay v-if="currentNoteProcessed" :note="currentNoteProcessed" />
</template>

<style scoped></style>
