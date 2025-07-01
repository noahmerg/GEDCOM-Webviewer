<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

const props = defineProps({
    media: {
        type: Object,
        default: () => ({})
    }
});

// mediaData is now just a direct reference to the complete, pre-processed prop
const mediaData = computed(() => props.media);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [
    {
        label: 'Format',
        key: 'format'
    },
    {
        label: 'Typ',
        key: 'type'
    },
    {
        label: 'Dateipfad',
        key: 'relativePath'
    },
    {
        label: 'Ist Bild',
        key: 'isImage',
        formatter: (value) => (value ? 'Ja' : 'Nein')
    }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') return '-';
    return value;
};
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />

        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <div class="flex flex-col text-center md:text-left">
                        <div class="font-semibold text-2xl leading-8 break-words">
                            {{ mediaData.title || 'Unbenanntes Medium' }}
                        </div>
                    </div>
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key || index">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <div class="m-0 font-medium text-base text-right text-gray-900 dark:text-gray-100">
                                    <p class="break-all">
                                        {{ formatFieldValue(field.formatter ? field.formatter(mediaData[field.key]) : mediaData[field.key]) }}
                                    </p>
                                </div>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>
                    </div>
                </div>
            </div>

            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column: Tabs -->
            <div class="flex-1">
                <Tabs value="0" :scrollable="true">
                    <TabList>
                        <Tab value="0">Medium</Tab>
                        <Tab value="1">Medien</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <!-- Haupt-Medium -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <div v-if="mediaData.isImage && mediaData.fullUrl">
                            <Image :src="mediaData.fullUrl" :alt="mediaData.title || 'Media-Objekt'" imageClass="w-full rounded-lg" preview />
                        </div>
                        <div v-else class="text-center p-10 border rounded-lg">
                            <i class="pi pi-file text-4xl text-gray-400"></i>
                            <p class="mt-4 text-gray-600">Keine visuelle Vorschau für dieses Medienformat verfügbar.</p>
                        </div>
                    </TabPanel>

                    <!-- MEDIEN -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <MediaTab :media="mediaData.displayMedia" />
                    </TabPanel>

                    <!-- QUELLEN -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <SourcesTab :sources="mediaData.displaySources" />
                    </TabPanel>

                    <!-- NOTIZEN -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <NotesTab :notes="mediaData.displayNotes" />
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
.break-words {
    word-break: break-word;
}
</style>
