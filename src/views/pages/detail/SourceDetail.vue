<script setup>
import SourceDisplay from '@/views/pages/detail/SourceDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';

const gedcomStore = useGedcomStore();

function processSourceReferences(rawSource, processedSource) {
    const sourceId = rawSource.id;
    const references = [];

    if (!sourceId) {
        processedSource.sourceReferences = [];
        return;
    }

    const hasSourceRef = (entity) => entity.sources?.some((ref) => ref.sourceId === sourceId);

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

    // 1. Referenzen von Personen und deren Fakten
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        // Direkte Referenz auf die Person (hat typischerweise kein Datum)
        if (hasSourceRef(individual)) {
            references.push(createReferenceObject({ id: `${individual.id}-direct`, tag: 'INDI' }, 'individual', individual));
        }
        // Referenzen auf Fakten der Person
        (individual.facts || []).forEach((fact) => {
            if (hasSourceRef(fact)) {
                references.push(createReferenceObject(fact, 'individual', individual));
            }
        });
    });

    // 2. Referenzen von Familien und deren Fakten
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

    // 3. Direkte Referenzen von anderen Entitäten (haben typischerweise kein Datum)
    const checkEntityList = (entityArray, entityType, nameKey = 'name', idKey = 'id') => {
        (entityArray.value || []).forEach((entity) => {
            if (hasSourceRef(entity)) {
                // BESTIMME DEN NAMEN FÜR DIE ANZEIGE
                let displayName;
                if (entityType === 'note') {
                    // Spezifische Logik für Notizen
                    displayName = `Notiz ${entity[idKey]}`;
                } else {
                    // Bisherige Logik für alle anderen Typen
                    displayName = entity[nameKey] || `Unbenanntes ${entityType}`;
                }

                references.push(
                    createReferenceObject(
                        {
                            id: `${entityType}-${entity[idKey]}`,
                            tag: 'Direkte Referenz',
                            // parentEntity ist hier die Entität selbst.
                            parentEntity: { ...entity, name: displayName }
                        },
                        entityType,
                        { ...entity, name: displayName }
                    )
                );
            }
        });
    };

    // ... Aufrufe von checkEntityList ...
    checkEntityList(gedcomStore.allMediaArray, 'media', 'title');
    checkEntityList(gedcomStore.allLocationsArray, 'location');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repository');
    checkEntityList(gedcomStore.allNotesArray, 'note', 'text', 'id');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupation', 'occupationName', 'id');

    processedSource.sourceReferences = references;
}
function processRepository(rawSource, processedSource) {
    if (rawSource.repository) {
        const repo = gedcomStore.getRepositoryOfSource(rawSource.id);
        processedSource.repositoryObject = repo;
        processedSource.repositoryName = repo?.name || '-';
    }
}

function processStandardTabs(rawSource, processedSource) {
    const id = rawSource.id;
    processedSource.displayMedia = (gedcomStore.getMediaForSource(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedSource.displayNotes = gedcomStore.getNotesForSource(id) || [];
    processedSource.displaySources = gedcomStore.getSourcesForSource(id) || [];
}

const sourceProcessingPipeline = [processRepository, processSourceReferences, processStandardTabs];

const { isLoading, processedEntity: currentSourceProcessed } = useEntityLoader(gedcomStore.getSourceById, sourceProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <SourceDisplay v-else-if="currentSourceProcessed" :source="currentSourceProcessed" />

        <div v-else class="text-center p-10">
            <p>Quelle nicht gefunden.</p>
        </div>
    </div>
</template>

<style scoped></style>
