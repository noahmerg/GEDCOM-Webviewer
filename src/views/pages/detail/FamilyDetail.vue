<script setup>
// --- IMPORTS ---
import FamilyDisplay from '@/views/pages/detail/FamilyDisplay.vue';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { createPersonSummary } from '@/utils/personsummary-utils.js'; // Der korrekte Pfad

const gedcomStore = useGedcomStore();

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

function processChildren(rawFamily, processedFamily) {
    const children = (gedcomStore.getChildrenOfFamily(rawFamily.id) || []).map(createPersonSummary);
    processedFamily.childrenObjects = children;
    processedFamily.displayChildrenCount = children.length > 0 ? `${children.length} Kind${children.length !== 1 ? 'er' : ''}` : 'Keine Kinder';
}

function processFamilyFacts(rawFamily, processedFamily) {
    const facts = gedcomStore.getFactsForFamily(rawFamily.id) || [];
    processedFamily.processedFacts = facts.map((fact) => ({
        ...fact,
        displayLabel: getDisplayLabelForFact(fact),
        displayDate: getFormattedDate(fact.date),
        displayLocation: fact.resolvedLocation?.name || fact.placeString || '-'
    }));
}

function processMarriageAndDivorce(rawFamily, processedFamily) {
    processedFamily.displayMarriageDate = getFormattedDate(rawFamily.marriageDate);
    processedFamily.displayDivorceDate = getFormattedDate(rawFamily.divorceDate);

    const marriageFact = (processedFamily.processedFacts || []).find((f) => f.tag === 'MARR');
    processedFamily.displayMarriageLocation = marriageFact?.displayLocation || '–';

    const divorceFact = (processedFamily.processedFacts || []).find((f) => f.tag === 'DIV');
    processedFamily.displayDivorceLocation = divorceFact?.displayLocation || '–';
}

function processStandardTabs(rawFamily, processedFamily) {
    const id = rawFamily.id;
    processedFamily.displayMedia = (gedcomStore.getMediaForFamily(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedFamily.displaySources = gedcomStore.getSourcesForFamily(id) || [];
    processedFamily.displayNotes = gedcomStore.getNotesForFamily(id) || [];
}

const familyProcessingPipeline = [processHusbandAndWife, processChildren, processFamilyFacts, processMarriageAndDivorce, processStandardTabs];

const { isLoading, processedEntity: currentFamilyProcessed } = useEntityLoader(gedcomStore.getFamilyById, familyProcessingPipeline);
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>
        <FamilyDisplay v-else-if="currentFamilyProcessed" :family="currentFamilyProcessed" />
        <div v-else class="text-center p-10">
            <p>Familie nicht gefunden.</p>
        </div>
    </div>
</template>
