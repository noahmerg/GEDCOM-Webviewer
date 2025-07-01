<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import { Map, TileLayer, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { onMounted, ref, computed } from 'vue';
import router from '@/router/index.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const props = defineProps(['location']);

const locationName = ref(props.location.name);
const locationCoords = ref([props.location.latitude, props.location.longitude]);

// Computed für URL-encodierten Namen
const urlEncodedName = computed(() => encodeURIComponent(locationName.value || ''));

// Computed für Links
const mapLinks = computed(() => {
    const hasCoords = Math.sign(locationCoords.value[0]) !== 0 && Math.sign(locationCoords.value[1]) !== 0;
    const lat = locationCoords.value[0];
    const lng = locationCoords.value[1];

    if (hasCoords) {
        return [
            {
                label: 'Google Maps',
                url: `https://www.google.com/maps/place/${lat}+${lng}/@${lat},${lng},12z`
            },
            {
                label: 'OpenStreetMap',
                url: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12`
            },
            {
                label: 'OpenTopoMap',
                url: `https://www.opentopomap.org/#marker=12/${lat}/${lng}`
            }
        ];
    } else {
        return [
            {
                label: 'Google Maps',
                url: `https://www.google.com/maps/search/?api=1&query=${urlEncodedName.value}`
            }
        ];
    }
});

const researchLinks = computed(() => [
    {
        label: 'Google',
        url: `https://www.google.com/search?q=${urlEncodedName.value}`
    },
    {
        label: 'DuckDuckGo',
        url: `https://duckduckgo.com/?q=${urlEncodedName.value}`
    },
    {
        label: 'Wikipedia',
        url: `https://de.wikipedia.org/wiki/${urlEncodedName.value}`
    },
    {
        label: 'CompGen GOV',
        url: `https://gov.genealogy.net/search/name?name=${urlEncodedName.value}`
    },
    {
        label: 'Meyers Gazetteer',
        url: `https://s.meyersgaz.org/search?search=${urlEncodedName.value}`
    }
]);

const geocode = async (place) => {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${place}&limit=1`);
    const data = await response.json();
    return data[0] ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null;
};

onMounted(async () => {
    console.log(locationName.value);
    console.log(locationCoords.value);

    const coords = Math.sign(locationCoords.value[0]) !== 0 && Math.sign(locationCoords.value[1]) !== 0 ? locationCoords.value : await geocode(locationName.value);

    const map = new Map('map').setView(coords, 13);

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);

    new Marker(coords).addTo(map);

    console.log('coords', coords);
});

const detailFields = [
    { label: 'Breitengrad', key: 'latitude' },
    { label: 'Längengrad', key: 'longitude' }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};

function navigateToEntity(entityId, entityType) {
    if (entityId) {
        if (entityType === 'individual') {
            router.push({ name: 'IndividualDetail', params: { id: entityId } });
        } else if (entityType === 'family') {
            router.push({ name: 'FamilyDetail', params: { id: entityId } });
        }
    }
}

function getFactTypeLabel(tag) {
    const tagLabels = {
        BIRT: 'Geburt',
        DEAT: 'Tod',
        MARR: 'Heirat',
        DIV: 'Scheidung',
        BURI: 'Bestattung',
        RESI: 'Wohnort',
        OCCU: 'Beruf',
        EDUC: 'Bildung',
        EVEN: 'Ereignis',
        ENGA: 'Verlobung',
        DIVF: 'Scheidungsantrag'
    };
    return tagLabels[tag] || tag;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Location Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Location Name -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold text-2xl leading-8">
                            {{ locationName || 'Ortsname' }}
                        </div>
                    </div>

                    <!-- Detail Fields List (Original) -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                    {{ formatFieldValue(props.location[field.key]) }}
                                </p>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>
                    </div>

                    <!-- Maps Section -->
                    <div class="flex flex-col mt-6">
                        <h4 class="text-lg font-semibold mb-2">Karten</h4>
                        <div class="flex flex-col gap-2">
                            <a v-for="link in mapLinks" :key="link.label" :href="link.url" target="_blank" class="link">
                                {{ link.label }}
                            </a>
                        </div>
                    </div>

                    <!-- Research Section -->
                    <div class="flex flex-col mt-6">
                        <h4 class="text-lg font-semibold mb-2">Recherche</h4>
                        <div class="flex flex-col gap-2">
                            <a v-for="link in researchLinks" :key="link.label" :href="link.url" target="_blank" class="link">
                                {{ link.label }}
                            </a>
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
                        <Tab value="0">Karte</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Karte</h3>
                        <div id="map" style="height: 400px; border-radius: 8px"></div>
                    </TabPanel>

                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen</h3>
                        <div v-if="props.location.locationReferences?.length > 0">
                            <div class="space-y-4">
                                <div v-for="reference in props.location.locationReferences" :key="reference.id" class="mb-4 p-4 border rounded-lg">
                                    <h4 class="font-normal mb-0">
                                        <strong>{{ getFactTypeLabel(reference.tag) }}: </strong>
                                        <a v-if="reference.parentEntity" @click="navigateToEntity(reference.parentEntity.id, reference.entityType)" class="link font-medium">
                                            <span v-if="reference.parentEntity.name">{{ reference.parentEntity.name }}</span>
                                            <span v-else>{{ reference.parentEntity.givenName }} {{ reference.parentEntity.surname }}</span>
                                        </a>
                                        <span v-else class="text-gray-500 italic">Unbekannte Entität ({{ reference.parent }})</span>
                                    </h4>

                                    <!-- Datum -->
                                    <p v-if="reference.date?.formattedDate !== '-'" class="text-sm text-gray-600 mb-1"><strong>Datum:</strong> {{ reference.date?.formattedDate || '-' }}</p>

                                    <!-- Zusätzliche Details -->
                                    <p v-if="reference.value" class="text-sm text-gray-600 mb-1">{{ reference.value }}</p>
                                    <p v-if="reference.type" class="text-sm text-gray-500">{{ reference.type }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Referenzen für diesen Ort erfasst.</p>
                    </TabPanel>

                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="location.displayMedia" />
                    </TabPanel>

                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="location.displaySources" />
                    </TabPanel>

                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="location.displayNotes" />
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
