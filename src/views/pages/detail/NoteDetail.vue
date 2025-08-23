<script setup>
// This component is responsible for loading and processing the data for a single note.
// It finds all references to this note from other entities and passes the processed data to the NoteDisplay component.

import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Creates a unified, flat list of all references to a note.
 * This function is analogous to `processSourceReferences`.
 * @param {object} rawNote - The raw note object from the store.
 * @param {object} processedNote - The note object being processed.
 */
function processNoteReferences(rawNote, processedNote) {
    const noteId = rawNote.id;
    const references = [];

    if (!noteId) {
        processedNote.noteReferences = [];
        return;
    }

    // Helper function to check if an entity has a reference to the note.
    const hasNoteRef = (entity) => entity.notes?.includes(noteId);

    // Helper function to create a reference object.
    const createReferenceObject = (baseObject, entityType, parentEntity) => {
        const ref = {
            ...baseObject,
            entityType: entityType,
            parentEntity: parentEntity,
            displayDate: baseObject.date?.formattedDate || '-',
            place: baseObject.placeString ? { name: baseObject.placeString } : null
        };
        if (!ref.id) {
            ref.id = `${parentEntity.id}-${baseObject.tag}-${Math.random()}`;
        }
        return ref;
    };

    // Search through all individuals and their facts.
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        if (hasNoteRef(individual)) {
            references.push(createReferenceObject({ id: `${individual.id}-direct`, tag: 'INDI' }, 'individual', individual));
        }
        (individual.facts || []).forEach((fact) => {
            if (hasNoteRef(fact)) {
                references.push(createReferenceObject(fact, 'individual', individual));
            }
        });
    });

    // Search through all families and their facts.
    (gedcomStore.allFamiliesArray.value || []).forEach((family) => {
        if (hasNoteRef(family)) {
            references.push(createReferenceObject({ id: `${family.id}-direct`, tag: 'FAM' }, 'family', family));
        }
        (family.facts || []).forEach((fact) => {
            if (hasNoteRef(fact)) {
                references.push(createReferenceObject(fact, 'family', family));
            }
        });
    });

    // Helper function to check a list of entities for note references.
    const checkEntityList = (entityArray, entityType, nameKey = 'name', idKey = 'id') => {
        (entityArray.value || []).forEach((entity) => {
            if (hasNoteRef(entity)) {
                let displayName;
                if (entityType === 'note') {
                    displayName = `Notiz ${entity[idKey]}`;
                } else {
                    displayName = entity[nameKey] || `Unbenanntes ${entityType}`;
                }

                references.push(
                    createReferenceObject(
                        {
                            id: `${entityType}-${entity[idKey]}`,
                            tag: 'Direkte Referenz',
                            parentEntity: { ...entity, name: displayName }
                        },
                        entityType,
                        { ...entity, name: displayName }
                    )
                );
            }
        });
    };

    // Check all relevant entity lists.
    checkEntityList(gedcomStore.allMediaArray, 'media', 'title');
    checkEntityList(gedcomStore.allSourcesArray, 'source', 'title');
    checkEntityList(gedcomStore.allLocationsArray, 'location');
    checkEntityList(gedcomStore.allNotesArray, 'note', 'text', 'id');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repository');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupation', 'occupationName');

    processedNote.noteReferences = references;
}

/**
 * Loads the standard data for the media and sources tabs.
 * @param {object} rawNote - The raw note object from the store.
 * @param {object} processedNote - The note object being processed.
 */
function processStandardTabs(rawNote, processedNote) {
    const id = rawNote.id;
    processedNote.displayMedia = (gedcomStore.getMediaForNote(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedNote.displaySources = gedcomStore.getSourcesForNote(id) || [];
    processedNote.displayNotes = gedcomStore.getNotesForNote(id) || [];
}

// The pipeline of functions to be executed to process the note data.
const noteProcessingPipeline = [processNoteReferences, processStandardTabs];

// Use the entity loader to load and process the note data.
const { isLoading, processedEntity: currentNoteProcessed } = useEntityLoader(gedcomStore.getNoteById, noteProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>
        <!-- Show the note display component if the data is loaded. -->
        <NoteDisplay v-else-if="currentNoteProcessed" :note="currentNoteProcessed" />
        <!-- Show a not found message if the note could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Notiz nicht gefunden.</p>
        </div>
    </div>
</template>