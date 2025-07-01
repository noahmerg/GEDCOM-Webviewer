<script setup>
import SourceDisplay from '@/views/pages/detail/SourceDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';

const gedcomStore = useGedcomStore();

function processSourceReferences(rawSource, processedSource) {
    const sourceId = rawSource.id;
    const references = {
        individuals: [],
        families: [],
        media: [],
        locations: [],
        repositories: [],
        notes: [],
        occupations: []
    };

    if (!sourceId) {
        processedSource.sourceReferences = references;
        return;
    }

    // Helferfunktion, um zu prüfen, ob ein `sources`-Array die gesuchte ID enthält
    const hasSourceRef = (entity) => entity.sources?.some((ref) => ref.sourceId === sourceId);

    // Prüfe alle Individuals
    (gedcomStore.allIndividualsArray.value || []).forEach((individual) => {
        let hasReference = false;
        const reasons = [];
        if (hasSourceRef(individual)) {
            hasReference = true;
            reasons.push('Direkte Referenz');
        }
        (individual.facts || []).forEach((fact) => {
            if (hasSourceRef(fact)) {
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
        if (hasSourceRef(family)) {
            hasReference = true;
            reasons.push('Direkte Referenz');
        }
        (family.facts || []).forEach((fact) => {
            if (hasSourceRef(fact)) {
                hasReference = true;
                reasons.push(`Fact: ${fact.tag}`);
            }
        });
        if (hasReference) {
            references.families.push({ ...family, referenceReasons: reasons });
        }
    });

    // Prüfe andere Entitäten
    const checkEntityList = (entityArray, key) => {
        (entityArray.value || []).forEach((entity) => {
            if (hasSourceRef(entity)) {
                references[key].push(entity);
            }
        });
    };

    checkEntityList(gedcomStore.allMediaArray, 'media');
    checkEntityList(gedcomStore.allLocationsArray, 'locations');
    checkEntityList(gedcomStore.allRepositoriesArray, 'repositories');
    checkEntityList(gedcomStore.allNotesArray, 'notes');
    checkEntityList(gedcomStore.allOccupationsArray, 'occupations');

    processedSource.sourceReferences = references;
}

function processRepository(rawSource, processedSource) {
    if (rawSource.repository) {
        processedSource.repositoryObject = gedcomStore.getRepositoryOfSource(rawSource.id);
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
