/**
 * Utility to format product image URLs consistently across the platform.
 * Handles JSON strings, arrays, and single path strings.
 */
export const getProductImageUrl = (images) => {
    const DEFAULT_PLACEHOLDER = 'https://via.placeholder.com/400x400?text=No+Image';
    const BASE_URL = 'http://localhost:5000';

    if (!images) return DEFAULT_PLACEHOLDER;

    try {
        let imagePath = '';

        // 1. Handle JSON string from database
        if (typeof images === 'string') {
            if (images.startsWith('[') || images.startsWith('{')) {
                const parsed = JSON.parse(images);
                imagePath = Array.isArray(parsed) ? parsed[0] : parsed;
            } else {
                // 2. Handle single path string
                imagePath = images;
            }
        }
        // 3. Handle already parsed array
        else if (Array.isArray(images)) {
            imagePath = images[0];
        }
        // 4. Handle other objects
        else {
            imagePath = images;
        }

        if (!imagePath) return DEFAULT_PLACEHOLDER;

        // Return if it's already a full URL
        if (typeof imagePath === 'string' && (imagePath.startsWith('http://') || imagePath.startsWith('https://'))) {
            return imagePath;
        }

        // Clean imagePath: ensure it starts with / and remove double slashes
        let cleanPath = typeof imagePath === 'string' ? imagePath : String(imagePath);
        if (!cleanPath.startsWith('/')) {
            cleanPath = '/' + cleanPath;
        }

        // Final URL construction
        return `${BASE_URL}${cleanPath}`.replace(/([^:]\/)\/+/g, "$1");
    } catch (error) {
        console.error('Error parsing image URL:', error);
        return DEFAULT_PLACEHOLDER;
    }
};
