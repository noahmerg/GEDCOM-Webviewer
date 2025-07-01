<script setup>
import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

function processNoteReferences(rawNote, processedNote) {
    const noteId = rawNote.id;
    const references = {
        individuals: [],
        families: [],
        media: [],
        locations: [],
        repositories: [],
        sources: [],
        occupations: []
    };

    if (!noteId) {
        processedNote.noteReferences = references;
        return;
    }

    // Prüfe alle Individuals
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        let hasReference = false;
        const reasons = [];
        if (individual.notes?.includes(noteId)) {
            hasReference = true;
            reasons.push('Direkte Referenz');
        }
        (individual.facts || []).forEach((fact) => {
            if (fact.notes?.includes(noteId)) {
                hasReference = true;
                reasons.push(`Fact: ${fact.tag}`);
            }
        });
        if (hasReference) {
            references.individuals.push({ ...individual, referenceReasons: reasons });
        }
    });

    // Prüfe alle Families
    (gedcomStore.allFamiliesArray.value || []).forEach((family) => {
        let hasReference = false;
        const reasons = [];
        if (family.notes?.includes(noteId)) {
            hasReference = true;
            reasons.push('Direkte Referenz');
        }
        (family.facts || []).forEach((fact) => {
            if (fact.notes?.includes(noteId)) {
                hasReference = true;
                reasons.push(`Fact: ${fact.tag}`);
            }
        });
        if (hasReference) {
            references.families.push({ ...family, referenceReasons: reasons });
        }
    });

    // Prüfe andere Entitäten (einfachere Prüfung)
    const checkEntityList = (entityArray, key) => {
        (entityArray.value || []).forEach((entity) => {
            if (entity.notes?.includes(noteId)) {
                references[key].push(entity);
            }
        });
    };

    checkEntityList(gedcomStore.allMediaArray, 'media');
    checkEntityList(gedcomStore.allSourcesArray, 'sources');
    checkEntityList(gedcomStore.allLocationsArray, 'locations');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repositories');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupations');

    processedNote.noteReferences = references;
}

// --- STANDARDISIERTE PROCESS-FUNKTION FÜR GEMEINSAME TABS ---
/**
 * Lädt die Standard-Daten für die Medien- und Quellen-Tabs.
 * Eine Notiz kann keine weiteren Notizen haben, daher wird `displayNotes` hier weggelassen.
 */
function processStandardTabs(rawNote, processedNote) {
    const id = rawNote.id;
    processedNote.displayMedia = (gedcomStore.getMediaForNote(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedNote.displaySources = gedcomStore.getSourcesForNote(id) || [];
    processedNote.displayNotes = gedcomStore.getNotesForNote(id) || [];
}

const noteProcessingPipeline = [processNoteReferences, processStandardTabs];

const { isLoading, processedEntity: currentNoteProcessed } = useEntityLoader(gedcomStore.getNoteById, noteProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <NoteDisplay v-else-if="currentNoteProcessed" :note="currentNoteProcessed" />

        <div v-else class="text-center p-10">
            <p>Notiz nicht gefunden.</p>
        </div>
    </div>
</template>
