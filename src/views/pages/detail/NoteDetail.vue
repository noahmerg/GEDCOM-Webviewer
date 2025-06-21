<script setup>
import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import Skeleton from 'primevue/skeleton';
import Divider from 'primevue/divider';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const noteIdFromRoute = computed(() => useRoute().params.id);
const currentNoteProcessed = ref(null);

// Funktion um Referenzen zu sammeln
function collectNoteReferences(noteId) {
    const references = {
        individuals: [],
        families: [],
        media: [],
        locations: [],
        repositories: [],
        sources: [],
        occupations: []
    };

    // Prüfe alle Individuals
    gedcomStore.allIndividualsArray.value.forEach(individual => {
        let hasReference = false;
        const reasons = [];

        // Direkte Notiz-Referenzen
        if (individual.notes && Array.isArray(individual.notes)) {
            if (individual.notes.includes(noteId)) {
                hasReference = true;
                reasons.push('Direkte Referenz');
            }
        }

        // Facts mit Notiz-Referenzen
        if (individual.facts && Array.isArray(individual.facts)) {
            individual.facts.forEach(fact => {
                if (fact.notes && Array.isArray(fact.notes)) {
                    if (fact.notes.includes(noteId)) {
                        hasReference = true;
                        reasons.push(`Fact: ${fact.tag} (${fact.type || 'Standard'})`);
                    }
                }
            });
        }

        if (hasReference) {
            references.individuals.push({
                ...individual,
                referenceReasons: reasons
            });
        }
    });

    // Prüfe alle Families
    gedcomStore.allFamiliesArray.value.forEach(family => {
        let hasReference = false;
        const reasons = [];

        // Direkte Notiz-Referenzen
        if (family.notes && Array.isArray(family.notes)) {
            if (family.notes.includes(noteId)) {
                hasReference = true;
                reasons.push('Direkte Referenz');
            }
        }

        // Facts mit Notiz-Referenzen
        if (family.facts && Array.isArray(family.facts)) {
            family.facts.forEach(fact => {
                if (fact.notes && Array.isArray(fact.notes)) {
                    if (fact.notes.includes(noteId)) {
                        hasReference = true;
                        reasons.push(`Fact: ${fact.tag} (${fact.type || 'Standard'})`);
                    }
                }
            });
        }

        if (hasReference) {
            references.families.push({
                ...family,
                referenceReasons: reasons
            });
        }
    });

    // Prüfe alle Media
    gedcomStore.allMediaArray.value.forEach(media => {
        if (media.notes && Array.isArray(media.notes)) {
            if (media.notes.includes(noteId)) {
                references.media.push(media);
            }
        }
    });

    // Prüfe alle Sources
    gedcomStore.allSourcesArray.value.forEach(source => {
        if (source.notes && Array.isArray(source.notes)) {
            if (source.notes.includes(noteId)) {
                references.sources.push(source);
            }
        }
    });

    // Prüfe alle Locations
    gedcomStore.allLocationsArray.value.forEach(location => {
        if (location.notes && Array.isArray(location.notes)) {
            if (location.notes.includes(noteId)) {
                references.locations.push(location);
            }
        }
    });

    // Prüfe alle Repositories
    gedcomStore.allRepositoriesArray.value.forEach(repository => {
        if (repository.notes && Array.isArray(repository.notes)) {
            if (repository.notes.includes(noteId)) {
                references.repositories.push(repository);
            }
        }
    });

    // Prüfe alle Occupations
    gedcomStore.allOccupationsArray.value.forEach(occupation => {
        if (occupation.notes && Array.isArray(occupation.notes)) {
            if (occupation.notes.includes(noteId)) {
                references.occupations.push(occupation);
            }
        }
    });

    return references;
}

function fetchAndSetNote(id) {
    if (!id) {
        currentNoteProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawNoteData = gedcomStore.getNoteById(id);

    if (rawNoteData) {
        const processedNote = { ...rawNoteData };

        // Medien und Quellen hinzufügen
        processedNote.resolvedMedia = gedcomStore.getResolvedMediaForEntity(rawNoteData);
        processedNote.resolvedSources = gedcomStore.getResolvedSourcesForEntity(rawNoteData);

        // Referenzen sammeln
        processedNote.noteReferences = collectNoteReferences(id);

        currentNoteProcessed.value = processedNote;
    } else {
        currentNoteProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log('[NoteDetail]', noteIdFromRoute.value);
    fetchAndSetNote(noteIdFromRoute.value);
});

watch(noteIdFromRoute, (newId) => {
    console.log('[NoteDetail] FOUND NEW ID', newId);
    if (newId) {
        fetchAndSetNote(newId);
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div class="card p-4 md:p-6">
                <div class="mb-6">
                    <Skeleton width="40%" height="1.75rem"></Skeleton>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 lg:w-1/4">
                        <div class="flex flex-col gap-6">
                            <Skeleton width="100%" height="80px" class="rounded-lg"></Skeleton>
                            <Skeleton width="100%" height="120px" class="rounded-lg"></Skeleton>
                        </div>
                    </div>
                    <Divider layout="vertical" />
                    <div class="flex-1">
                        <div class="h-full">
                            <Skeleton width="100%" height="100%"></Skeleton>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <NoteDisplay v-else-if="currentNoteProcessed" :note="currentNoteProcessed" />

        <div v-else class="text-center p-10">
            <p>Notiz nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
