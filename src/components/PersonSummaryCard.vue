<script setup>
import { defineProps } from 'vue';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js'; // Pfad ggf. anpassen

defineProps({
    person: {
        type: Object,
        required: true,
        default: () => ({})
    },
    showGender: {
        type: Boolean,
        default: false
    }
});
</script>

<template>
    <!-- Der umschließende Container mit Rahmen und Padding -->
    <div class="p-4 border rounded-lg flex flex-col w-full">
        <div class="flex items-center">
            <span v-if="showGender" class="text-gray-500 text-sm mr-1">{{ person.genderSymbol }}</span>

            <RouterLink v-if="person.id" :to="generateRoute(person.id, 'individual')" class="link font-medium"> {{ person.givenName }} {{ person.surname }} </RouterLink>
            <span v-else class="font-medium"> {{ person.givenName }} {{ person.surname }} </span>
        </div>
        <!-- Geburtsdaten, nur wenn vorhanden -->
        <p v-if="person.displayBirthDate !== '-' || (person.displayBirthLocation && person.displayBirthLocation !== '-')" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            *
            <span v-if="person.displayBirthDate && person.displayBirthDate !== '-'">
                {{ person.displayBirthDate.replace('*', '') }}
            </span>
            <span v-if="person.displayBirthLocation && person.displayBirthLocation !== '-'">
                in
                <RouterLink v-if="person.birthLocation" :to="generateRoute(person.birthLocation, 'location')" class="link">
                    {{ person.displayBirthLocation }}
                </RouterLink>
                <span v-else>{{ person.displayBirthLocation }}</span>
            </span>
        </p>

        <!-- Todesdaten, nur wenn vorhanden -->
        <p v-if="person.displayDeathDate !== '-' || (person.displayDeathLocation && person.displayDeathLocation !== '-')" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            †
            <span v-if="person.displayDeathDate && person.displayDeathDate !== '-'">
                {{ person.displayDeathDate.replace('†', '') }}
            </span>
            <span v-if="person.displayDeathLocation && person.displayDeathLocation !== '-'">
                in
                <RouterLink v-if="person.deathLocation" :to="generateRoute(person.deathLocation, 'location')" class="link">
                    {{ person.displayDeathLocation }}
                </RouterLink>
                <span v-else>{{ person.displayDeathLocation }}</span>
            </span>
        </p>

        <div class="flex-grow"></div>
    </div>
</template>
