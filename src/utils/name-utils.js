/**
 * Formats the name of an individual for display.
 * It can handle names that are either a simple string or a structured object.
 * @param {object} individual - The individual object.
 * @returns {string} The formatted name.
 */
export function formatIndividualName(individual) {
    if (!individual || !individual.name) return 'N/A';

    // Handle names that are simple strings.
    if (typeof individual.name === 'string') {
        // Removes slashes from the name.
        return individual.name.replace(/\//g, '');
    }

    // Handle names that are structured objects.
    if (typeof individual.name === 'object') {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim();
    }

    // Fallback to the individual's ID if the name is in an unexpected format.
    return individual.id || 'Error';
}
