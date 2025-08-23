<script setup>
// This component is responsible for loading and processing the data for a single individual.
// It uses a processing pipeline to enrich the raw individual data before passing it to the IndividualDisplay component.

import IndividualDisplay from '@/views/pages/detail/IndividualDisplay.vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { generateFullUrl } from '@/utils/url-utils.js';
import DetailSkeleton from '@/components/DetailSkeleton.vue';
import { useEntityLoader } from '@/composables/useEntityLoader.js';
import { createPersonSummary } from '@/utils/personsummary-utils.js';

const gedcomStore = useGedcomStore();

// Constants for gender representation.
const MALE_SYMBOL = '\u2642';
const FEMALE_SYMBOL = '\u2640';
const UNKNOWN_SYMBOL = '-';
const MALE_TEXT = 'männlich';
const FEMALE_TEXT = 'weiblich';
const UNKNOWN_TEXT = 'nicht spezifiziert';

/**
 * Generates the full path for an image.
 * @param {string} relativePath - The relative path of the image.
 * @returns {string|null} The full image path or null.
 */
function generateImagePath(relativePath) {
    if (!relativePath) return null;
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `/data/${path}`;
}

// --- Data Processing Pipeline ---

/**
 * Processes the primary image URL for the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processImageUrl(rawPerson, processedPerson) {
    if (!rawPerson.primaryImage) {
        processedPerson.displayPrimaryImageUrl = null;
        return;
    }
    const mediaObject = gedcomStore.getMediaById(rawPerson.primaryImage);
    if (mediaObject && mediaObject.relativePath) {
        processedPerson.displayPrimaryImageUrl = generateImagePath(mediaObject.relativePath);
    } else {
        processedPerson.displayPrimaryImageUrl = null;
    }
}

/**
 * Processes the gender information for the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processGender(rawPerson, processedPerson) {
    if (rawPerson.male === true) {
        processedPerson.genderSymbol = MALE_SYMBOL;
        processedPerson.genderText = MALE_TEXT;
    } else if (rawPerson.male === false) {
        processedPerson.genderSymbol = FEMALE_SYMBOL;
        processedPerson.genderText = FEMALE_TEXT;
    } else {
        processedPerson.genderSymbol = UNKNOWN_SYMBOL;
        processedPerson.genderText = UNKNOWN_TEXT;
    }
}

/**
 * Processes the birth data for the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processBirthData(rawPerson, processedPerson) {
    const formattedBirthDate = getFormattedDate(rawPerson.birthDate);
    processedPerson.displayBirthDate = formattedBirthDate !== '-' ? '*' + formattedBirthDate : '-';

    if (rawPerson.birthLocation) {
        const loc = gedcomStore.getLocationById(rawPerson.birthLocation);
        processedPerson.displayBirthLocation = loc?.name || rawPerson.birthPlace || '-';
    } else if (rawPerson.birthPlace) {
        processedPerson.displayBirthLocation = rawPerson.birthPlace;
    } else {
        processedPerson.displayBirthLocation = '-';
    }
}

/**
 * Processes the death data for the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processDeathData(rawPerson, processedPerson) {
    const formattedDate = getFormattedDate(rawPerson.deathDate);
    processedPerson.displayDeathDate = formattedDate !== '-' ? '†' + formattedDate : '-';

    if (rawPerson.deathLocation) {
        const loc = gedcomStore.getLocationById(rawPerson.deathLocation);
        processedPerson.displayDeathLocation = loc?.name || rawPerson.deathPlace || '-';
    } else if (rawPerson.deathPlace) {
        processedPerson.displayDeathLocation = rawPerson.deathPlace;
    } else {
        processedPerson.displayDeathLocation = '-';
    }

    const deathFact = (rawPerson.facts || []).find((f) => f.tag === 'DEAT');
    processedPerson.deathCause = deathFact?.cause || null;
}

/**
 * Processes the occupation data for the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processOccupationData(rawPerson, processedPerson) {
    if (!rawPerson.occupations || rawPerson.occupations.length === 0) {
        processedPerson.displayOccupation = null;
        processedPerson.occupation = null;
        return;
    }
    const primaryOccupationId = rawPerson.occupations[0];
    const occupationObject = gedcomStore.getOccupationById(primaryOccupationId);
    if (occupationObject) {
        processedPerson.displayOccupation = occupationObject.occupationName;
        processedPerson.occupation = occupationObject.id;
    } else {
        processedPerson.displayOccupation = null;
        processedPerson.occupation = null;
    }
}

/**
 * Processes the mother of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processMother(rawPerson, processedPerson) {
    processedPerson.motherObject = createPersonSummary(gedcomStore.getMotherOfIndividual(rawPerson.id));
}

/**
 * Processes the father of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processFather(rawPerson, processedPerson) {
    processedPerson.fatherObject = createPersonSummary(gedcomStore.getFatherOfIndividual(rawPerson.id));
}

/**
 * Processes the siblings of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processSiblings(rawPerson, processedPerson) {
    processedPerson.siblingsObjects = (gedcomStore.getSiblingsOfIndividual(rawPerson.id) || []).map(createPersonSummary);
}

/**
 * Processes the spouses and children of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processSpouses(rawPerson, processedPerson) {
    const id = rawPerson.id;
    const familiesAsSpouse = gedcomStore.getFamiliesAsSpouse(id) || [];

    processedPerson.spouseObjects = familiesAsSpouse
        .map((family) => {
            const spouseId = family.husband === id ? family.wife : family.husband;
            const spouseRaw = gedcomStore.getIndividualById(spouseId);

            const familyEvents = (gedcomStore.getFactsForFamily(family.id) || []).map((fact) => ({
                ...fact,
                displayLabel: getDisplayLabelForFact(fact),
                displayDate: getFormattedDate(fact.date),
                displayLocation: fact.resolvedLocation?.name || fact.placeString || '-'
            }));

            const marriageEvent = familyEvents.find((e) => e.tag === 'MARR');
            const divorceEvent = familyEvents.find((e) => e.tag === 'DIV');

            return {
                familyId: family.id,
                spouse: createPersonSummary(spouseRaw),
                children: (gedcomStore.getChildrenOfFamily(family.id) || []).map(createPersonSummary),
                marriageDate: getFormattedDate(family.marriageDate),
                marriageLocation: marriageEvent?.displayLocation || '-',
                marriageLocationId: marriageEvent?.location || null,
                divorceDate: getFormattedDate(family.divorceDate),
                divorceLocation: divorceEvent?.displayLocation || '-',
                divorceLocationId: divorceEvent?.location || null,
                familyEvents: familyEvents
            };
        })
        .filter((sp) => sp.spouse);

    const displayedChildrenIds = new Set(processedPerson.spouseObjects.flatMap((rel) => rel.children.map((child) => child.id)));

    processedPerson.unassignedChildren = (rawPerson.children || [])
        .filter((childId) => !displayedChildrenIds.has(childId))
        .map((childId) => createPersonSummary(gedcomStore.getIndividualById(childId)))
        .filter(Boolean);
}

/**
 * Processes the associations of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processAssociations(rawPerson, processedPerson) {
    if (!rawPerson.associations || !Array.isArray(rawPerson.associations)) {
        processedPerson.associationsObjects = [];
        return;
    }

    processedPerson.associationsObjects = rawPerson.associations
        .map((assoc) => {
            const targetPerson = gedcomStore.getIndividualById(assoc.target);
            if (!targetPerson) {
                return null;
            }

            return {
                id: assoc.id,
                relation: assoc.relation,
                targetObject: targetPerson
            };
        })
        .filter(Boolean);
}

/**
 * Processes the facts of the person.
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processFacts(rawPerson, processedPerson) {
    if (!rawPerson.facts && !Array.isArray(rawPerson.facts)) {
        processedPerson.processedFacts = [];
        return;
    }

    processedPerson.processedFacts = rawPerson.facts
        .map((fact) => {
            const locationObject = fact.location ? gedcomStore.getLocationById(fact.location) : null;

            let displayValue = fact.value || '-';

            if (fact.tag.toUpperCase() === 'SEX') {
                if (fact.value === 'M') displayValue = '\u2642';
                else if (fact.value === 'F') displayValue = '\u2640';
                else displayValue = fact.value || '-';
            }

            return {
                ...fact,
                displayLabel: getDisplayLabelForFact(fact),
                displayValue: displayValue,
                displayDate: getFormattedDate(fact.date),
                displayLocation: locationObject?.name || fact.placeString || '-'
            };
        })
        .filter((fact) => ![].includes(fact.tag.toUpperCase()));
}

/**
 * Processes the standard tabs for the person (media, sources, notes).
 * @param {object} rawPerson - The raw person object from the store.
 * @param {object} processedPerson - The person object being processed.
 */
function processStandardTabs(rawPerson, processedPerson) {
    const id = rawPerson.id;
    processedPerson.displayMedia = (gedcomStore.getMediaForIndividual(id) || []).map((media) => ({ ...media, fullUrl: generateFullUrl(media.relativePath) }));
    processedPerson.displaySources = gedcomStore.getSourcesForIndividual(id) || [];
    processedPerson.displayNotes = gedcomStore.getNotesForIndividual(id) || [];
}

// The pipeline of functions to be executed to process the individual data.
const personProcessingPipeline = [processImageUrl, processGender, processBirthData, processDeathData, processOccupationData, processMother, processFather, processSiblings, processSpouses, processAssociations, processFacts, processStandardTabs];

// Use the entity loader to load and process the individual data.
const { isLoading, processedEntity: currentPersonProcessed } = useEntityLoader(gedcomStore.getIndividualById, personProcessingPipeline);
</script>

<template>
    <div>
        <!-- Show a skeleton loader while the data is loading. -->
        <div v-if="isLoading" class="text-center">
            <DetailSkeleton />
        </div>

        <!-- Show the individual display component if the data is loaded. -->
        <IndividualDisplay v-else-if="currentPersonProcessed" :person="currentPersonProcessed" />

        <!-- Show a not found message if the person could not be loaded. -->
        <div v-else class="text-center p-10">
            <p>Person nicht gefunden.</p>
        </div>
    </div>
</template>
