<script setup>
import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

/**
 * Erstellt eine einheitliche, flache Liste aller Referenzen auf eine Notiz.
 * Diese Funktion ist analog zur `processSourceReferences` aufgebaut.
 */
function processNoteReferences(rawNote, processedNote) {
    const noteId = rawNote.id;
    const references = [];

    if (!noteId) {
        processedNote.noteReferences = [];
        return;
    }

    const hasNoteRef = (entity) => entity.notes?.includes(noteId);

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

    // Alle relevanten Listen prüfen
    checkEntityList(gedcomStore.allMediaArray, 'media', 'title');
    checkEntityList(gedcomStore.allSourcesArray, 'source', 'title'); // Quellen hinzugefügt
    checkEntityList(gedcomStore.allLocationsArray, 'location');
    checkEntityList(gedcomStore.allNotesArray, 'note', 'text', 'id');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repository');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupation', 'occupationName');

    processedNote.noteReferences = references;
}

/**
 * Lädt die Standard-Daten für die Medien- und Quellen-Tabs.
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
