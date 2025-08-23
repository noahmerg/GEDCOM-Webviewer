<script setup>
// This component is responsible for displaying the details of an occupation.
// It shows a list of people with this occupation and provides tabs for additional information.

import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import PersonSummaryCard from '@/components/PersonSummaryCard.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Defines the component's props.
// `occupation`: The processed occupation object to display.
const props = defineProps({
    occupation: {
        type: Object,
        default: () => ({})
    }
});

// Configuration for the detail fields to be displayed in the left column.
const detailFields = [
    { label: 'Berufsbezeichnung', key: 'occupationName' },
    { label: 'Anzahl Personen', key: 'count' }
];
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
                        <div class="font-semibold uppercase text-2xl leading-8">Beruf</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ props.occupation.occupationName || 'Unbekannter Beruf' }}
                        </div>
                    </div>

                    <DetailFields :fields="detailFields" :data="occupation" />
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Personen</Tab>
                        <Tab value="1">Medien</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <!-- People Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Personen mit diesem Beruf</h3>
                        <div v-if="props.occupation.peopleWithOccupation?.length > 0" class="flex flex-wrap -mx-2">
                            <div v-for="person in props.occupation.peopleWithOccupation" :key="person.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                <PersonSummaryCard :person="person" />
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Personen mit diesem Beruf verzeichnet.</p>
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <MediaTab :media="occupation.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <SourcesTab :sources="occupation.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <NotesTab :notes="occupation.displayNotes" />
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
