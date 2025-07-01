import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';

/**
 * Eine Composable, die das Laden und Verarbeiten von Entitätsdaten kapselt.
 * @param {Function} getRawEntityById - Eine Funktion, die die rohe Entität aus dem Store holt.
 * @param {Array<Function>} processingPipeline - Ein Array von Funktionen, die das Objekt verarbeiten. Jede Funktion erhält (rawEntity, processedEntity).
 */
export function useEntityLoader(getRawEntityById, processingPipeline) {
    const route = useRoute();
    const isLoading = ref(true);
    const processedEntity = ref(null);
    const entityIdFromRoute = computed(() => route.params.id);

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

            // Führe alle Verarbeitungsfunktionen aus der Pipeline nacheinander aus
            for (const processFunc of processingPipeline) {
                processFunc(rawEntity, newProcessedEntity);
            }

            processedEntity.value = newProcessedEntity;
        } else {
            processedEntity.value = null;
        }
        isLoading.value = false;
    };

    onMounted(() => loadData(entityIdFromRoute.value));
    watch(entityIdFromRoute, (newId) => loadData(newId));

    return {
        isLoading,
        processedEntity
    };
}
