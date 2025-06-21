/**
 * Erstellt ein Date-Objekt für die Sortierung
 * @param {Object|Array|null} dateValue - GEDCOM Datumsobjekt mit timeStamp Array oder direktes Array (lastChange)
 * @returns {Date} Date-Objekt für Sortierung
 */
export function createSortableDate(dateValue) {
    // Direktes Array (wie lastChange: [2012, 6, 23, 19, 30, 10])
    if (Array.isArray(dateValue)) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateValue;
        return new Date(year, month - 1, day, hour, minute, second);
    }

    // GEDCOM Datumsobjekt mit timeStamp Property
    if (dateValue && dateValue.timeStamp && Array.isArray(dateValue.timeStamp)) {
        const [year, month, day] = dateValue.timeStamp;
        return new Date(year, month - 1, day);
    }

    // Leere/ungültige Daten nach hinten
    return new Date('9999-12-31');
}

/**
 * Formatiert lastChange Array für Anzeige
 * @param {Array|Object|null} dateValue - LocalDateTime Array oder GEDCOM Datumsobjekt
 * @returns {string} Formatiertes Datum für Anzeige
 */
export function getFormattedDate(dateValue) {
    // Direktes Array (lastChange LocalDateTime)
    if (Array.isArray(dateValue)) {
        const [year, month, day, hour, minute, second] = dateValue;
        const date = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
        return date.toLocaleString('de-DE'); // Datum + Zeit
    }

    // Leeres dateValue oder ohne formattedDate/timeStamp
    if (!dateValue || (!dateValue.formattedDate && !dateValue.timeStamp)) {
        return '-';
    }

    // GEDCOM formattedDate String verwenden
    if (dateValue.formattedDate) {
        return dateValue.formattedDate;
    }

    // Fallback: timeStamp formatieren
    if (dateValue.timeStamp && Array.isArray(dateValue.timeStamp)) {
        const [year, month, day] = dateValue.timeStamp;
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('de-DE');
    }

    return 'Ungültiges Datum';
}
