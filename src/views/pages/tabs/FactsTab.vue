<script setup>
// This component is a reusable tab for displaying a list of facts and events.

import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';

// Defines the component's props.
// `facts`: An array of fact objects to display.
// `title`: An optional title for the tab.
// `emptyText`: An optional text to display when there are no facts.
defineProps({
    facts: {
        type: Array,
        required: true
    },
    title: {
        type: String,
        default: 'Fakten & Ereignisse'
    },
    emptyText: {
        type: String,
        default: 'Keine Fakten oder Ereignisse erfasst.'
    }
});
</script>

<template>
    <div>
        <h3 class="mb-2">{{ title }}</h3>
        <div v-if="facts?.length > 0">
            <div class="space-y-4">
                <!-- Loop through each fact and display it in a card. -->
                <div v-for="fact in facts" :key="`${fact.id || fact.tag}`" class="border rounded-lg p-4">
                    <!-- Fact Title -->
                    <h4 class="font-normal mb-1">
                        <strong>{{ fact.displayLabel || 'Unbenannter Fakt' }}</strong>
                        <!-- Special case for linked occupations -->
                        <span v-if="fact.id && fact.tag?.toUpperCase() === 'OCCU'"
                            >: <RouterLink :to="generateRoute(fact.id, 'occupation')" class="link">{{ fact.displayValue }}</RouterLink>
                        </span>
                        <!-- Normal value -->
                        <span v-else-if="fact.displayValue && fact.displayValue !== '-'">: {{ fact.displayValue }} </span>
                    </h4>

                    <!-- Details (Date, Location, Cause) -->
                    <div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <div v-if="fact.displayDate && fact.displayDate !== '-'"><strong>Datum:</strong> {{ fact.displayDate }}</div>
                        <div v-if="fact.displayLocation && fact.displayLocation !== '-'">
                            <strong>Ort: </strong>
                            <RouterLink v-if="fact.location" :to="generateRoute(fact.location, 'location')" class="link">{{ fact.displayLocation }}</RouterLink>
                            <span v-else>{{ fact.displayLocation }}</span>
                        </div>
                        <div v-if="fact.cause && fact.cause !== '-'"><strong>Ursache:</strong> {{ fact.cause }}</div>
                    </div>

                    <!-- Additional Info (Witnesses, Godparents) -->
                    <div class="mt-2 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <div v-if="fact.witnesses?.length > 0">
                            <strong>Zeugen: </strong>
                            <span>{{ fact.witnesses.join(', ') }}</span>
                        </div>
                        <div v-if="fact.godparents?.length > 0">
                            <strong>Taufpaten: </strong>
                            <span>{{ fact.godparents.join(', ') }}</span>
                        </div>
                    </div>

                    <!-- Quality Badge -->
                    <div v-if="fact.quality && fact.quality !== 'UNKNOWN'" class="mt-2">
                        <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                            {{ fact.quality }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <!-- Show a message if there are no facts to display. -->
        <p v-else class="text-center p-4 text-gray-500">{{ emptyText }}</p>
    </div>
</template>
