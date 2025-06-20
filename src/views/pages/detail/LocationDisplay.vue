<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import { Map, TileLayer, Marker } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { onMounted, ref } from 'vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const props = defineProps(['location']);

const locationName = ref(props.location.name);
const locationCoords = ref([props.location.latitude, props.location.longitude]);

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
    { label: 'Ortsname', key: 'name' },
    { label: 'Breitengrad', key: 'latitude' },
    { label: 'Längengrad', key: 'longitude' }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};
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
                        <div class="font-semibold uppercase text-2xl leading-8">
                            {{ locationName || 'Ortsname' }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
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
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column: Map -->
            <div class="flex-1">
                <div class="bg-surface-card p-4 rounded-lg border border-surface-border h-full">
                    <h3 class="text-lg font-semibold mb-4">Karte</h3>
                    <div id="map" style="height: 400px; border-radius: 8px;"></div>
                </div>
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
