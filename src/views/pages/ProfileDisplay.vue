<script setup>
import { ref, defineProps, computed } from 'vue';
import Breadcrumb from 'primevue/breadcrumb';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from "@/components/AppBreadCrumb.vue";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

const personData = computed(() => props.person);

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        route: { name: 'IndividualsList' },
        label: 'Individuen'
    });

    const currentPerson = personData.value;
    if (currentPerson && (currentPerson.givenName || currentPerson.surname)) {
        const personName = `${currentPerson.givenName || ''} ${currentPerson.surname || ''}`.trim();
        items.push({ label: personName || 'Details' });
    } else {
        items.push({ label: 'Name Details' });
    }
    return items;
});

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

const formatFieldValue = (value, transformFn) => {
    if (transformFn) {
        return transformFn(value);
    }
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};

const profileImageUrl = computed(() => {
    if (personData.value && personData.value.primaryImage) {
        // This is just placeholder logic. You'll need to adapt it to how you
        // actually resolve image URLs from IDs like "O1".
        if (personData.value.primaryImage === 'O1') {
            // Example: return a publicly accessible image URL for testing
            return 'https://primefaces.org/cdn/primevue/images/galleria/galleria1.jpg';
        }
        // A more realistic example might be:
        // return `/api/media/${personData.value.primaryImage}`;
    }
    return null; // Or a path to a default placeholder image
});
</script>

<template>
    <div class="card p-4 md:p-6">
        <AppBreadCrumb :model="breadcrumbModel" class="mb-6"/>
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
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Header Is</Tab>
                        <Tab value="1">Header II</Tab>
                        <Tab value="2">Header III</Tab>
                    </TabList>
                    <TabPanel value="0">
                        <p>Content for Tab 1</p>
                    </TabPanel>
                    <TabPanel value="1">
                        <p>Content for Tab 2</p>
                    </TabPanel>
                    <TabPanel value="2">
                        <p>Content for Tab 3</p>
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
