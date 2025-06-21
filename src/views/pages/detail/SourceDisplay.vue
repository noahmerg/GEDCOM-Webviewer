<script setup>
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { computed } from 'vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const props = defineProps({
    source: {
        type: Object,
        default: () => ({})
    }
});

const detailFields = [
    { label: 'Titel', key: 'title' },
    { label: 'Autor', key: 'author' },
    { label: 'Abkürzung', key: 'abbreviation' },
    { label: 'Veröffentlichung', key: 'publication' },
    { label: 'Repository', key: 'repositoryName' }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function navigateToRepository(repositoryId) {
    if (repositoryId) {
        router.push({ name: 'RepositoryDetail', params: { id: repositoryId } });
    }
}

function navigateToIndividual(individualId) {
    if (individualId) {
        router.push({ name: 'IndividualDetail', params: { id: individualId } });
    }
}

function navigateToFamily(familyId) {
    if (familyId) {
        router.push({ name: 'FamilyDetail', params: { id: familyId } });
    }
}

function navigateToMedia(mediaId) {
    if (mediaId) {
        router.push({ name: 'MediaDetail', params: { id: mediaId } });
    }
}

function navigateToLocation(locationId) {
    if (locationId) {
        router.push({ name: 'LocationDetail', params: { id: locationId } });
    }
}

function formatLastChange(lastChange) {
    if (!lastChange || !Array.isArray(lastChange)) return '–';
    const [year, month, day, hour, minute, second] = lastChange;
    return `${day.toString().padStart(2, '0')}.${month.toString().padStart(2, '0')}.${year} ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
}

const hasAnyReferences = computed(() => {
    const refs = props.source.sourceReferences;
    if (!refs) return false;

    return (refs.individuals?.length > 0) ||
        (refs.families?.length > 0) ||
        (refs.media?.length > 0) ||
        (refs.locations?.length > 0) ||
        (refs.repositories?.length > 0) ||
        (refs.occupations?.length > 0) ||
        (refs.notes?.length > 0);
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Source Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Source Title -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            Quelle
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ props.source.title || 'Unbenannte Quelle' }}
                        </div>
                        <div v-if="props.source.abbreviation" class="text-lg text-gray-600 dark:text-gray-400 mt-1">
                            ({{ props.source.abbreviation }})
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <div class="m-0 text-base font-medium text-gray-900 dark:text-gray-100 text-right">
                                    <template v-if="field.key === 'repositoryName' && props.source.repositoryObject">
                                        <a @click="navigateToRepository(props.source.repository)"
                                           class="text-primary-600 hover:underline cursor-pointer">
                                            {{ props.source.repositoryObject.name }}
                                        </a>
                                    </template>
                                    <template v-else>
                                        {{ formatFieldValue(props.source[field.key]) }}
                                    </template>
                                </div>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>

                        <!-- Additional Info -->
                        <div v-if="props.source.lastChange">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">Letzte Änderung</p>
                                <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                    {{ formatLastChange(props.source.lastChange) }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Beschreibung</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Notizen</Tab>
                        <Tab value="3">Medien</Tab>
                    </TabList>

                    <TabPanel class="pt-3" value="0">
                        <h3>Beschreibung</h3>
                        <div v-if="props.source.text" class="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p class="whitespace-pre-wrap">{{ props.source.text }}</p>
                        </div>
                        <p v-else class="text-gray-600">Keine Beschreibung verfügbar.</p>

                        <!-- Repository Details -->
                        <div v-if="props.source.repositoryObject" class="mt-6">
                            <h4 class="font-medium mb-3">Repository Details</h4>
                            <div class="border rounded-lg p-4">
                                <h5 class="font-medium mb-2">{{ props.source.repositoryObject.name }}</h5>
                                <div v-if="props.source.repositoryObject.address" class="text-sm text-gray-600 mb-2">
                                    <strong>Adresse:</strong>
                                    <div class="whitespace-pre-line">{{ props.source.repositoryObject.address }}</div>
                                </div>
                                <div v-if="props.source.repositoryObject.phoneNumber" class="text-sm text-gray-600 mb-1">
                                    <strong>Telefon:</strong> {{ props.source.repositoryObject.phoneNumber }}
                                </div>
                                <div v-if="props.source.repositoryObject.email" class="text-sm text-gray-600 mb-1">
                                    <strong>E-Mail:</strong> {{ props.source.repositoryObject.email }}
                                </div>
                                <div v-if="props.source.repositoryObject.urls && props.source.repositoryObject.urls.length > 0"
                                     class="text-sm text-gray-600">
                                    <strong>URLs:</strong>
                                    <ul class="list-disc list-inside">
                                        <li v-for="url in props.source.repositoryObject.urls" :key="url">
                                            <a :href="url" target="_blank" class="text-primary-600 hover:underline">{{ url }}</a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Wo diese Quelle referenziert wird</h3>

                        <!-- Sammle alle Referenzen in einer einzigen Liste -->
                        <div v-if="hasAnyReferences" class="space-y-4">
                            <!-- Personen-Referenzen -->
                            <template v-for="individual in props.source.sourceReferences?.individuals || []" :key="individual.id">
                                <div v-for="reason in individual.referenceReasons" :key="`${individual.id}-${reason}`"
                                     class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Person</span>
                                    </div>

                                    <div class="mb-2">
                                        <a @click="navigateToIndividual(individual.id)"
                                           class="text-primary-600 hover:underline cursor-pointer font-medium">
                                            {{ individual.givenName }} {{ individual.surname }}
                                        </a>
                                    </div>

                                    <p v-if="individual.birthDate?.formattedDate" class="text-sm text-gray-600 mb-1">
                                        Geboren: {{ individual.birthDate.formattedDate }}
                                    </p>
                                    <p v-if="individual.birthPlace" class="text-sm text-gray-500">
                                        {{ individual.birthPlace }}
                                    </p>
                                </div>
                            </template>

                            <!-- Familien-Referenzen -->
                            <template v-for="family in props.source.sourceReferences?.families || []" :key="family.id">
                                <div v-for="reason in family.referenceReasons" :key="`${family.id}-${reason}`"
                                     class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Familie</span>
                                    </div>

                                    <div class="mb-2">
                                        <a @click="navigateToFamily(family.id)"
                                           class="text-primary-600 hover:underline cursor-pointer font-medium">
                                            {{ family.name || `Familie ${family.id}` }}
                                        </a>
                                    </div>

                                    <p v-if="family.marriageDate?.formattedDate" class="text-sm text-gray-600 mb-1">
                                        Eheschließung: {{ family.marriageDate.formattedDate }}
                                    </p>
                                    <p v-if="family.children?.length" class="text-sm text-gray-500">
                                        {{ family.children.length }} Kinder
                                    </p>
                                </div>
                            </template>

                            <!-- Medien-Referenzen -->
                            <div v-for="media in props.source.sourceReferences?.media || []" :key="media.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Medium</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToMedia(media.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ media.title || 'Unbenanntes Medium' }}
                                    </a>
                                </div>

                                <p v-if="media.format" class="text-sm text-gray-600 mb-1">
                                    Format: {{ media.format }}
                                </p>
                                <p v-if="media.type" class="text-sm text-gray-500">
                                    Typ: {{ media.type }}
                                </p>
                            </div>

                            <!-- Orte-Referenzen -->
                            <div v-for="location in props.source.sourceReferences?.locations || []" :key="location.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Ort</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToLocation(location.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ location.name || 'Unbenannter Ort' }}
                                    </a>
                                </div>

                                <p v-if="location.latitude && location.longitude" class="text-sm text-gray-500">
                                    Koordinaten: {{ location.latitude }}, {{ location.longitude }}
                                </p>
                            </div>

                            <!-- Repository-Referenzen -->
                            <div v-for="repository in props.source.sourceReferences?.repositories || []" :key="repository.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Repository</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToRepository(repository.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ repository.name || 'Unbenanntes Repository' }}
                                    </a>
                                </div>

                                <p v-if="repository.address" class="text-sm text-gray-500">
                                    {{ repository.address }}
                                </p>
                            </div>

                            <!-- Berufe-Referenzen -->
                            <div v-for="occupation in props.source.sourceReferences?.occupations || []" :key="occupation.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Beruf</span>
                                </div>

                                <div class="mb-2">
                                    <span class="font-medium">{{ occupation.occupationName || 'Unbenannter Beruf' }}</span>
                                </div>

                                <p class="text-sm text-gray-500">
                                    Anzahl Personen: {{ occupation.count || 0 }}
                                </p>
                            </div>

                            <!-- Notizen-Referenzen -->
                            <div v-for="note in props.source.sourceReferences?.notes || []" :key="note.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Notiz</span>
                                </div>

                                <div class="mb-2">
                                    <span class="font-medium">Notiz {{ note.id }}</span>
                                </div>

                                <p class="text-sm text-gray-600 whitespace-pre-wrap">{{ note.text }}</p>
                            </div>
                        </div>

                        <p v-else class="text-gray-600">Diese Quelle wird nirgendwo referenziert.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Notizen</h3>
                        <div v-if="props.source.resolvedNotes && props.source.resolvedNotes.length > 0">
                            <div class="space-y-4">
                                <div v-for="note in props.source.resolvedNotes" :key="note.id"
                                     class="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded">
                                    <p class="whitespace-pre-wrap">{{ note.text }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Notizen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="3">
                        <h3>Medien</h3>
                        <div v-if="props.source.resolvedMedia && props.source.resolvedMedia.length > 0">
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div v-for="media in props.source.resolvedMedia" :key="media.id"
                                     class="border rounded-lg p-4">
                                    <div v-if="media.isImage && media.relativePath" class="mb-3">
                                        <img :src="media.relativePath" :alt="media.title"
                                             class="w-full h-48 object-cover rounded-lg">
                                    </div>
                                    <h4 class="font-medium mb-2">{{ media.title || 'Unbenanntes Medium' }}</h4>
                                    <p v-if="media.format" class="text-sm text-gray-600 mb-1">
                                        <strong>Format:</strong> {{ media.format }}
                                    </p>
                                    <p v-if="media.type" class="text-sm text-gray-600 mb-1">
                                        <strong>Typ:</strong> {{ media.type }}
                                    </p>
                                    <p v-if="media.relativePath" class="text-sm text-gray-600">
                                        <strong>Pfad:</strong> {{ media.relativePath }}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Medien verzeichnet.</p>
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
