<script setup>
import { computed, onMounted } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import router, { generateRoute } from '@/router/index.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { createSortableDate, getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const individualsList = computed(() => {
    return gedcomStore.allIndividualsArray.value.map((individual) => {
        const birthLocation = gedcomStore.getLocationById(individual.birthLocation);
        const deathLocation = gedcomStore.getLocationById(individual.deathLocation);

        return {
            ...individual,
            // Date-Objekte NUR für Sortierung (timeStamp basiert)
            birthDateSort: createSortableDate(individual.birthDate),
            deathDateSort: createSortableDate(individual.deathDate),
            lastChangeSort: createSortableDate(individual.lastChange),

            // Aufgelöste Ortsnamen
            birthLocation: birthLocation?.name || individual.birthPlace || '-',
            deathLocation: deathLocation?.name || individual.deathPlace || '-'
        };
    });
});

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function formatName(individual) {
    if (!individual || !individual.name) return 'N/A';
    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, '');
    }
    if (typeof individual.name === 'object' && individual.name !== null) {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim();
    }
    return 'Unbekannter Name';
}

function viewIndividualDetails(individual) {
    console.log('[IndividualList] Details anzeigen für:', individual.id, individual);
    router.push({ name: 'IndividualDetail', params: { id: individual.id } });
}

onMounted(() => {
    console.log('[IndividualList] Individuals List:', individualsList.value);
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <DataTable
            :value="individualsList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Individuen"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Personen</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Individuen gefunden.</div>
            </template>

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'individual')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <Column field="id" header="ID" :sortable="true" style="min-width: 4rem; width: 4rem"></Column>

            <Column field="name" header="Name" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ formatName(data) }}
                </template>
            </Column>

            <!-- Sortierung über timeStamp, Anzeige über formattedDate -->
            <Column field="birthDateSort" header="Geburtsdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.birthDate) }}
                </template>
            </Column>

            <Column field="birthLocation" header="Geburtsort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ data.birthLocation }}
                </template>
            </Column>

            <Column field="deathDateSort" header="Todesdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.deathDate) }}
                </template>
            </Column>

            <Column field="deathLocation" header="Todesort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ data.deathLocation || data.deathPlace }}
                </template>
            </Column>

            <Column field="lastChangeSort" header="Letzte Änderung" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<style scoped>
:deep(.p-tag) {
    font-size: 0.8rem;
    padding: 0.2rem 0.4rem;
}

:deep(.p-datatable-loading-overlay) {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
