<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import PersonSummaryCard from '@/components/PersonSummaryCard.vue';
import FactsTab from '@/views/pages/tabs/FactsTab.vue';

const props = defineProps({
    family: {
        type: Object,
        default: () => ({})
    }
});

const familyData = computed(() => props.family);

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [
    {
        label: 'Ehemann',
        key: 'displayHusbandName',
        linkKey: 'husband',
        linkType: 'individual'
    },
    {
        label: 'Ehefrau',
        key: 'displayWifeName',
        linkKey: 'wife',
        linkType: 'individual'
    },
    {
        label: 'Heiratsdatum',
        key: 'displayMarriageDate'
    },
    {
        label: 'Heiratsort',
        key: 'displayMarriageLocation',
        linkKey: 'marriageLocation',
        linkType: 'location'
    },
    {
        label: 'Scheidungsdatum',
        key: 'displayDivorceDate'
    },
    {
        label: 'Scheidungsort',
        key: 'displayDivorceLocation',
        linkKey: 'divorceLocation',
        linkType: 'location'
    },
    {
        label: 'Kinder',
        key: 'displayChildrenCount'
    }
];
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Family Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <Image v-if="familyData.displayPrimaryImageUrl" :src="familyData.displayPrimaryImageUrl" alt="Primäres Bild der Familie" imageClass="preview-image max-w-full mx-auto rounded-lg" preview />

                    <!-- Family Name -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Familie</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ familyData.displayFamilyName }}
                        </div>
                    </div>

                    <DetailFields :fields="detailFields" :data="familyData" />
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column-->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Kinder</Tab>
                        <Tab value="1">Ereignisse</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <TabPanel value="0" class="pt-3">
                        <h3>Kinder</h3>
                        <div v-if="familyData.childrenObjects?.length > 0" class="flex flex-wrap -mx-2">
                            <div v-for="child in familyData.childrenObjects" :key="child.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                <PersonSummaryCard :person="child" showGender />
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Kinder verzeichnet.</p>
                    </TabPanel>

                    <!-- EREIGNISSE -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <FactsTab :facts="familyData.processedFacts" title="Familienereignisse" empty-text="Keine Ereignisse für diese Familie erfasst." />
                    </TabPanel>

                    <!-- MEDIEN -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="familyData.displayMedia" />
                    </TabPanel>

                    <!-- QUELLEN -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="familyData.displaySources" />
                    </TabPanel>

                    <!-- NOTIZEN -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="familyData.displayNotes" />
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
