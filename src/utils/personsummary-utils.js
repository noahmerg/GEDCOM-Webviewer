// This file contains utility functions for creating person summary objects.

import { useGedcomStore } from '@/utils/gedcom-store.js';
import { getFormattedDate } from '@/utils/date-utils.js';

// Constants for gender symbols.
const MALE_SYMBOL = '\u2642';
const FEMALE_SYMBOL = '\u2640';
const UNKNOWN_SYMBOL = '-';

/**
 * Creates a processed summary object for a person.
 * This object contains formatted data suitable for display.
 * @param {object} personRaw - The raw person object from the store.
 * @returns {object|null} The processed summary object or null if the input is invalid.
 */
export function createPersonSummary(personRaw) {
    if (!personRaw) return null;

    const gedcomStore = useGedcomStore();

    /**
     * Gets the display name for a location.
     * @param {string} locationId - The ID of the location.
     * @param {string} fallbackPlace - A fallback place name.
     * @returns {string} The display name of the location.
     */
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
        genderSymbol: personRaw.male ? MALE_SYMBOL : personRaw.male === false ? FEMALE_SYMBOL : UNKNOWN_SYMBOL
    };
}
