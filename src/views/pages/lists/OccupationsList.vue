// OccupationsList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { getFormattedDate } from '@/utils/date-utils.js';
import router, { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const occupationsList = computed(() => gedcomStore.allOccupationsArray).value;

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function viewOccupationDetails(occupation) {
    console.log('Details anzeigen für Beruf:', occupation.id, occupation);
    router.push({ name: 'OccupationDetail', params: { id: occupation.id } });
}

// Hilfsfunktion zur Berechnung der Personenanzahl mit diesem Beruf
function getPersonCount(occupation) {
    return occupation.count || 0;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <DataTable
            :value="occupationsList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Berufen"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Berufe</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Berufe gefunden.</div>
            </template>

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'occupation')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 12rem"></Column>

            <!-- Berufsbezeichnung Spalte -->
            <Column field="occupationName" header="Berufsbezeichnung" :sortable="true" style="min-width: 15rem"></Column>

            <!-- Anzahl Personen Spalte -->
            <Column field="count" header="Anzahl Personen" :sortable="true" style="width: 10rem">
                <template #body="{ data }">
                    {{ getPersonCount(data) }}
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

<style scoped></style>
