/**
 * Generates a full URL for a given relative path.
 * It prepends the `/data/` prefix to the path.
 * @param {string} relativePath - The relative path to the resource.
 * @returns {string|null} The full URL or null if the path is invalid.
 */
export function generateFullUrl(relativePath) {
    if (!relativePath) return null;
    // Ensure the path does not start with a leading slash to prevent double slashes.
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `./data/${path}`;
}
