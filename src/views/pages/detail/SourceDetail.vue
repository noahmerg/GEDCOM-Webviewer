<script setup>
import SourceDisplay from '@/views/pages/detail/SourceDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import Skeleton from 'primevue/skeleton';
import Divider from 'primevue/divider';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const sourceIdFromRoute = computed(() => useRoute().params.id);
const currentSourceProcessed = ref(null);

// Funktion um Referenzen zu sammeln
function collectSourceReferences(sourceId) {
    const references = {
        individuals: [],
        families: [],
        media: [],
        locations: [],
        repositories: [],
        notes: [],
        occupations: []
    };

    // Prüfe alle Individuals
    gedcomStore.allIndividualsArray.value.forEach(individual => {
        let hasReference = false;
        const reasons = [];

        // Direkte Quellen-Referenzen
        if (individual.sources && Array.isArray(individual.sources)) {
            if (individual.sources.some(ref => ref.sourceId === sourceId)) {
                hasReference = true;
                reasons.push('Direkte Referenz');
            }
        }

        // Facts mit Quellen-Referenzen
        if (individual.facts && Array.isArray(individual.facts)) {
            individual.facts.forEach(fact => {
                if (fact.sources && Array.isArray(fact.sources)) {
                    if (fact.sources.some(ref => ref.sourceId === sourceId)) {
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

        // Direkte Quellen-Referenzen
        if (family.sources && Array.isArray(family.sources)) {
            if (family.sources.some(ref => ref.sourceId === sourceId)) {
                hasReference = true;
                reasons.push('Direkte Referenz');
            }
        }

        // Facts mit Quellen-Referenzen
        if (family.facts && Array.isArray(family.facts)) {
            family.facts.forEach(fact => {
                if (fact.sources && Array.isArray(fact.sources)) {
                    if (fact.sources.some(ref => ref.sourceId === sourceId)) {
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
        if (media.sources && Array.isArray(media.sources)) {
            if (media.sources.some(ref => ref.sourceId === sourceId)) {
                references.media.push(media);
            }
        }
    });

    // Prüfe alle Locations
    gedcomStore.allLocationsArray.value.forEach(location => {
        if (location.sources && Array.isArray(location.sources)) {
            if (location.sources.some(ref => ref.sourceId === sourceId)) {
                references.locations.push(location);
            }
        }
    });

    // Prüfe alle Repositories
    gedcomStore.allRepositoriesArray.value.forEach(repository => {
        if (repository.sources && Array.isArray(repository.sources)) {
            if (repository.sources.some(ref => ref.sourceId === sourceId)) {
                references.repositories.push(repository);
            }
        }
    });

    // Prüfe alle Notes
    gedcomStore.allNotesArray.value.forEach(note => {
        if (note.sources && Array.isArray(note.sources)) {
            if (note.sources.some(ref => ref.sourceId === sourceId)) {
                references.notes.push(note);
            }
        }
    });

    // Prüfe alle Occupations
    gedcomStore.allOccupationsArray.value.forEach(occupation => {
        if (occupation.sources && Array.isArray(occupation.sources)) {
            if (occupation.sources.some(ref => ref.sourceId === sourceId)) {
                references.occupations.push(occupation);
            }
        }
    });

    return references;
}

function fetchAndSetSource(id) {
    if (!id) {
        currentSourceProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawSourceData = gedcomStore.getSourceById(id);

    if (rawSourceData) {
        const processedSource = { ...rawSourceData };

        // Repository-Daten hinzufügen
        if (processedSource.repository) {
            processedSource.repositoryObject = gedcomStore.getRepositoryOfSource(id);
        }

        // Notizen, Medien und Quellen hinzufügen
        processedSource.resolvedNotes = gedcomStore.getNotesForSource(id);
        processedSource.resolvedMedia = gedcomStore.getMediaForSource(id);
        processedSource.resolvedSources = gedcomStore.getSourcesForSource ? gedcomStore.getSourcesForSource(id) : [];

        // Referenzen sammeln
        processedSource.sourceReferences = collectSourceReferences(id);

        currentSourceProcessed.value = processedSource;
    } else {
        currentSourceProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log('[SourceDetail]', sourceIdFromRoute.value);
    fetchAndSetSource(sourceIdFromRoute.value);
});

watch(sourceIdFromRoute, (newId) => {
    console.log('[SourceDetail] FOUND NEW ID', newId);
    if (newId) {
        fetchAndSetSource(newId);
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

        <SourceDisplay v-else-if="currentSourceProcessed" :source="currentSourceProcessed" />

        <div v-else class="text-center p-10">
            <p>Quelle nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
