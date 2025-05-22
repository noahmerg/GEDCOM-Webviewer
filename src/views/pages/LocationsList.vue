// LocationList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const gedcomStore = useGedcomStore();

const locationsList = computed(() => gedcomStore.allLocationsArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Orte'
    });

    return items;
});

function viewLocationDetails(location) {
    console.log('Details anzeigen für Ort:', location.id, location);
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel"/>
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
.card {
    background: #ffffff;
    padding: 2rem;
    border-radius: 10px;
    margin-bottom: 1rem;
    box-shadow: 0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12);
}
</style>
