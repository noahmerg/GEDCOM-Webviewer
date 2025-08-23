<script setup>
// This component is responsible for displaying the details of a location.
// It includes a map, research links, and tabs for references, media, sources, and notes.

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
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import { getDisplayLabelForFact } from '@/utils/tag-utils.js';
import { generateRoute } from '@/router/index.js';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Defines the component's props.
// `location`: The processed location object to display.
const props = defineProps(['location']);
const locationData = computed(() => props.location);

// Checks if the location has valid coordinates.
const hasValidCoordinates = computed(() => {
    return Math.sign(locationData.value.latitude) !== 0 || Math.sign(locationData.value.longitude) !== 0;
});

// Sets the active tab based on whether there are valid coordinates.
const activeTab = ref(hasValidCoordinates.value ? '0' : '1');

// URL-encoded name for use in links.
const urlEncodedName = computed(() => encodeURIComponent(locationData.value.name || ''));

// Labels for different entity types.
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

// Computed property for map links.
const mapLinks = computed(() => {
    const lat = locationData.value.latitude;
    const lng = locationData.value.longitude;

    if (hasValidCoordinates.value) {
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

// Computed property for research links.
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

/**
 * Geocodes a place name using the Nominatim API.
 * @param {string} place - The name of the place to geocode.
 * @returns {Promise<Array<number>|null>} A promise that resolves to an array of [latitude, longitude] or null.
 */
const geocode = async (place) => {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${place}&limit=1`);
    const data = await response.json();
    return data[0] ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null;
};

// Initializes the Leaflet map when the component is mounted.
onMounted(async () => {
    if (hasValidCoordinates.value) {
        console.log(locationData.value.name);
        console.log(locationData.value.latitude + ' ' + locationData.value.longitude);

        const lat = locationData.value.latitude;
        const lng = locationData.value.longitude;

        const coords = Math.sign(lat) !== 0 || Math.sign(lng) !== 0 ? [lat, lng] : await geocode(locationData.value.name);
        const map = new Map('map').setView(coords, 13);

        new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);

        new Marker(coords).addTo(map);

        console.log('coords', coords);
    }
});

// Configuration for the detail fields.
const detailFields = [
    { label: 'Breitengrad', key: 'displayLatitude' },
    { label: 'Längengrad', key: 'displayLongitude' }
];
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
                            {{ locationData.name || 'Ortsname' }}
                        </div>
                    </div>

                    <DetailFields :fields="detailFields" :data="location" />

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
                <Tabs v-model:value="activeTab">
                    <TabList>
                        <Tab v-if="hasValidCoordinates" value="0">Karte</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <!-- Map Tab -->
                    <TabPanel v-if="hasValidCoordinates" value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Karte</h3>
                        <div id="map" style="height: 400px; border-radius: 8px"></div>
                    </TabPanel>

                    <!-- References Tab -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen</h3>
                        <div v-if="props.location.locationReferences?.length > 0">
                            <div class="space-y-4">
                                <div v-for="reference in props.location.locationReferences" :key="reference.id" class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ getDisplayLabelForFact(reference) }}</span>
                                        <span class="text-sm text-gray-500">{{ entityTypeLabels[reference.entityType] || 'Unbekannt' }}</span>
                                    </div>

                                    <div class="mb-2">
                                        <RouterLink v-if="reference.parentEntity" :to="generateRoute(reference.parentEntity.id, reference.entityType)" class="link font-medium">
                                            <span v-if="reference.entityType === 'individual'"> {{ reference.parentEntity.givenName }} {{ reference.parentEntity.surname }} </span>
                                            <span v-else-if="reference.entityType === 'family'">
                                                {{ reference.parentEntity.name || `Familie ${reference.parentEntity.id}` }}
                                            </span>
                                        </RouterLink>
                                        <span v-else class="text-gray-500 italic">Unbekannte Entität ({{ reference.parent }})</span>
                                    </div>

                                    <p v-if="reference.displayDate !== '-'" class="text-sm text-gray-600 mb-1"><strong>Datum:</strong> {{ reference.displayDate }}</p>
                                    <p v-if="reference.value" class="text-sm text-gray-600 mb-1">{{ reference.value }}</p>
                                    <p v-if="reference.type" class="text-sm text-gray-600">{{ reference.type }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Referenzen für diesen Ort erfasst.</p>
                    </TabPanel>

                    <!-- Media Tab -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="location.displayMedia" />
                    </TabPanel>

                    <!-- Sources Tab -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="location.displaySources" />
                    </TabPanel>

                    <!-- Notes Tab -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="location.displayNotes" />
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
