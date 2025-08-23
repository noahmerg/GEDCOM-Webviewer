<script setup>
// This component renders a list of fields and their values for a detail view.
// It supports different field types, such as multiline text, email links, and router links.

import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';
import Divider from 'primevue/divider';
import { getFormattedDate } from '../utils/date-utils.js';

// Defines the component's props.
// `fields`: An array of field definitions.
// `data`: An object containing the data to be displayed.
defineProps({
    fields: {
        type: Array,
        required: true
    },
    data: {
        type: Object,
        required: true
    }
});

/**
 * Formats a field value for display.
 * Returns '-' for empty values.
 * @param {*} value - The value to format.
 * @returns {string} The formatted value.
 */
const formatFieldValue = (value) => {
    if (Array.isArray(value) && value.length === 0) {
        return '-';
    }
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};
</script>

<template>
    <div class="flex flex-col mt-4">
        <!-- Iterates over the fields and renders each one. -->
        <div v-for="(field, index) in fields" :key="field.key || index">
            <div>
                <div class="flex justify-between items-center py-3">
                    <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                    <div class="m-0 font-medium text-base text-right text-gray-900 dark:text-gray-100">
                        <!-- Renders multiline text. -->
                        <template v-if="field.type === 'multiline'">
                            <div class="whitespace-pre-line">{{ formatFieldValue(data[field.key]) }}</div>
                        </template>

                        <!-- Renders an email link. -->
                        <template v-else-if="field.type === 'email' && data[field.key]">
                            <a :href="`mailto:${data[field.key]}`" class="link">
                                {{ data[field.key] }}
                            </a>
                        </template>

                        <!-- Renders a list of URLs. -->
                        <template v-else-if="field.type === 'url_list'">
                            <div v-if="data[field.key]?.length > 0" class="flex flex-col items-end">
                                <a v-for="url in data[field.key]" :key="url" :href="url" target="_blank" rel="noopener noreferrer" class="link">
                                    {{ url }}
                                </a>
                            </div>
                        </template>

                        <!-- Renders a router link if a linkKey is provided. -->
                        <template v-if="field.linkKey && data[field.linkKey]">
                            <RouterLink :to="generateRoute(data[field.linkKey], field.linkType)" class="link">
                                {{ formatFieldValue(data[field.key]) }}
                            </RouterLink>
                        </template>

                        <!-- Renders a tooltip if a tooltip key is provided. -->
                        <template v-else-if="field.tooltip">
                            <p v-tooltip="data[field.tooltip]">
                                {{ data[field.key] }}
                            </p>
                        </template>

                        <!-- Renders the plain text value. -->
                        <template v-else>
                            <p>
                                {{ formatFieldValue(data[field.key]) }}
                            </p>
                        </template>
                    </div>
                </div>
                <!-- Renders a divider between fields. -->
                <Divider v-if="index < fields.length - 1" class="compact-divider" />
            </div>
        </div>

        <!-- Displays the last change date. -->
        <div>
            <div class="flex justify-between items-center pt-8">
                <p class="m-0 text-base text-gray-700 dark:text-gray-300">Letzte Änderung</p>
                <p class="m-0 text-base font-medium text-gray-700 dark:text-gray-300">
                    {{ getFormattedDate(data.lastChange) }}
                </p>
            </div>
        </div>
    </div>
</template>
