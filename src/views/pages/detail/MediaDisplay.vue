<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import router from '@/router/index.js';

const props = defineProps({
    media: {
        type: Object,
        default: () => ({})
    }
});

const gedcomStore = useGedcomStore();
const mediaData = computed(() => props.media);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Definiere die Detail-Felder für Media
const detailFields = [
    {
        label: 'Titel',
        key: 'title'
    },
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
        type: 'boolean'
    }
];

// Computed Properties für aufgelöste Beziehungen
const resolvedNotes = computed(() => {
    return gedcomStore.getNotesForMedia(mediaData.value.id);
});

const resolvedSources = computed(() => {
    return gedcomStore.getSourcesForMedia(mediaData.value.id);
});

// Berechne die volle URL für das Bild
const mediaUrl = computed(() => {
    if (!mediaData.value.relativePath) {
        console.log('No relativePath found');
        return '/placeholder-image.png';
    }

    const path = mediaData.value.relativePath.startsWith('/')
        ? mediaData.value.relativePath
        : `/${mediaData.value.relativePath}`;

    const fullUrl = `/data${path}`;
    console.log('Generated media URL:', fullUrl);
    return fullUrl;
});

// Erweitere die mediaData um aufgelöste Felder
const enrichedMediaData = computed(() => {
    const enriched = {
        ...mediaData.value,
        resolvedNotes: resolvedNotes.value,
        resolvedSources: resolvedSources.value,
        fullUrl: mediaUrl.value
    };
    console.log('Enriched media data:', enriched);
    return enriched;
});

function navigateToSource(sourceId) {
    if (sourceId) {
        router.push({ name: 'SourceDetail', params: { id: sourceId } });
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />

        <!-- Main Content Card -->
        <div class="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <!-- Content Section -->
                <div class="flex-1 space-y-6">
                    <!-- Title -->
                    <div>
                        <h1 class="text-2xl lg:text-3xl font-bold mb-2">
                            {{ enrichedMediaData.title || 'Unbenanntes Media-Objekt' }}
                        </h1>
                        <p v-if="enrichedMediaData.format" class="text-gray-600 dark:text-gray-400">
                            {{ enrichedMediaData.format }}
                            <span v-if="enrichedMediaData.type"> - {{ enrichedMediaData.type }}</span>
                        </p>
                    </div>


                    <!-- Image Section -->
                    <div v-if="enrichedMediaData.isImage && enrichedMediaData.fullUrl" class="w-auto">
                        <Image
                            :src="enrichedMediaData.fullUrl"
                            :alt="enrichedMediaData.title || 'Media-Objekt'"
                            imageClass="w-full rounded-lg"
                            preview
                        />
                    </div>

                    <!-- Quick Info -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div v-if="enrichedMediaData.format" class="flex items-start space-x-3">
                            <i class="pi pi-file text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Format</p>
                                <p class="text-gray-600 dark:text-gray-400">{{ enrichedMediaData.format }}</p>
                            </div>
                        </div>

                        <div v-if="enrichedMediaData.type" class="flex items-start space-x-3">
                            <i class="pi pi-tag text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Typ</p>
                                <p class="text-gray-600 dark:text-gray-400">{{ enrichedMediaData.type }}</p>
                            </div>
                        </div>

                        <div v-if="enrichedMediaData.relativePath" class="flex items-start space-x-3">
                            <i class="pi pi-folder text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Dateipfad</p>
                                <p class="text-gray-600 dark:text-gray-400 break-all">{{ enrichedMediaData.relativePath }}</p>
                            </div>
                        </div>

                        <div v-if="enrichedMediaData.isImage !== undefined" class="flex items-start space-x-3">
                            <i class="pi pi-image text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Bild</p>
                                <p class="text-gray-600 dark:text-gray-400">
                                    {{ enrichedMediaData.isImage ? 'Ja' : 'Nein' }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Sources Preview -->
                    <div v-if="resolvedSources && resolvedSources.length > 0" class="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <h3 class="font-medium mb-2">Quellen</h3>
                        <div class="space-y-1">
                            <div v-for="source in resolvedSources.slice(0, 3)" :key="source.sourceId" class="text-sm">
                                <a @click="navigateToSource(source.sourceId)"
                                   class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                    {{ source.sourceObject?.title || `Quelle ${source.sourceId}` }}
                                </a>
                            </div>
                            <p v-if="resolvedSources.length > 3" class="text-xs text-gray-500">
                                ... und {{ resolvedSources.length - 3 }} weitere
                            </p>
                        </div>
                    </div>

                    <!-- Notes Preview -->
                    <div v-if="resolvedNotes && resolvedNotes.length > 0" class="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <h3 class="font-medium mb-2">Notizen</h3>
                        <div class="space-y-2">
                            <div v-for="note in resolvedNotes.slice(0, 2)" :key="note.id" class="text-sm text-gray-700 dark:text-gray-300">
                                <p class="line-clamp-2">{{ note.text }}</p>
                            </div>
                            <p v-if="resolvedNotes.length > 2" class="text-xs text-gray-500">
                                ... und {{ resolvedNotes.length - 2 }} weitere Notizen
                            </p>
                        </div>
                    </div>
                </div>
            </div>
    </div>
</template>

<style scoped>
.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.line-clamp-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
