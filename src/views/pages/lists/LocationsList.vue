// LocationList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { getFormattedDate } from '@/utils/date-utils.js';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const locationsList = computed(() => gedcomStore.allLocationsArray).value;

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function viewLocationDetails(location) {
    console.log('Details anzeigen für Ort:', location.id, location);
    router.push({name: "LocationDetail", params: {id: location.id}})
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs"/>
        <h2 class="text-xl font-semibold mb-4">Ortsliste</h2>

        <DataTable
            :value="locationsList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Orten"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Orte</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Orte gefunden.</div>
            </template>

            <!-- Spalten Definitionen -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem;"></Column>

            <Column field="name" header="Name des Ortes" :sortable="true" style="min-width: 15rem;">
                <template #body="{ data }">
                    {{ data.name || 'N/A' }}
                </template>
            </Column>

            <Column field="latitude" header="Breitengrad" :sortable="true" style="min-width: 8rem; width: 10rem;">
                <template #body="{ data }">
                    {{ typeof data.latitude === 'number' ? data.latitude.toFixed(4) : '–' }}
                </template>
            </Column>

            <Column field="longitude" header="Längengrad" :sortable="true" style="min-width: 8rem; width: 10rem;">
                <template #body="{ data }">
                    {{ typeof data.longitude === 'number' ? data.longitude.toFixed(4) : '–' }}
                </template>
            </Column>

            <Column field="lastChangeSort" header="Letzte Änderung" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>

            <!-- Optional: Spalte für Aktionen -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewLocationDetails(data)"
                        v-tooltip.top="'Ortsdetails anzeigen'"
                    />
                </template>
            </Column>

        </DataTable>
    </div>
</template>

<style scoped>

</style>
