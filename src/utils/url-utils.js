export function generateFullUrl(relativePath) {
    if (!relativePath) return null;
    const path = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    return `/data/${path}`;
}
