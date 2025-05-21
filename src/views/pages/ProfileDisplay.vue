<script setup>
import { ref, defineProps, computed } from 'vue';
import Breadcrumb from 'primevue/breadcrumb';
import Image from 'primevue/image';
import Divider from 'primevue/divider';

const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

// Reactive reference to the person prop
const personData = computed(() => props.person);

const breadcrumbHome = ref({
    icon: 'pi pi-home',
    route: '/'
});

const breadcrumbItems = computed(() => {
    const baseRouteItems = [
        {
            label: 'Individuals',
            route: '/individual'
        }
    ];

    const currentPerson = personData.value;

    if (currentPerson && (currentPerson.givenName || currentPerson.surname)) {
        const personName = `${currentPerson.givenName || ''} ${currentPerson.surname || ''}`.trim();
        // Das letzte Item ist oft nicht routingfähig (repräsentiert die aktuelle Seite)
        // und hat daher keine 'route'-Eigenschaft.
        return [...baseRouteItems, { label: personName || 'Details' }];
    }
    // Fallback, falls keine Personendaten vorhanden sind
    return [...baseRouteItems, { label: 'Name Details' }];
});

// --- Detail Fields Configuration ---
const detailFields = [
    { label: 'Geschlecht', key: 'isMale' },
    {
        label: 'Geburtstag',
        key: 'birthDate',
        transform: (value) => (value && String(value).trim() !== '' ? '*' + value : '-')
    },
    { label: 'Geburtsort', key: 'birthLocation' },
    {
        label: 'Todestag',
        key: 'deathDate',
        transform: (value) => (value && String(value).trim() !== '' ? '†' + value : '-')
    },
    { label: 'Todesort', key: 'deathLocation' },
    { label: 'Beruf, Bildung, Konfession...', key: '' }
];

// --- Computed Display Values for Specific Fields ---
const genderSymbol = computed(() => {
    if (personData.value.isMale === true) return '\u2642';
    if (personData.value.isMale === false) return '\u2640';
    return '-';
});

const genderTooltip = computed(() => {
    if (personData.value.isMale === true) return 'männlich';
    if (personData.value.isMale === false) return 'weiblich';
    return 'nicht spezifiziert';
});

// --- Helper Functions ---
const formatFieldValue = (value, transformFn) => {
    if (transformFn) {
        return transformFn(value);
    }
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};
</script>

<template>
    <div class="card p-4 md:p-6">
        <Breadcrumb :home="breadcrumbHome" :model="breadcrumbItems" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Person Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <Image v-if="profileImageUrl" :src="profileImageUrl" alt="Profil Bild" imageClass="max-w-full mx-auto rounded-lg" preview />
                    <!-- Name and Alternative Names -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            {{ personData.surname || 'Nachname' }}
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ personData.givenName || 'Vorname' }}
                        </div>
                        <div v-if="personData.alternativeNames" class="font-normal text-gray-700 dark:text-gray-400 leading-8">
                            {{ personData.alternativeNames }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <!-- Special handling for Gender -->
                                <template v-if="field.key === 'isMale'">
                                    <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100" v-tooltip="genderTooltip">
                                        {{ genderSymbol }}
                                    </p>
                                </template>
                                <!-- Generic field display -->
                                <template v-else>
                                    <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                        {{ formatFieldValue(personData[field.key], field.transform) }}
                                    </p>
                                </template>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column-->
            <div class="flex-1">
                <div class="bg-surface-card p-4 rounded-lg border border-surface-border h-full">
                    <p class="text-center font-semibold">Rechte Spalte</p>
                    <p class="text-sm text-center">(Tabs mit Beziehungen, Timeline, Quellen)</p>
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
