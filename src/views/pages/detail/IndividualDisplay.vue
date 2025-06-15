<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import router from '@/router/index.js';

const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

const personData = computed(() => props.person);

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [
    {
        label: 'Geschlecht',
        key: 'genderSymbol'
    },
    {
        label: 'Geburtstag',
        key: 'displayBirthDate'
    },
    {
        label: 'Geburtsort',
        key: 'displayBirthLocation',
        linkKey: 'birthLocation'
    },
    {
        label: 'Todestag',
        key: 'displayDeathDate'
    },
    {
        label: 'Todesort',
        key: 'displayDeathLocation',
        linkKey: 'deathLocation'
    },
    {
        label: 'Todesursache',
        key: 'deathCause'
    }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function navigateToLocation(locationId) {
    if (locationId) {
        router.push({ name: 'LocationDetail', params: { id: locationId } });
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Person Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <Image v-if="personData.displayPrimaryImageUrl" :src="personData.displayPrimaryImageUrl" alt="Primäres Bild des Invidiums" imageClass="preview-image max-w-full mx-auto rounded-lg" preview />
                    <!-- Name and Alternative Names -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            {{ personData.surname }}
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ personData.givenName }}
                        </div>
                        <div v-if="personData.alternativeNames" class="font-normal text-gray-700 dark:text-gray-400 leading-8">
                            {{ personData.alternativeNames }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key || index">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <!-- Gender Symbol -->
                                <template v-if="field.key === 'genderSymbol'">
                                    <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100" v-tooltip="personData.genderText">
                                        {{ personData.genderSymbol }}
                                    </p>
                                </template>
                                <template v-else-if="field.linkKey && personData[field.linkKey]">
                                    <a @click="navigateToLocation(personData[field.linkKey])" class="m-0 text-base font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                        {{ formatFieldValue(personData[field.key]) }}
                                    </a>
                                </template>
                                <template v-else>
                                    <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                        {{ formatFieldValue(personData[field.key]) }}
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
