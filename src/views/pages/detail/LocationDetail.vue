<script setup>
import LocationDisplay from '@/views/pages/detail/LocationDisplay.vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { useRoute } from 'vue-router';

const gedcomStore = useGedcomStore();
const isLoading = ref(true);
const locationIdFromRoute = computed(() => useRoute().params.id);
const currentLocationProcessed = ref(null);

// Computed property to generate location references dynamically
const generateLocationReferences = computed(() => {
    return (locationId) => {
        if (!locationId) return [];

        const references = [];

        // Search through all individuals
        const individuals = gedcomStore.allIndividualsArray.value; // You'll need this method in your store
        individuals.forEach(individual => {
            if (individual.facts) {
                individual.facts.forEach(fact => {
                    if (fact.location === locationId) {
                        references.push({
                            ...fact,
                            parentEntity: individual,
                            entityType: 'individual'
                        });
                    }
                });
            }
        });

        // Search through all families
        const families = gedcomStore.allFamiliesArray.value; // You'll need this method in your store
        families.forEach(family => {
            if (family.facts) {
                family.facts.forEach(fact => {
                    if (fact.location === locationId) {
                        references.push({
                            ...fact,
                            parentEntity: family,
                            entityType: 'family'
                        });
                    }
                });
            }
        });
        return references;
    };
});

function fetchAndSetLocation(id) {
    if (!id) {
        currentLocationProcessed.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;

    const rawLocationData = gedcomStore.getLocationById(id);

    if (rawLocationData) {
        const processedLocation = {
            ...rawLocationData,
            // Generate references dynamically
            locationReferences: generateLocationReferences.value(id)
        };

        currentLocationProcessed.value = processedLocation;
    } else {
        currentLocationProcessed.value = null;
    }

    isLoading.value = false;
}

onMounted(() => {
    console.log(['LocationDetail'], locationIdFromRoute.value);
    fetchAndSetLocation(locationIdFromRoute.value);
})

watch(locationIdFromRoute, (newId) => {
    console.log('[LocationDetail] FOUND NEW ID' + newId);
    if (newId) {
        fetchAndSetLocation(newId);
    }
});
</script>

<template>
    <LocationDisplay v-if="currentLocationProcessed" :location="currentLocationProcessed" />
</template>

<style scoped></style>
