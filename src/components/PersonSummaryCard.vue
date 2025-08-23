<script setup>
// This component displays a summary card for a person.
// It shows the person's name, gender, and birth and death information.

import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';

// Defines the component's props.
// `person`: The person object to display.
// `showGender`: A boolean to control the visibility of the gender symbol.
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
    <!-- The main container for the person summary card. -->
    <div class="p-4 border rounded-lg flex flex-col w-full">
        <div class="flex items-center">
            <!-- Displays the gender symbol if `showGender` is true. -->
            <span v-if="showGender" class="text-gray-500 text-sm mr-1">{{ person.genderSymbol }}</span>

            <!-- Displays the person's name as a link if the person has an ID. -->
            <RouterLink v-if="person.id" :to="generateRoute(person.id, 'individual')" class="link font-medium"> {{ person.givenName }} {{ person.surname }} </RouterLink>
            <!-- Otherwise, displays the name as plain text. -->
            <span v-else class="font-medium"> {{ person.givenName }} {{ person.surname }} </span>
        </div>
        <!-- Displays birth information if available. -->
        <p v-if="person.displayBirthDate !== '-' || (person.displayBirthLocation && person.displayBirthLocation !== '-')" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            *
            <span v-if="person.displayBirthDate && person.displayBirthDate !== '-'">
                {{ person.displayBirthDate.replace('*', '') }}
            </span>
            <span v-if="person.displayBirthLocation && person.displayBirthLocation !== '-'">
                in
                <!-- Links to the birth location if available. -->
                <RouterLink v-if="person.birthLocation" :to="generateRoute(person.birthLocation, 'location')" class="link">
                    {{ person.displayBirthLocation }}
                </RouterLink>
                <span v-else>{{ person.displayBirthLocation }}</span>
            </span>
        </p>

        <!-- Displays death information if available. -->
        <p v-if="person.displayDeathDate !== '-' || (person.displayDeathLocation && person.displayDeathLocation !== '-')" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
            †
            <span v-if="person.displayDeathDate && person.displayDeathDate !== '-'">
                {{ person.displayDeathDate.replace('†', '') }}
            </span>
            <span v-if="person.displayDeathLocation && person.displayDeathLocation !== '-'">
                in
                <!-- Links to the death location if available. -->
                <RouterLink v-if="person.deathLocation" :to="generateRoute(person.deathLocation, 'location')" class="link">
                    {{ person.displayDeathLocation }}
                </RouterLink>
                <span v-else>{{ person.displayDeathLocation }}</span>
            </span>
        </p>

        <div class="flex-grow"></div>
    </div>
</template>
