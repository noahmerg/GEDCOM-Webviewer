<script setup>
import { defineProps } from 'vue';
import { RouterLink } from 'vue-router';
import { generateRoute } from '@/router/index.js';
import Divider from 'primevue/divider';
import { getFormattedDate } from '../utils/date-utils.js';

const props = defineProps({
    fields: {
        type: Array,
        required: true
    },
    data: {
        type: Object,
        required: true
    }
});

/** Hilfsfunktion zur Formatierung von leeren Werten */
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
        <div v-for="(field, index) in fields" :key="field.key || index">
            <div>
                <div class="flex justify-between items-center py-3">
                    <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                    <div class="m-0 font-medium text-base text-right text-gray-900 dark:text-gray-100">
                        <template v-if="field.type === 'multiline'">
                            <div class="whitespace-pre-line">{{ formatFieldValue(data[field.key]) }}</div>
                        </template>

                        <template v-else-if="field.type === 'email' && data[field.key]">
                            <a :href="`mailto:${data[field.key]}`" class="link">
                                {{ data[field.key] }}
                            </a>
                        </template>

                        <template v-else-if="field.type === 'url_list'">
                            <div v-if="data[field.key]?.length > 0" class="flex flex-col items-end">
                                <a v-for="url in data[field.key]" :key="url" :href="url" target="_blank" rel="noopener noreferrer" class="link">
                                    {{ url }}
                                </a>
                            </div>
                        </template>

                        <template v-if="field.linkKey && data[field.linkKey]">
                            <RouterLink :to="generateRoute(data[field.linkKey], field.linkType)" class="link">
                                {{ formatFieldValue(data[field.key]) }}
                            </RouterLink>
                        </template>

                        <template v-else-if="field.tooltip">
                            <p v-tooltip="data[field.tooltip]">
                                {{ data[field.key] }}
                            </p>
                        </template>

                        <template v-else>
                            <p>
                                {{ formatFieldValue(data[field.key]) }}
                            </p>
                        </template>
                    </div>
                </div>
                <Divider v-if="index < fields.length - 1" class="compact-divider" />
            </div>
        </div>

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

<style scoped>
:deep(.compact-divider.p-divider.p-divider-horizontal) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
</style>
