<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import IndividualDisplay from '@/views/pages/detail/IndividualDisplay.vue';

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';

const route = useRoute();
const gedcomStore = useGedcomStore();

const isLoading = ref(true);
const personIdFromRoute = computed(() => {
    console.log('[IndividualDetail] Computed personIdFromRoute is re-evaluating. New ID:', route.params.id);
    return route.params.id;
});
const currentPersonProcessed = ref(null);

const MALE_SYMBOL = '\u2642';
const FEMALE_SYMBOL = '\u2640';
const UNKNOWN_SYMBOL = '-';
const MALE_TEXT = 'männlich';
const FEMALE_TEXT = 'weiblich';
const UNKNOWN_TEXT = 'nicht spezifiziert';

/**
 * Erzeugt den vollständigen Bildpfad aus einem relativen Pfad.
 * @param {string} relativePath - Der relative Pfad aus dem Media-Objekt.
 * @returns {string|null} Der vollständige, im Frontend nutzbare Pfad oder null.
 */
function generateImagePath(relativePath) {
    if (!relativePath) return null;
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `/data/${path}`;
}

/**
 * Verarbeitet die URL für das primäre Bild einer Person.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {string} [rawPerson.primaryImage] - Die ID des primären Bildes (optional).
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processImageUrl(rawPerson, processedPerson) {
    if (!rawPerson.primaryImage) {
        processedPerson.displayPrimaryImageUrl = null;
        return;
    }

    /** @type {{relativePath: string}|undefined} */
    const mediaObject = gedcomStore.getMediaById(rawPerson.primaryImage);

    if (mediaObject && mediaObject.relativePath) {
        processedPerson.displayPrimaryImageUrl = generateImagePath(mediaObject.relativePath);
    } else {
        processedPerson.displayPrimaryImageUrl = null;
    }
}

/**
 * Verarbeitet das Geschlecht und setzt das entsprechende Symbol und den Text.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {boolean} [rawPerson.isMale] - Geschlechtsinformation.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processGender(rawPerson, processedPerson) {
    if (rawPerson.isMale === true) {
        processedPerson.genderSymbol = MALE_SYMBOL;
        processedPerson.genderText = MALE_TEXT;
    } else if (rawPerson.isMale === false) {
        processedPerson.genderSymbol = FEMALE_SYMBOL;
        processedPerson.genderText = FEMALE_TEXT;
    } else {
        processedPerson.genderSymbol = UNKNOWN_SYMBOL;
        processedPerson.genderText = UNKNOWN_TEXT;
    }
}

/**
 * Verarbeitet Geburtsdatum und -ort für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {object} [rawPerson.birthDate] - Das Geburtsdatumsobjekt.
 * @param {string} [rawPerson.birthLocation] - Die ID des Geburtsortes.
 * @param {string} [rawPerson.birthPlace] - Der Geburtsort als Text-Fallback.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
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
 * Verarbeitet Todesdatum, -ort und -ursache für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {object} [rawPerson.deathDate] - Das Todesdatumsobjekt.
 * @param {string} [rawPerson.deathLocation] - Die ID des Todesortes.
 * @param {string} [rawPerson.deathPlace] - Der Todesort als Text-Fallback.
 * @param {Array<object>} [rawPerson.facts] - Liste der Fakten der Person.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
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
 * Holt und verarbeitet die Daten der Mutter für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt des Kindes.
 * @param {string} rawPerson.id - Die ID des Kindes.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processMother(rawPerson, processedPerson) {
    const motherRaw = gedcomStore.getMotherOfIndividual(rawPerson.id);

    if (!motherRaw) {
        return;
    }

    let displayBirthLocation = '-';
    if (motherRaw.birthLocation) {
        const loc = gedcomStore.getLocationById(motherRaw.birthLocation);
        displayBirthLocation = loc?.name ?? motherRaw.birthPlace ?? '-';
    } else if (motherRaw.birthPlace) {
        displayBirthLocation = motherRaw.birthPlace;
    }
    let displayDeathLocation = '-';
    if (motherRaw.deathLocation) {
        const loc = gedcomStore.getLocationById(motherRaw.deathLocation);
        displayDeathLocation = loc?.name ?? motherRaw.deathPlace ?? '-';
    } else if (motherRaw.deathPlace) {
        displayDeathLocation = motherRaw.deathPlace;
    }

    processedPerson.motherObject = {
        ...motherRaw,
        displayBirthLocation,
        displayBirthDate: getFormattedDate(motherRaw.birthDate),
        displayDeathLocation,
        displayDeathDate: getFormattedDate(motherRaw.deathDate)
    };
}

/**
 * Holt und verarbeitet die Daten des Vaters für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt des Kindes.
 * @param {string} rawPerson.id - Die ID des Kindes.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processFather(rawPerson, processedPerson) {
    const fatherRaw = gedcomStore.getFatherOfIndividual(rawPerson.id);

    if (!fatherRaw) {
        return;
    }

    let displayBirthLocation = '-';
    if (fatherRaw.birthLocation) {
        const loc = gedcomStore.getLocationById(fatherRaw.birthLocation);
        displayBirthLocation = loc?.name ?? fatherRaw.birthPlace ?? '-';
    } else if (fatherRaw.birthPlace) {
        displayBirthLocation = fatherRaw.birthPlace;
    }
    let displayDeathLocation = '-';
    if (fatherRaw.deathLocation) {
        const loc = gedcomStore.getLocationById(fatherRaw.deathLocation);
        displayDeathLocation = loc?.name ?? fatherRaw.deathPlace ?? '-';
    } else if (fatherRaw.deathPlace) {
        displayDeathLocation = fatherRaw.deathPlace;
    }

    processedPerson.fatherObject = {
        ...fatherRaw,
        displayBirthLocation,
        displayBirthDate: getFormattedDate(fatherRaw.birthDate),
        displayDeathLocation,
        displayDeathDate: getFormattedDate(fatherRaw.deathDate)
    };
}

/**
 * Holt und verarbeitet die Daten der Geschwister für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {string} rawPerson.id - Die ID der Person.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processSiblings(rawPerson, processedPerson) {
    const siblingsRaw = gedcomStore.getSiblingsOfIndividual(rawPerson.id);

    if (!siblingsRaw || siblingsRaw.length === 0) {
        processedPerson.siblingsObjects = [];
        return;
    }

    processedPerson.siblingsObjects = siblingsRaw.map((sib) => {
        let displaySibBirthLocation = '-';
        if (sib.birthLocation) {
            const loc = gedcomStore.getLocationById(sib.birthLocation);
            displaySibBirthLocation = loc?.name || sib.birthPlace || '-';
        } else if (sib.birthPlace) {
            displaySibBirthLocation = sib.birthPlace;
        }

        let displaySibDeathLocation = '-';
        if (sib.deathLocation) {
            const loc = gedcomStore.getLocationById(sib.deathLocation);
            displaySibDeathLocation = loc?.name || sib.deathPlace || '-';
        } else if (sib.deathPlace) {
            displaySibDeathLocation = sib.deathPlace;
        }

        return {
            ...sib,

            displayBirthDate: getFormattedDate(sib.birthDate),
            displayBirthLocation: displaySibBirthLocation,

            displayDeathDate: getFormattedDate(sib.deathDate),
            displayDeathLocation: displaySibDeathLocation
        };
    });
    console.log('[IndividualDetail] Siblings:');
    console.log(processedPerson.siblingsObjects);
}

/**
 * Verarbeitet Ehepartner, Familienereignisse und Kinder aus Ehen.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {string} rawPerson.id - Die ID der Person.
 * @param {Array<string>} [rawPerson.children] - Liste der Kinder-IDs der Person.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processSpouses(rawPerson, processedPerson) {
    const familiesAsSpouse = gedcomStore.getFamiliesAsSpouse(rawPerson.id);

    // Teil 1: Ehepartner und deren Kinder
    if (familiesAsSpouse && familiesAsSpouse.length > 0) {
        processedPerson.spouseObjects = familiesAsSpouse
            .map((family) => {
                const spouseId = family.husband === rawPerson.id ? family.wife : family.husband;
                if (!spouseId) return null;
                const spouseRaw = gedcomStore.getIndividualById(spouseId);
                if (!spouseRaw) return null;
                let displaySpouseBirthLocation = gedcomStore.getLocationById(spouseRaw.birthLocation)?.name || spouseRaw.birthPlace || '-';
                let displaySpouseDeathLocation = gedcomStore.getLocationById(spouseRaw.deathLocation)?.name || spouseRaw.deathPlace || '-';
                const childrenFromMarriage = (gedcomStore.getChildrenOfFamily(family.id) || []).map((child) => ({
                    ...child,
                    genderSymbol: child.isMale === true ? MALE_SYMBOL : child.isMale === false ? FEMALE_SYMBOL : '',
                    displayBirthDate: getFormattedDate(child.birthDate)
                }));

                const familyEvents = (family.facts || []).map((/** @type {{placeString: string, location: string, sources: any[], tag: string, date: any, value: string}} */ fact) => {
                    const locationObject = fact.location ? gedcomStore.getLocationById(fact.location) : null;
                    const resolvedSources = (fact.sources || [])
                        .map((/** @type {{sourceId: string}} */ sourceRef) => {
                            const sourceObject = gedcomStore.getSourceById(sourceRef.sourceId);
                            return sourceObject ? { ...sourceRef, sourceObject } : null;
                        })
                        .filter(Boolean);
                    return { ...fact, displayLabel: getDisplayLabelForFact(fact), displayDate: getFormattedDate(fact.date), displayLocation: locationObject?.name || fact.placeString || '-', resolvedSources: resolvedSources };
                });

                const marriageEvent = familyEvents.find((e) => e.tag === 'MARR');
                const divorceEvent = familyEvents.find((e) => e.tag === 'DIV');

                return {
                    familyId: family.id,
                    spouse: {
                        ...spouseRaw,
                        displayBirthDate: getFormattedDate(spouseRaw.birthDate),
                        displayBirthLocation: displaySpouseBirthLocation,
                        displayDeathDate: getFormattedDate(spouseRaw.deathDate),
                        displayDeathLocation: displaySpouseDeathLocation
                    },

                    marriageDate: getFormattedDate(family.marriageDate),
                    divorceDate: getFormattedDate(family.divorceDate),

                    marriageLocation: marriageEvent ? marriageEvent.displayLocation : '-',
                    marriageLocationId: marriageEvent ? marriageEvent.location : null,

                    divorceLocation: divorceEvent ? divorceEvent.displayLocation : '-',
                    divorceLocationId: divorceEvent ? divorceEvent.location : null,

                    children: childrenFromMarriage,
                    familyEvents: familyEvents
                };
            })
            .filter(Boolean);
    } else {
        processedPerson.spouseObjects = [];
    }

    // Teil 2: Logik für unzugeordnete Kinder
    const displayedChildrenIds = new Set();
    processedPerson.spouseObjects.forEach((rel) => {
        rel.children.forEach((child) => displayedChildrenIds.add(child.id));
    });

    const allChildIds = rawPerson.children || [];
    const unassignedChildIds = allChildIds.filter((id) => !displayedChildrenIds.has(id));

    processedPerson.unassignedChildren = unassignedChildIds
        .map((id) => {
            const child = gedcomStore.getIndividualById(id);
            if (!child) return null;
            return {
                ...child,
                genderSymbol: child.isMale === true ? '♂' : child.isMale === false ? '♀' : '',
                displayBirthDate: getFormattedDate(child.birthDate)
            };
        })
        .filter(Boolean);
}

/**
 * Verarbeitet Assoziationen zu anderen Personen.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {Array<object>} [rawPerson.associations] - Liste der Assoziationen.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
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
 * Verarbeitet alle allgemeinen Fakten einer Person für die Anzeige.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {Array<object>} [rawPerson.facts] - Liste der Fakten.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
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

                displayLocation: locationObject?.name || fact.placeString || '-',

                referencedNoteIds: fact.notes || [],
                referencedMediaIds: fact.media || [],
                referencedSourceIds: fact.sources || []
            };
        })
        .filter((fact) => ![].includes(fact.tag.toUpperCase()));
    // Um bestimmte Fakten herauszufiltern, um zum Beispiel Redundanz zu vermeiden:
    // .filter((fact) => !['BIRT', 'DEAT', 'SEX', 'NAME'].includes(fact.tag.toUpperCase()))
}

/**
 * Verarbeitet die Quellen, die direkt mit der Person verknüpft sind.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {Array<object>} [rawPerson.sources] - Liste der Quellenreferenzen.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processSources(rawPerson, processedPerson) {
    if (!rawPerson || !rawPerson.sources || !Array.isArray(rawPerson.sources) || rawPerson.sources.length === 0) {
        processedPerson.displaySources = [];
        return;
    }

    processedPerson.displaySources = rawPerson.sources
        .map((sourceRef) => {
            const sourceObject = gedcomStore.getSourceById(sourceRef.sourceId);
            if (sourceObject) {
                return {
                    ...sourceRef,
                    sourceObject: sourceObject,
                    referencedNoteIds: sourceObject.notes || [],
                    referencedMediaIds: sourceObject.media || [],
                    referencedSourceIds: sourceObject.sources || []
                };
            }
            return null;
        })
        .filter(Boolean);
}

/**
 * Verarbeitet die Notizen, die direkt mit der Person verknüpft sind.
 * @param {object} rawPerson - Das rohe Personenobjekt.
 * @param {Array<string>} [rawPerson.notes] - Liste der Notiz-IDs.
 * @param {object} processedPerson - Das aufbereitete Personenobjekt, das modifiziert wird.
 */
function processNotes(rawPerson, processedPerson) {
    if (!rawPerson || !rawPerson.notes || !Array.isArray(rawPerson.notes) || rawPerson.notes.length === 0) {
        processedPerson.displayNotes = [];
        return;
    }

    processedPerson.displayNotes = rawPerson.notes
        .map((sourceNote) => {
            /** @type {{id: string, text: string, notes: any[], media: any[], sources: any[], lastChange: any}|undefined} */
            const noteObject = gedcomStore.getNoteById(sourceNote);
            if (noteObject) {
                return {
                    id: noteObject.id,
                    text: noteObject.text,
                    referencedNoteIds: noteObject.notes || [],
                    referencedMediaIds: noteObject.media || [],
                    referencedSourceIds: noteObject.sources || [],
                    displayLastChange: getFormattedDate(noteObject.lastChange)
                };
            }
            return null;
        })
        .filter(Boolean);
    console.log(processedPerson.displayNotes);
}

/**
 * Hauptfunktion zum Laden und Verarbeiten aller Daten für eine gegebene Personen-ID.
 * @param {string} id - Die ID der Person, die geladen werden soll.
 */
function fetchAndSetPerson(id) {
    if (!id) {
        currentPersonProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawPerson = gedcomStore.getIndividualById(id);

    if (rawPerson) {
        const processedPerson = { ...rawPerson };

        processImageUrl(rawPerson, processedPerson);
        processGender(rawPerson, processedPerson);
        processBirthData(rawPerson, processedPerson);
        processDeathData(rawPerson, processedPerson);
        processMother(rawPerson, processedPerson);
        processFather(rawPerson, processedPerson);
        processSiblings(rawPerson, processedPerson);
        processSpouses(rawPerson, processedPerson);
        processAssociations(rawPerson, processedPerson);
        processFacts(rawPerson, processedPerson);
        processSources(rawPerson, processedPerson);
        processNotes(rawPerson, processedPerson);

        currentPersonProcessed.value = processedPerson;
    } else {
        currentPersonProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(async () => {
    console.log('[IndividualDetail] ONMOUNTED');
    fetchAndSetPerson(personIdFromRoute.value);
});

watch(personIdFromRoute, (newId) => {
    console.log('[IndividualDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetPerson(newId);
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div v-if="isLoading">
                <div class="card p-4 md:p-6">
                    <div class="mb-6">
                        <Skeleton width="40%" height="1.75rem"></Skeleton>
                    </div>

                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="w-full md:w-1/3 lg:w-1/4">
                            <div class="flex flex-col gap-6">
                                <Skeleton width="100%" height="220px" class="rounded-lg"></Skeleton>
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
        </div>
        <IndividualDisplay v-else-if="currentPersonProcessed" :person="currentPersonProcessed" />
        <div v-else class="text-center p-10">
            <p>Person nicht gefunden.</p>
        </div>
    </div>
</template>
