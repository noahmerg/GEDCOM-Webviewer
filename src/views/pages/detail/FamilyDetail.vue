<script setup>
// This component is responsible for loading and processing the data for a single family.
// It uses a processing pipeline to enrich the raw family data before passing it to the FamilyDisplay component.

// --- IMPORTS ---
import FamilyDisplay from '@/views/pages/detail/FamilyDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { createPersonSummary } from '@/utils/personsummary-utils.js';

const gedcomStore = useGedcomStore();

// --- Data Processing Pipeline ---

/**
 * Processes the husband and wife of the family, creating summary objects for them.
 * @param {object} rawFamily - The raw family object from the store.
 * @param {object} processedFamily - The family object being processed.
 */
function processHusbandAndWife(rawFamily, processedFamily) {
    if (rawFamily.husband) {
        processedFamily.husbandObject = createPersonSummary(gedcomStore.getIndividualById(rawFamily.husband));
    }
    if (rawFamily.wife) {
        processedFamily.wifeObject = createPersonSummary(gedcomStore.getIndividualById(rawFamily.wife));
    }
    processedFamily.displayHusbandName = processedFamily.husbandObject ? `${processedFamily.husbandObject.givenName} ${processedFamily.husbandObject.surname}` : '–';
    processedFamily.displayWifeName = processedFamily.wifeObject ? `${processedFamily.wifeObject.givenName} ${processedFamily.wifeObject.surname}` : '–';
}

/**
 * Processes the children of the family, creating summary objects for them.
 * @param {object} rawFamily - The raw family object from the store.
 * @param {object} processedFamily - The family object being processed.
 */
function processChildren(rawFamily, processedFamily) {
    const children = (gedcomStore.getChildrenOfFamily(rawFamily.id) || []).map(createPersonSummary);
    processedFamily.childrenObjects = children;
    processedFamily.displayChildrenCount = children.length > 0 ? `${children.length} Kind${children.length !== 1 ? 'er' : ''}` : 'Keine Kinder';
}

/**
 * Processes the facts of the family, creating display labels and formatted dates.
 * @param {object} rawFamily - The raw family object from the store.
 * @param {object} processedFamily - The family object being processed.
 */
function processFamilyFacts(rawFamily, processedFamily) {
    const facts = gedcomStore.getFactsForFamily(rawFamily.id) || [];
    processedFamily.processedFacts = facts.map((fact) => ({
        ...fact,
        displayLabel: getDisplayLabelForFact(fact),
        displayDate: getFormattedDate(fact.date),
        displayLocation: fact.resolvedLocation?.name || fact.placeString || '-'
    }));
}

/**
 * Processes marriage and divorce information for the family.
 * @param {object} rawFamily - The raw family object from the store.
 * @param {object} processedFamily - The family object being processed.
 */
function processMarriageAndDivorce(rawFamily, processedFamily) {
    processedFamily.displayMarriageDate = getFormattedDate(rawFamily.marriageDate);
    processedFamily.displayDivorceDate = getFormattedDate(rawFamily.divorceDate);

    const marriageFact = (processedFamily.processedFacts || []).find((f) => f.tag === 'MARR');
    processedFamily.displayMarriageLocation = marriageFact?.displayLocation || '–';

    const divorceFact = (processedFamily.processedFacts || []).find((f) => f.tag === 'DIV');
    processedFamily.displayDivorceLocation = divorceFact?.displayLocation || '–';
}

/**
 * Processes standard tabs for the family (media, sources, notes).
 * @param {object} rawFamily - The raw family object from the store.
 * @param {object} processedFamily - The family object being processed.
 */
function processStandardTabs(rawFamily, processedFamily) {
    const id = rawFamily.id;
    processedFamily.displayMedia = (gedcomStore.getMediaForFamily(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedFamily.displaySources = gedcomStore.getSourcesForFamily(id) || [];
    processedFamily.displayNotes = gedcomStore.getNotesForFamily(id) || [];
}

// The pipeline of functions to be executed to process the family data.
const familyProcessingPipeline = [processHusbandAndWife, processChildren, processFamilyFacts, processMarriageAndDivorce, processStandardTabs];

// Use the entity loader to load and process the family data.
const { isLoading, processedEntity: currentFamilyProcessed } = useEntityLoader(gedcomStore.getFamilyById, familyProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>
        <!-- Show the family display component if the data is loaded. -->
        <FamilyDisplay v-else-if="currentFamilyProcessed" :family="currentFamilyProcessed" />
        <!-- Show a not found message if the family could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Familie nicht gefunden.</p>
        </div>
    </div>
</template>
