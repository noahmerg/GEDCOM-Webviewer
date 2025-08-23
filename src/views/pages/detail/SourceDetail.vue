<script setup>
// This component is responsible for loading and processing the data for a single source.
// It finds all references to this source from other entities and passes the processed data to the SourceDisplay component.

import SourceDisplay from '@/views/pages/detail/SourceDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Finds all references to this source from other entities.
 * @param {object} rawSource - The raw source object from the store.
 * @param {object} processedSource - The source object being processed.
 */
function processSourceReferences(rawSource, processedSource) {
    const sourceId = rawSource.id;
    const references = [];

    if (!sourceId) {
        processedSource.sourceReferences = [];
        return;
    }

    // Helper function to check if an entity has a reference to the source.
    const hasSourceRef = (entity) => entity.sources?.some((ref) => ref.sourceId === sourceId);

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
            ref.id = `${parentEntity.id}-${ref.tag}-${Math.random()}`;
        }
        return ref;
    };

    // 1. References from individuals and their facts
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        // Direct reference to the person (typically has no date)
        if (hasSourceRef(individual)) {
            references.push(createReferenceObject({ id: `${individual.id}-direct`, tag: 'INDI' }, 'individual', individual));
        }
        // References to facts of the person
        (individual.facts || []).forEach((fact) => {
            if (hasSourceRef(fact)) {
                references.push(createReferenceObject(fact, 'individual', individual));
            }
        });
    });

    // 2. References from families and their facts
    (gedcomStore.allFamiliesArray.value || []).forEach((family) => {
        if (hasSourceRef(family)) {
            references.push(createReferenceObject({ id: `${family.id}-direct`, tag: 'FAM' }, 'family', family));
        }
        (family.facts || []).forEach((fact) => {
            if (hasSourceRef(fact)) {
                references.push(createReferenceObject(fact, 'family', family));
            }
        });
    });

    // 3. Direct references from other entities (typically have no date)
    const checkEntityList = (entityArray, entityType, nameKey = 'name', idKey = 'id') => {
        (entityArray.value || []).forEach((entity) => {
            if (hasSourceRef(entity)) {
                // Determine the display name
                let displayName;
                if (entityType === 'note') {
                    // Specific logic for notes
                    displayName = `Notiz ${entity[idKey]}`;
                } else {
                    // Previous logic for all other types
                    displayName = entity[nameKey] || `Unbenanntes ${entityType}`;
                }

                references.push(
                    createReferenceObject(
                        {
                            id: `${entityType}-${entity[idKey]}`,
                            tag: 'Direkte Referenz',
                            // parentEntity is the entity itself here.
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
    checkEntityList(gedcomStore.allLocationsArray, 'location');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repository');
    checkEntityList(gedcomStore.allNotesArray, 'note', 'text', 'id');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupation', 'occupationName', 'id');

    processedSource.sourceReferences = references;
}

/**
 * Processes the repository of the source.
 * @param {object} rawSource - The raw source object from the store.
 * @param {object} processedSource - The source object being processed.
 */
function processRepository(rawSource, processedSource) {
    if (rawSource.repository) {
        const repo = gedcomStore.getRepositoryOfSource(rawSource.id);
        processedSource.repositoryObject = repo;
        processedSource.repositoryName = repo?.name || '-';
    }
}

/**
 * Processes the standard tabs for the source (media, notes, other sources).
 * @param {object} rawSource - The raw source object from the store.
 * @param {object} processedSource - The source object being processed.
 */
function processStandardTabs(rawSource, processedSource) {
    const id = rawSource.id;
    processedSource.displayMedia = (gedcomStore.getMediaForSource(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedSource.displayNotes = gedcomStore.getNotesForSource(id) || [];
    processedSource.displaySources = gedcomStore.getSourcesForSource(id) || [];
}

// The pipeline of functions to be executed to process the source data.
const sourceProcessingPipeline = [processRepository, processSourceReferences, processStandardTabs];

// Use the entity loader to load and process the source data.
const { isLoading, processedEntity: currentSourceProcessed } = useEntityLoader(gedcomStore.getSourceById, sourceProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <!-- Show the source display component if the data is loaded. -->
        <SourceDisplay v-else-if="currentSourceProcessed" :source="currentSourceProcessed" />

        <!-- Show a not found message if the source could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Quelle nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
