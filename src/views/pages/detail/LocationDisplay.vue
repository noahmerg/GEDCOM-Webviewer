<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import { Map, TileLayer, Marker } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { onMounted, ref, computed } from 'vue';
import router from '@/router/index.js';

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
    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${place}&limit=1`
    )
    const data = await response.json()
    return data[0] ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null
}

onMounted(async () => {
    console.log(locationName.value);
    console.log(locationCoords.value);

    const coords = (Math.sign(locationCoords.value[0]) !== 0 && Math.sign(locationCoords.value[1]) !== 0)
        ? locationCoords.value
        : await geocode(locationName.value);

    const map = new Map('map').setView(coords, 13);

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);

    new Marker(coords).addTo(map);

    console.log('coords', coords)
})

const detailFields = [
    { label: 'Breitengrad', key: 'latitude' },
    { label: 'Längengrad', key: 'longitude' }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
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
        'BIRT': 'Geburt',
        'DEAT': 'Tod',
        'MARR': 'Heirat',
        'DIV': 'Scheidung',
        'BURI': 'Bestattung',
        'RESI': 'Wohnort',
        'OCCU': 'Beruf',
        'EDUC': 'Bildung',
        'EVEN': 'Ereignis',
        'ENGA': 'Verlobung',
        'DIVF': 'Scheidungsantrag'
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
                            <a v-for="link in mapLinks"
                               :key="link.label"
                               :href="link.url"
                               target="_blank"
                               class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                {{ link.label }}
                            </a>
                        </div>
                    </div>

                    <!-- Research Section -->
                    <div class="flex flex-col mt-6">
                        <h4 class="text-lg font-semibold mb-2">Recherche</h4>
                        <div class="flex flex-col gap-2">
                            <a v-for="link in researchLinks"
                               :key="link.label"
                               :href="link.url"
                               target="_blank"
                               class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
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
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <TabPanel class="pt-3" value="0">
                        <h3>Karte</h3>
                        <div id="map" style="height: 400px; border-radius: 8px;"></div>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Referenzen</h3>
                        <div v-if="props.location.locationReferences && props.location.locationReferences.length > 0">
                            <div v-for="reference in props.location.locationReferences" :key="reference.id" class="mb-4 p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">{{ getFactTypeLabel(reference.tag) }}</span>
                                    <span class="text-sm text-gray-500">{{ reference.date?.formattedDate || '–' }}</span>
                                </div>

                                <!-- Verknüpfte Person/Familie -->
                                <div v-if="reference.parentEntity" class="mb-2">
                                    <a @click="navigateToEntity(reference.parentEntity.id, reference.entityType)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        <span v-if="reference.parentEntity.name">{{ reference.parentEntity.name }}</span>
                                        <span v-else>{{ reference.parentEntity.givenName }} {{ reference.parentEntity.surname }}</span>
                                    </a>
                                </div>

                                <!-- Falls Parent Entity nicht gefunden wurde -->
                                <div v-else class="mb-2">
                                    <span class="text-gray-500 italic">Unbekannte Entität ({{ reference.parent }})</span>
                                </div>

                                <!-- Zusätzliche Details -->
                                <p v-if="reference.value" class="text-sm text-gray-600 mb-1">{{ reference.value }}</p>
                                <p v-if="reference.placeString" class="text-sm text-gray-500">{{ reference.placeString }}</p>
                                <p v-if="reference.type" class="text-sm text-gray-500">{{ reference.type }}</p>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Referenzen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Quellen</h3>
                        <p class="text-gray-600">Keine Quellen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="3">
                        <h3>Notizen</h3>
                        <p class="text-gray-600">Keine Notizen verzeichnet.</p>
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
