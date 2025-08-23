<script setup>
// This component is responsible for displaying the details of a media object.
// It shows a preview if the media is an image, and provides tabs for additional information.

import { computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

// Defines the component's props.
// `media`: The processed media object to display.
const props = defineProps({
    media: {
        type: Object,
        default: () => ({})
    }
});

const mediaData = computed(() => props.media);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Configuration for the detail fields to be displayed in the left column.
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
        key: 'image',
        formatter: (value) => (value ? 'Ja' : 'Nein')
    }
];
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />

        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Media Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <div class="flex flex-col text-center md:text-left">
                        <div class="font-semibold text-2xl leading-8 break-words">
                            {{ mediaData.title || 'Unbenanntes Medium' }}
                        </div>
                    </div>

                    <DetailFields :fields="detailFields" :data="mediaData" />
                </div>
            </div>

            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column: Tabs with media preview and other information -->
            <div class="flex-1">
                <Tabs value="0" :scrollable="true">
                    <TabList>
                        <Tab value="0">Medium</Tab>
                        <Tab value="1">Medien</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <!-- Main Media Preview Tab -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <div v-if="mediaData.image && mediaData.fullUrl">
                            <Image :src="mediaData.fullUrl" :alt="mediaData.title || 'Media-Objekt'" imageClass="w-full rounded-lg" preview />
                        </div>
                        <div v-else class="text-center p-10 border rounded-lg">
                            <i class="pi pi-file text-4xl text-gray-400"></i>
                            <p class="mt-4 text-gray-600">Keine visuelle Vorschau für dieses Medienformat verfügbar.</p>
                        </div>
                    </TabPanel>

                    <!-- Other Media Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <MediaTab :media="mediaData.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <SourcesTab :sources="mediaData.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <NotesTab :notes="mediaData.displayNotes" />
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
.break-words {
    word-break: break-word;
}
</style>
