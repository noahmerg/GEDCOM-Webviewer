/**
 * Creates a sortable Date object from a GEDCOM date value.
 * Handles both array and object date formats.
 * @param {Object|Array|null} dateValue - The GEDCOM date value.
 * @returns {Date} A Date object for sorting.
 */
export function createSortableDate(dateValue) {
    // Handle direct array format (e.g., lastChange: [2012, 6, 23, 19, 30, 10])
    if (Array.isArray(dateValue)) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateValue;
        return new Date(year, month - 1, day, hour, minute, second);
    }

    // Handle GEDCOM date object with a timeStamp property
    if (dateValue && dateValue.timeStamp && Array.isArray(dateValue.timeStamp)) {
        const [year, month, day] = dateValue.timeStamp;
        return new Date(year, month - 1, day);
    }

    // Return a far-future date for invalid or empty dates to sort them last.
    return new Date('9999-12-31');
}

/**
 * Formats a date value for display.
 * Handles both array and object date formats.
 * @param {Array|Object|null} dateValue - The date value to format.
 * @returns {string} The formatted date string.
 */
export function getFormattedDate(dateValue) {
    // Handle direct array format (e.g., lastChange LocalDateTime)
    if (Array.isArray(dateValue)) {
        const [year, month, day, hour, minute, second] = dateValue;
        const date = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
        return date.toLocaleString('de-DE'); // Includes date and time
    }

    // Return '-' for empty or invalid date values.
    if (!dateValue || (!dateValue.formattedDate && !dateValue.timeStamp)) {
        return '-';
    }

    // Use the pre-formatted date string if available.
    if (dateValue.formattedDate) {
        return dateValue.formattedDate;
    }

    // Fallback to formatting the timeStamp array.
    if (dateValue.timeStamp && Array.isArray(dateValue.timeStamp)) {
        const [year, month, day] = dateValue.timeStamp;
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('de-DE');
    }

    return 'Ungültiges Datum';
}
