import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';

/**
 * A composable that encapsulates the logic for loading and processing entity data.
 * It watches the route for an ID, loads the raw entity, and then processes it through a pipeline of functions.
 *
 * @param {Function} getRawEntityById - A function that retrieves the raw entity from the store by its ID.
 * @param {Array<Function>} processingPipeline - An array of functions that process the entity. Each function receives the raw entity and the processed entity as arguments.
 * @returns {{isLoading: ref<boolean>, processedEntity: ref<object|null>}} - An object containing the loading state and the processed entity.
 */
export function useEntityLoader(getRawEntityById, processingPipeline) {
    const route = useRoute();
    const isLoading = ref(true);
    const processedEntity = ref(null);
    const entityIdFromRoute = computed(() => route.params.id);

    /**
     * Loads and processes the entity data for the given ID.
     * @param {string} id - The ID of the entity to load.
     */
    const loadData = (id) => {
        if (!id) {
            processedEntity.value = null;
            isLoading.value = false;
            return;
        }
        isLoading.value = true;

        const rawEntity = getRawEntityById(id);

        if (rawEntity) {
            const newProcessedEntity = { ...rawEntity };

            // Execute all processing functions from the pipeline in order.
            for (const processFunc of processingPipeline) {
                processFunc(rawEntity, newProcessedEntity);
            }

            processedEntity.value = newProcessedEntity;
        } else {
            processedEntity.value = null;
        }
        isLoading.value = false;
    };

    // Load data when the component is mounted and whenever the route ID changes.
    onMounted(() => loadData(entityIdFromRoute.value));
    watch(entityIdFromRoute, (newId) => loadData(newId));

    return {
        isLoading,
        processedEntity
    };
}
