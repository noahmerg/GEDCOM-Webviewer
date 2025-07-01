// src/utils/summary-utils.js

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';

// Konstanten, die von der Funktion benötigt werden.
// Es ist besser, sie hier zu definieren oder als Parameter zu übergeben.
const MALE_SYMBOL = '\u2642';
const FEMALE_SYMBOL = '\u2640';
const UNKNOWN_SYMBOL = '-';

/**
 * Erstellt ein aufbereitetes Zusammenfassungs-Objekt für eine Person.
 * @param {object} personRaw - Das rohe Personenobjekt aus dem Store.
 * @returns {object|null} Das aufbereitete Objekt oder null.
 */
export function createPersonSummary(personRaw) {
    if (!personRaw) return null;

    const gedcomStore = useGedcomStore();

    const getDisplayLocation = (locationId, fallbackPlace) => {
        if (locationId) {
            const loc = gedcomStore.getLocationById(locationId);
            return loc?.name || fallbackPlace || '-';
        }
        return fallbackPlace || '-';
    };

    return {
        ...personRaw,
        displayBirthDate: getFormattedDate(personRaw.birthDate),
        displayBirthLocation: getDisplayLocation(personRaw.birthLocation, personRaw.birthPlace),
        displayDeathDate: getFormattedDate(personRaw.deathDate),
        displayDeathLocation: getDisplayLocation(personRaw.deathLocation, personRaw.deathPlace),
        genderSymbol: personRaw.isMale ? MALE_SYMBOL : personRaw.isMale === false ? FEMALE_SYMBOL : UNKNOWN_SYMBOL
    };
}
