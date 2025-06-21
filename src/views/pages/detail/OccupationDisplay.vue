<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import router from '@/router/index.js';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const props = defineProps({
    occupation: {
        type: Object,
        default: () => ({})
    }
});

const detailFields = [
    { label: 'Berufsbezeichnung', key: 'occupationName' },
    { label: 'Anzahl Personen', key: 'count' }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function navigateToIndividual(individualId) {
    if (individualId) {
        router.push({ name: 'IndividualDetail', params: { id: individualId } });
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Occupation Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Occupation Name -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            Beruf
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ props.occupation.occupationName || 'Unbekannter Beruf' }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                    {{ formatFieldValue(props.occupation[field.key]) }}
                                </p>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Personen</Tab>
                        <Tab value="1">Quellen</Tab>
                        <Tab value="2">Notizen</Tab>
                    </TabList>

                    <TabPanel class="pt-3" value="0">
                        <h3>Personen mit diesem Beruf</h3>
                        <div v-if="props.occupation.peopleWithOccupation && props.occupation.peopleWithOccupation.length > 0">
                            <div v-for="person in props.occupation.peopleWithOccupation" :key="person.id" class="mb-4 p-4 border rounded-lg">
                                <a @click="navigateToIndividual(person.id)" class="text-primary-600 hover:underline cursor-pointer font-medium">
                                    {{ person.givenName }} {{ person.surname }}
                                </a>
                                <p class="text-sm text-gray-600 mt-1">
                                    Geboren: {{ person.birthDate?.formattedDate || '–' }}
                                </p>
                                <p class="text-sm text-gray-600">
                                    Geburtsort: {{ person.birthPlace || '–' }}
                                </p>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Personen mit diesem Beruf verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Quellen</h3>
                        <div v-if="props.occupation.resolvedSources && props.occupation.resolvedSources.length > 0">
                            <div class="space-y-4">
                                <div v-for="sourceRef in props.occupation.resolvedSources" :key="`${sourceRef.sourceId}-${sourceRef.page || 'no-page'}`" class="border rounded-lg p-4">
                                    <h4 class="font-medium mb-2">{{ sourceRef.sourceObject?.title || 'Unbenannte Quelle' }}</h4>

                                    <p v-if="sourceRef.page" class="text-sm text-gray-600 mb-1">
                                        <strong>Seite:</strong> {{ sourceRef.page }}
                                    </p>
                                    <p v-if="sourceRef.textFromCitation" class="text-sm text-gray-600 mb-1">
                                        <strong>Zitat:</strong> {{ sourceRef.textFromCitation }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.author" class="text-sm text-gray-600 mb-1">
                                        <strong>Autor:</strong> {{ sourceRef.sourceObject.author }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.publication" class="text-sm text-gray-600 mb-1">
                                        <strong>Publikation:</strong> {{ sourceRef.sourceObject.publication }}
                                    </p>

                                    <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ sourceRef.quality || 'UNKNOWN' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Notizen</h3>
                        <div v-if="props.occupation.resolvedNotes && props.occupation.resolvedNotes.length > 0">
                            <div class="space-y-4">
                                <div v-for="note in props.occupation.resolvedNotes" :key="note.id" class="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded">
                                    <p class="whitespace-pre-wrap">{{ note.text }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Notizen verzeichnet.</p>
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
:deep(.compact-divider.p-divider.p-divider-horizontal) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
</style>
