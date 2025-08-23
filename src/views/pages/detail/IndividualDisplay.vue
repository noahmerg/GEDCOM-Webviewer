<script setup>
// This component is responsible for displaying the details of an individual.
// It receives the processed individual data as a prop and renders it in a two-column layout with multiple tabs.

import { computed, onMounted } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { generateRoute } from '@/router/index.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import PersonSummaryCard from '@/components/PersonSummaryCard.vue';
import SpouseSummaryCard from '@/components/SpouseSummaryCard.vue';
import FactsTab from '@/views/pages/tabs/FactsTab.vue';

// Defines the component's props.
// `person`: The processed person object to display.
const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

const personData = computed(() => props.person);

// Use the breadcrumbs composable to get the breadcrumb items.
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Configuration for the detail fields to be displayed in the left column.
const detailFields = [
    {
        label: 'Geschlecht',
        key: 'genderSymbol',
        tooltip: 'genderText'
    },
    {
        label: 'Geburtstag',
        key: 'displayBirthDate'
    },
    {
        label: 'Geburtsort',
        key: 'displayBirthLocation',
        linkKey: 'birthLocation',
        linkType: 'location'
    },
    {
        label: 'Todestag',
        key: 'displayDeathDate'
    },
    {
        label: 'Todesort',
        key: 'displayDeathLocation',
        linkKey: 'deathLocation',
        linkType: 'location'
    },
    {
        label: 'Todesursache',
        key: 'deathCause'
    },
    {
        label: 'Beruf',
        key: 'displayOccupation',
        linkKey: 'occupation',
        linkType: 'occupation'
    }
];

onMounted(async () => {
    console.log('[IndividualDisplay] personData:');
    console.log(personData);
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Person Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- The primary image of the individual. -->
                    <Image v-if="personData.displayPrimaryImageUrl" :src="personData.displayPrimaryImageUrl" alt="Primäres Bild des Invidiums" imageClass="preview-image max-w-full mx-auto rounded-lg" preview />
                    <!-- Name and Alternative Names -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            {{ personData.surname }}
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ personData.givenName }}
                        </div>
                        <div v-if="personData.alternativeNames" class="font-normal text-gray-700 dark:text-gray-400 leading-8">
                            {{ personData.alternativeNames }}
                        </div>
                    </div>

                    <!-- The detail fields component, which displays the configured fields. -->
                    <DetailFields :fields="detailFields" :data="personData" />
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column: Tabs with additional information -->
            <div class="flex-1">
                <Tabs value="0" :scrollable="true">
                    <TabList>
                        <Tab value="0">Familie & Beziehungen</Tab>
                        <Tab value="1">Fakten</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <!-- Family & Relationships Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <div class="flex flex-wrap -mx-2">
                            <!-- Mother -->
                            <div class="w-full mb-4 md:w-1/2 px-2">
                                <h3 class="mb-0">Mutter</h3>
                                <PersonSummaryCard v-if="personData.motherObject" :person="personData.motherObject" />
                                <p v-else class="text-gray-600">Keine Mutter verzeichnet.</p>
                            </div>

                            <!-- Father -->
                            <div class="w-full mb-4 md:w-1/2 px-2">
                                <h3 class="mb-0">Vater</h3>
                                <PersonSummaryCard v-if="personData.fatherObject" :person="personData.fatherObject" />
                                <p v-else class="text-gray-600">Kein Vater verzeichnet.</p>
                            </div>

                            <!-- Siblings -->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Geschwister</h3>
                                <div v-if="personData.siblingsObjects?.length > 0" class="flex flex-wrap -mx-2">
                                    <div v-for="sibling in personData.siblingsObjects" :key="sibling.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                        <PersonSummaryCard :person="sibling" showGender />
                                    </div>
                                </div>
                                <p v-else class="text-gray-600">Keine Geschwister verzeichnet.</p>
                            </div>

                            <!-- Spouses & Families -->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Ehepartner & Familien</h3>
                                <div v-if="personData.spouseObjects?.length > 0" class="space-y-6">
                                    <SpouseSummaryCard v-for="rel in personData.spouseObjects" :key="rel.familyId" :relationship="rel" />
                                </div>
                                <p v-else class="text-gray-600">Keine Ehepartner verzeichnet.</p>
                            </div>

                            <!-- Unassigned Children -->
                            <div v-if="personData.unassignedChildren?.length > 0" class="w-full px-2">
                                <Divider v-if="personData.spouseObjects?.length > 0" class="my-4" />
                                <h3 class="mb-2">Weitere Kinder</h3>
                                <div class="flex flex-wrap -mx-2">
                                    <div v-for="child in personData.unassignedChildren" :key="child.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                        <PersonSummaryCard :person="child" :show-gender="true" />
                                    </div>
                                </div>
                            </div>

                            <!-- Associations -->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Assoziationen</h3>
                                <div v-if="personData.associationsObjects?.length > 0">
                                    <div v-for="assoc in personData.associationsObjects" :key="assoc.id" class="mb-1">
                                        <span class="font-medium">{{ assoc.relation }}:</span>
                                        <RouterLink :to="generateRoute(assoc.targetObject.id, 'individual')" class="link ml-2"> {{ assoc.targetObject.givenName }} {{ assoc.targetObject.surname }} </RouterLink>
                                    </div>
                                </div>
                                <p v-else class="text-gray-600">Keine Assoziationen verzeichnet.</p>
                            </div>
                        </div>
                    </TabPanel>

                    <!-- Facts Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <FactsTab :facts="personData.processedFacts" title="Fakten" empty-text="Keine Fakten für diese Person erfasst." />
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="personData.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="personData.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="personData.displayNotes" />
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
