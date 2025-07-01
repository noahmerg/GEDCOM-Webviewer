<script setup>
import { defineProps } from 'vue';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';

defineProps({
    facts: {
        type: Array,
        required: true
    },
    // Optional: Ein Titel, den die Elternkomponente setzen kann
    title: {
        type: String,
        default: 'Fakten & Ereignisse'
    },
    // Optional: Ein Text für den leeren Zustand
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
                <div v-for="fact in facts" :key="`${fact.id || fact.tag}`" class="border rounded-lg p-4">
                    <!-- Titel des Fakts -->
                    <h4 class="font-normal mb-1">
                        <strong>{{ fact.displayLabel || 'Unbenannter Fakt' }}</strong>
                        <!-- Spezialfall für verlinkte Berufe -->
                        <span v-if="fact.id && fact.tag?.toUpperCase() === 'OCCU'"
                            >: <RouterLink :to="generateRoute(fact.id, 'occupation')" class="link">{{ fact.displayValue }}</RouterLink>
                        </span>
                        <!-- Normaler Wert -->
                        <span v-else-if="fact.displayValue && fact.displayValue !== '-'">: {{ fact.displayValue }} </span>
                    </h4>

                    <!-- Details (Datum, Ort, Ursache) -->
                    <div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <div v-if="fact.displayDate && fact.displayDate !== '-'"><strong>Datum:</strong> {{ fact.displayDate }}</div>
                        <div v-if="fact.displayLocation && fact.displayLocation !== '-'">
                            <strong>Ort: </strong>
                            <RouterLink v-if="fact.location" :to="generateRoute(fact.location, 'location')" class="link">{{ fact.displayLocation }}</RouterLink>
                            <span v-else>{{ fact.displayLocation }}</span>
                        </div>
                        <div v-if="fact.cause && fact.cause !== '-'"><strong>Ursache:</strong> {{ fact.cause }}</div>
                    </div>

                    <!-- Zusätzliche Infos (Zeugen, Taufpaten) -->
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

                    <!-- Qualität -->
                    <div v-if="fact.quality && fact.quality !== 'UNKNOWN'" class="mt-2">
                        <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                            {{ fact.quality }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <p v-else class="text-center p-4 text-gray-500">{{ emptyText }}</p>
    </div>
</template>
