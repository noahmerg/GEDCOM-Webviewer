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
    source: {
        type: Object,
        default: () => ({})
    }
});

const gedcomStore = useGedcomStore();
const sourceData = computed(() => props.source);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Definiere die Detail-Felder für Sources
const detailFields = [
    {
        label: 'Titel',
        key: 'title'
    },
    {
        label: 'Autor',
        key: 'author'
    },
    {
        label: 'Abkürzung',
        key: 'abbreviation'
    },
    {
        label: 'Veröffentlichung',
        key: 'publication'
    },
    {
        label: 'Repository',
        key: 'repositoryTitle',
        linkKey: 'repository'
    }
];

// Computed Properties für aufgelöste Beziehungen
const resolvedRepository = computed(() => {
    if (sourceData.value.repository) {
        return gedcomStore.getRepositoryOfSource(sourceData.value.id);
    }
    return null;
});

const resolvedNotes = computed(() => {
    return gedcomStore.getNotesForSource(sourceData.value.id);
});

const resolvedMedia = computed(() => {
    return gedcomStore.getMediaForSource(sourceData.value.id);
});

const primaryImage = computed(() => {
    return gedcomStore.getPrimaryImageOfSource(sourceData.value.id);
});

// Erweitere die sourceData um aufgelöste Felder
const enrichedSourceData = computed(() => ({
    ...sourceData.value,
    repositoryTitle: resolvedRepository.value?.title || null,
    displayPrimaryImageUrl: primaryImage.value?.fileUrl || null,
    resolvedNotes: resolvedNotes.value,
    resolvedMedia: resolvedMedia.value
}));

function navigateToRepository(repositoryId) {
    if (repositoryId) {
        router.push({ name: 'RepositoryDetail', params: { id: repositoryId } });
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />

        <!-- Main Content Card -->
        <div class="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div class="flex flex-col lg:flex-row gap-6">
                <!-- Image Section -->
                <div v-if="enrichedSourceData.displayPrimaryImageUrl" class="flex-shrink-0 lg:w-64">
                    <Image
                        :src="enrichedSourceData.displayPrimaryImageUrl"
                        alt="Primäres Bild der Quelle"
                        imageClass="w-full rounded-lg"
                        preview
                    />
                </div>

                <!-- Content Section -->
                <div class="flex-1 space-y-6">
                    <!-- Title -->
                    <div>
                        <h1 class="text-2xl lg:text-3xl font-bold mb-2">
                            {{ enrichedSourceData.title || 'Unbenannte Quelle' }}
                        </h1>
                        <p v-if="enrichedSourceData.abbreviation" class="text-gray-600 dark:text-gray-400">
                            ({{ enrichedSourceData.abbreviation }})
                        </p>
                    </div>

                    <!-- Quick Info -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div v-if="enrichedSourceData.author" class="flex items-start space-x-3">
                            <i class="pi pi-user text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Autor</p>
                                <p class="text-gray-600 dark:text-gray-400">{{ enrichedSourceData.author }}</p>
                            </div>
                        </div>

                        <div v-if="enrichedSourceData.publication" class="flex items-start space-x-3">
                            <i class="pi pi-book text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Veröffentlichung</p>
                                <p class="text-gray-600 dark:text-gray-400">{{ enrichedSourceData.publication }}</p>
                            </div>
                        </div>

                        <div v-if="resolvedRepository" class="flex items-start space-x-3">
                            <i class="pi pi-building text-gray-400 mt-1"></i>
                            <div>
                                <p class="font-medium">Repository</p>
                                <a @click="navigateToRepository(enrichedSourceData.repository)"
                                   class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                    {{ resolvedRepository.title }}
                                </a>
                            </div>
                        </div>
                    </div>

                    <!-- Description Preview -->
                    <div v-if="enrichedSourceData.text" class="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <p class="text-gray-700 dark:text-gray-300 line-clamp-3">
                            {{ enrichedSourceData.text }}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.line-clamp-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
