export function formatIndividualName(individual) {
    if (!individual || !individual.name) return 'N/A';

    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, '');
    }
    if (typeof individual.name === 'object' && individual.name !== null) {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim();
    }
    return individual.id || 'Error';
}
