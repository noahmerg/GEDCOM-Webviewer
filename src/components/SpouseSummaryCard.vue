<script setup>
import { defineProps } from 'vue';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';
import Divider from 'primevue/divider';
import PersonSummaryCard from '@/components/PersonSummaryCard.vue';
// Optional: importiere die ChildSummaryCard, wenn du sie auch auslagerst
// import ChildSummaryCard from './ChildSummaryCard.vue';

defineProps({
    relationship: {
        type: Object,
        required: true
    }
});
</script>

<template>
    <div class="p-4 border rounded-lg">
        <RouterLink :to="generateRoute(relationship.spouse.id, 'individual')" class="link font-medium text-lg"> {{ relationship.spouse.surname }} {{ relationship.spouse.givenName }} </RouterLink>
        <!-- Lebensdaten des Partners -->
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            <span v-if="relationship.spouse.displayBirthDate !== '-'">* {{ relationship.spouse.displayBirthDate }}</span>
            <span v-if="relationship.spouse.displayBirthLocation !== '-'">
                |
                <RouterLink v-if="relationship.spouse.birthLocation" :to="generateRoute(relationship.spouse.birthLocation, 'location')" class="link"> {{ relationship.spouse.displayBirthLocation }} </RouterLink>
                <span v-else>{{ relationship.spouse.displayBirthLocation }}</span>
            </span>

            <!-- Eheschließung -->
            <span v-if="relationship.marriageDate !== '-'" class="ml-4">
                ⚭ {{ relationship.marriageDate }}
                <span v-if="relationship.marriageLocation !== '-'">
                    |
                    <RouterLink v-if="relationship.marriageLocationId" :to="generateRoute(relationship.marriageLocationId, 'location')" class="link"> {{ relationship.marriageLocation }} </RouterLink>
                    <span v-else> {{ relationship.marriageLocation }}</span>
                </span>
            </span>

            <!-- Scheidung -->
            <span v-if="relationship.divorceDate !== '-'" class="ml-4 text-gray-500 dark:text-gray-400">
                ⚮ {{ relationship.divorceDate }}
                <span v-if="relationship.divorceLocation !== '-'">
                    |
                    <RouterLink v-if="relationship.divorceLocationId" :to="generateRoute(relationship.divorceLocationId, 'location')" class="link"> {{ relationship.divorceLocation }} </RouterLink>
                    <span v-else> {{ relationship.divorceLocation }}</span>
                </span>
            </span>
        </p>
        <p v-if="relationship.spouse.displayDeathDate !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            † {{ relationship.spouse.displayDeathDate }}
            <span v-if="relationship.spouse.displayDeathLocation !== '-'">
                |
                <RouterLink v-if="relationship.spouse.deathLocation" :to="generateRoute(relationship.spouse.deathLocation, 'location')" class="link"> {{ relationship.spouse.displayDeathLocation }} </RouterLink>
                <span v-else>{{ relationship.spouse.displayDeathLocation }}</span>
            </span>
        </p>

        <!-- Kinder aus dieser Beziehung -->
        <div v-if="relationship.children?.length > 0" class="mt-4">
            <h4 class="text-base font-medium mb-2">Kinder:</h4>
            <div class="flex flex-wrap -mx-2">
                <div v-for="child in relationship.children" :key="child.id" class="w-full md:w-1/2 px-2 mb-4 flex">
                    <PersonSummaryCard :person="child" showGender="true" />
                </div>
            </div>
        </div>

        <Divider v-if="relationship.familyEvents?.length > 0" class="my-4" />

        <!-- Familien-Events (Verlobung, Heirat etc.) -->
        <div v-if="relationship.familyEvents?.length > 0" class="mt-4">
            <div v-for="(event, index) in relationship.familyEvents" :key="index" class="text-sm mb-2">
                <p class="mb-0">
                    <strong>{{ event.displayLabel }}: </strong>
                    <span v-if="event.value" class="ml-1">{{ event.value }}</span>
                    <span v-if="event.displayDate !== '-'"> <span v-if="event.value"> | </span>{{ event.displayDate }} </span>
                    <span v-if="event.displayLocation !== '-'">
                        |
                        <RouterLink v-if="event.location" :to="generateRoute(event.location, 'location')" class="link">{{ event.displayLocation }}</RouterLink>
                        <span v-else>{{ event.displayLocation }}</span>
                    </span>
                </p>
                <div v-if="event.witnesses?.length > 0" class="pl-4 mt-1 text-sm text-gray-600 dark:text-gray-400"><strong>Zeuge(n):</strong> {{ event.witnesses.join(', ') }}</div>
                <!-- Quellen für das Event -->
                <div v-for="sourceRef in event.resolvedSources" :key="sourceRef.sourceId" class="pl-4 text-gray-600 dark:text-gray-400">
                    ※
                    <RouterLink :to="generateRoute(sourceRef.sourceId, 'source')" class="link"> {{ sourceRef.sourceObject.title }} </RouterLink>
                    <span v-if="sourceRef.page">{{ sourceRef.page }}</span>
                    <span v-else>—</span>
                </div>
            </div>
        </div>

        <Divider class="my-2" />

        <!-- Link zur Familien-Detailseite -->
        <div class="mt-3">
            <RouterLink :to="generateRoute(relationship.familyId, 'family')" class="link text-sm">
                <i class="pi pi-arrow-up-right" style="font-size: 0.8rem"></i>
                Mehr Informationen zur Familie
            </RouterLink>
        </div>
    </div>
</template>
