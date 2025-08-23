<script setup>
// This component is responsible for displaying the details of a source.
// It shows the source's description, repository, and all references to it from other entities.

import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { computed } from 'vue';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Defines the component's props.
// `source`: The processed source object to display.
const props = defineProps({
    source: {
        type: Object,
        default: () => ({})
    }
});

const sourceData = computed(() => props.source);

// Configuration for the detail fields to be displayed in the left column.
const detailFields = [
    { label: 'Autor', key: 'author' },
    { label: 'Veröffentlichung', key: 'publication' }
];

// Computed property to check if there are any references to this source.
const hasReferences = computed(() => {
    return props.source.sourceReferences && props.source.sourceReferences.length > 0;
});

// Labels for different entity types, used in the references tab.
const entityTypeLabels = {
    individual: 'Person',
    family: 'Familie',
    media: 'Medium',
    location: 'Ort',
    repository: 'Repository',
    note: 'Notiz',
    occupation: 'Beruf'
};
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Source Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Quelle</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ sourceData.title || 'Unbenannte Quelle' }}
                        </div>
                        <div v-if="sourceData.abbreviation" class="text-lg text-gray-600 dark:text-gray-400 mt-1">({{ sourceData.abbreviation }})</div>
                    </div>
                    <DetailFields :fields="detailFields" :data="sourceData" />
                </div>
            </div>

            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Beschreibung</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <!-- Description Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Beschreibung</h3>
                        <div v-if="sourceData.text" class="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p class="whitespace-pre-wrap">{{ sourceData.text }}</p>
                        </div>
                        <p v-else class="text-gray-600">Keine Beschreibung verfügbar.</p>

                        <!-- Associated Repository -->
                        <div v-if="sourceData.repositoryObject" class="mt-6">
                            <h4 class="font-medium mb-3">Zugehöriges Repository</h4>
                            <div class="border rounded-lg p-4">
                                <h5 class="font-medium mb-2">
                                    <RouterLink :to="generateRoute(sourceData.repositoryObject.id, 'repository')" class="link text-lg">
                                        {{ sourceData.repositoryObject.name }}
                                    </RouterLink>
                                </h5>
                                <div class="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                                    <div v-if="sourceData.repositoryObject.address">
                                        <strong>Adresse:</strong>
                                        <div class="whitespace-pre-line pl-2">{{ sourceData.repositoryObject.address }}</div>
                                    </div>
                                    <div v-if="sourceData.repositoryObject.phoneNumber"><strong>Telefon:</strong> {{ sourceData.repositoryObject.phoneNumber }}</div>
                                    <div v-if="sourceData.repositoryObject.email">
                                        <strong>E-Mail:</strong> <a :href="`mailto:${sourceData.repositoryObject.email}`" class="link">{{ sourceData.repositoryObject.email }}</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabPanel>

                    <!-- References Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen</h3>
                        <div v-if="hasReferences" class="space-y-4">
                            <!-- A single loop for all references -->
                            <div v-for="ref in sourceData.sourceReferences" :key="ref.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">{{ getDisplayLabelForFact(ref) }}</span>
                                    <span class="text-sm text-gray-500">{{ entityTypeLabels[ref.entityType] || 'Unbekannt' }}</span>
                                </div>

                                <div class="mb-2">
                                    <RouterLink :to="generateRoute(ref.parentEntity.id, ref.entityType)" class="font-medium link">
                                        <span v-if="ref.entityType === 'individual'">{{ ref.parentEntity.givenName }} {{ ref.parentEntity.surname }}</span>
                                        <span v-else-if="ref.entityType === 'family'">{{ ref.parentEntity.name || `Familie ${ref.parentEntity.id}` }}</span>
                                        <span v-else>{{ ref.parentEntity.name || ref.parentEntity.title || `Entität ${ref.parentEntity.id}` }}</span>
                                    </RouterLink>
                                </div>

                                <p v-if="ref.displayDate && ref.displayDate !== '-'" class="text-sm text-gray-600 mb-1">Datum: {{ ref.displayDate }}</p>
                                <p v-if="ref.place?.name" class="text-sm text-gray-600 mb-1">Ort: {{ ref.place.name }}</p>
                                <p v-if="ref.value" class="text-sm text-gray-600">{{ ref.value }}</p>
                                <p v-if="ref.entityType === 'note' && ref.parentEntity.text" class="text-sm text-gray-600 whitespace-pre-wrap">{{ ref.parentEntity.text }}</p>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Diese Quelle wird nirgendwo referenziert.</p>
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="source.displayMedia" />
                    </TabPanel>
                    <!-- Sources Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="source.displaySources" />
                    </TabPanel>
                    <!-- Notes Tab -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="source.displayNotes" />
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
// Scoped styles for the component.
:deep(.compact-divider.p-divider.p-divider-horizontal) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
</style>
