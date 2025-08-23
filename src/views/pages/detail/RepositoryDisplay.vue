<script setup>
// This component is responsible for displaying the details of a repository.
// It shows information about the repository and lists all sources found within it.

import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import { RouterLink } from 'vue-router';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Defines the component's props.
// `repository`: The processed repository object to display.
const props = defineProps({
    repository: {
        type: Object,
        default: () => ({})
    }
});

// Configuration for the detail fields to be displayed in the left column.
const detailFields = [
    { label: 'Name', key: 'name' },
    { label: 'Adresse', key: 'address', type: 'multiline' },
    { label: 'Telefon', key: 'phoneNumber' },
    { label: 'E-Mail', key: 'email', type: 'email' },
    { label: 'URLs', key: 'urls', type: 'url_list' }
];
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Repository Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Repository Title -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Repository</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ props.repository.name || 'Unbenanntes Repository' }}
                        </div>
                    </div>
                    <DetailFields :fields="detailFields" :data="repository" />
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Referenzen</Tab>
                        <Tab value="1">Medien</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <!-- References (Sources) Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen zu diesem Repository</h3>
                        <div v-if="props.repository.sourcesInRepository?.length > 0">
                            <div class="space-y-4">
                                <div v-for="source in props.repository.sourcesInRepository" :key="source.id" class="border rounded-lg p-4">
                                    <h4 class="mb-2">
                                        <RouterLink :to="generateRoute(source.id, 'source')" class="font-medium link">
                                            {{ source.title || 'Unbenannte Quelle' }}
                                        </RouterLink>
                                    </h4>

                                    <div class="space-y-2">
                                        <!-- Detail Information -->
                                        <div class="text-sm text-gray-600 space-y-1">
                                            <div v-if="source.page"><strong>Seite:</strong> {{ source.page }}</div>
                                            <div v-if="source.textFromCitation"><strong>Zitat:</strong> {{ source.textFromCitation }}</div>
                                            <div v-if="source.abbreviation"><strong>Abkürzung:</strong> {{ source.abbreviation }}</div>
                                            <div v-if="source.author"><strong>Autor:</strong> {{ source.author }}</div>
                                            <div v-if="source.publication"><strong>Publikation:</strong> {{ source.publication }}</div>
                                            <div v-if="source.text"><strong>Text:</strong> {{ source.text }}</div>
                                        </div>

                                        <!-- Quality Badge -->
                                        <span v-if="source.quality && source.quality !== 'UNKNOWN'" class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                            {{ source.quality }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen in diesem Repository verzeichnet.</p>
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <MediaTab :media="repository.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <SourcesTab :sources="repository.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <NotesTab :notes="repository.displayNotes" />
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

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
