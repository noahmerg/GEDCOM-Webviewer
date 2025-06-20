<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import IndividualDisplay from '@/views/pages/detail/IndividualDisplay.vue';

import { useGedcomStore } from '@/utils/gedcom-store.js';

const route = useRoute();
const gedcomStore = useGedcomStore();

const currentPerson = ref(null);
const isLoading = ref(true);

const personIdFromRoute = computed(() => route.params.id);

function fetchAndSetPerson(id) {
    console.log(`[IndividualDetail] fetchAndSetPerson CALLED with ID: ${id}`);
    if (!id) {
        console.log('[IndividualDetail] No ID provided, setting currentPerson to null.');
        currentPerson.value = null;
        isLoading.value = false;
        return;
    }
    isLoading.value = true;
    console.log('[IndividualDetail] isLoading SET to true.');

    const personData = gedcomStore.getIndividualById(id);
    console.log(`[IndividualDetail] Data from store for ID ${id}:`, JSON.parse(JSON.stringify(personData || {})));
    if (personData) {
        currentPerson.value = personData;
        console.log('[IndividualDetail] currentPerson SET with new data.');
    } else {
        currentPerson.value = null;
        console.warn(`Person mit ID ${id} nicht gefunden.`);
        console.warn(`[IndividualDetail] Person mit ID ${id} nicht gefunden.`);
    }
    isLoading.value = false;
    console.log('[IndividualDetail] isLoading SET to false. currentPerson is now:', JSON.parse(JSON.stringify(currentPerson.value || {})));
}

onMounted(async () => {
    console.log('[IndividualDetail] Component MOUNTED. Current route ID:', personIdFromRoute.value);
    fetchAndSetPerson(personIdFromRoute.value);
});

watch(personIdFromRoute, (newId, oldId) => {
    console.log(`[IndividualDetail] WATCHER: personIdFromRoute changed from ${oldId} to ${newId}`);
    if (newId && newId !== oldId) {
        // Nur wenn sich die ID wirklich geändert hat
        fetchAndSetPerson(newId);
    } else if (newId && !oldId) {
        console.log(`[IndividualDetail] WATCHER: newId ${newId} present, oldId was falsy. Consider if onMounted handled this.`);
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div v-if="isLoading">
                <div class="card p-4 md:p-6">
                    <div class="mb-6">
                        <Skeleton width="40%" height="1.75rem"></Skeleton>
                    </div>

                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="w-full md:w-1/3 lg:w-1/4">
                            <div class="flex flex-col gap-6">
                                <Skeleton width="100%" height="220px" class="rounded-lg"></Skeleton>
                                <Skeleton width="100%" height="80px" class="rounded-lg"></Skeleton>
                                <Skeleton width="100%" height="120px" class="rounded-lg"></Skeleton>
                            </div>
                        </div>
                        <Divider layout="vertical" />
                        <div class="flex-1">
                            <div class="h-full">
                                <Skeleton width="100%" height="100%"></Skeleton>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <IndividualDisplay v-else-if="currentPerson" :person="currentPerson" />
        <div v-else class="text-center p-10">
            <p>Person not found.</p>
        </div>
    </div>
</template>
