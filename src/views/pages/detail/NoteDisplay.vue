<script setup>
// This component is responsible for displaying the details of a note.
// It shows the note's text content and lists all references to this note from other entities.

import { computed } from 'vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';

// Defines the component's props.
// `note`: The processed note object to display.
const props = defineProps({
    note: {
        type: Object,
        default: () => ({})
    }
});

const noteData = computed(() => props.note);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Detail fields for the left column (currently empty).
const detailFields = [];

// Computed property to check if there are any references to this note.
const hasAnyReferences = computed(() => {
    return noteData.value.noteReferences && noteData.value.noteReferences.length > 0;
});

// Labels for different entity types, used in the references tab.
const entityTypeLabels = {
    individual: 'Person',
    family: 'Familie',
    media: 'Medium',
    location: 'Ort',
    repository: 'Repository',
    note: 'Notiz',
    occupation: 'Beruf',
    source: 'Quelle'
};
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Note Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Notiz</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ noteData.id }}
                        </div>
                    </div>
                    <DetailFields :fields="detailFields" :data="noteData" />
                </div>
            </div>

            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column: Tabs with note content and other information -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Inhalt</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <!-- Note Content Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Notiz-Inhalt</h3>
                        <div class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {{ noteData.text || 'Kein Text verfügbar.' }}
                        </div>
                    </TabPanel>

                    <!-- References Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Wo diese Notiz referenziert wird</h3>

                        <div v-if="hasAnyReferences">
                            <div class="space-y-4">
                                <div v-for="reference in noteData.noteReferences" :key="reference.id" class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ getDisplayLabelForFact(reference) }}</span>
                                        <span class="text-sm text-gray-500">{{ entityTypeLabels[reference.entityType] || 'Unbekannt' }}</span>
                                    </div>

                                    <div class="mb-2">
                                        <RouterLink v-if="reference.parentEntity" :to="generateRoute(reference.parentEntity.id, reference.entityType)" class="link font-medium">
                                            <span v-if="reference.entityType === 'individual'">{{ reference.parentEntity.givenName }} {{ reference.parentEntity.surname }}</span>
                                            <span v-else-if="reference.entityType === 'family'">{{ reference.parentEntity.name || `Familie ${reference.parentEntity.id}` }}</span>
                                            <span v-else>{{ reference.parentEntity.name || `Entität ${reference.parentEntity.id}` }}</span>
                                        </RouterLink>
                                    </div>

                                    <p v-if="reference.displayDate && reference.displayDate !== '-'" class="text-sm text-gray-600 mb-1">Datum: {{ reference.displayDate }}</p>
                                    <p v-if="reference.place?.name" class="text-sm text-gray-600 mb-1">Ort: {{ reference.place.name }}</p>
                                    <p v-if="reference.value" class="text-sm text-gray-600">{{ reference.value }}</p>
                                    <p v-if="reference.entityType === 'note' && reference.parentEntity.text" class="text-sm text-gray-600 whitespace-pre-wrap">{{ reference.parentEntity.text }}</p>
                                </div>
                            </div>
                        </div>

                        <p v-else class="text-gray-600">Diese Notiz wird nirgendwo referenziert.</p>
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="noteData.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel class="pt-3 mt-2" value="3">
                        <SourcesTab :sources="noteData.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="noteData.displayNotes" />
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    </div>
</template>

<style scoped>
.whitespace-pre-wrap {
    white-space: pre-wrap;
}
</style>
