// OccupationsList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const gedcomStore = useGedcomStore();

const occupationsList = computed(() => gedcomStore.allOccupationsArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Berufe'
    });

    return items;
});

function viewOccupationDetails(occupation) {
    console.log("Details anzeigen für Beruf:", occupation.id, occupation);
}

// Hilfsfunktion zur Berechnung der Personenanzahl mit diesem Beruf
function getPersonCount(occupation) {
    return occupation.count || 0;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel" />
        <h2 class="text-xl font-semibold mb-4">Berufe</h2>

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

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 12rem;"></Column>

            <!-- Berufsbezeichnung Spalte -->
            <Column field="occupationName" header="Berufsbezeichnung" :sortable="true" style="min-width: 15rem;"></Column>

            <!-- Anzahl Personen Spalte -->
            <Column field="count" header="Anzahl Personen" :sortable="true" style="width: 10rem;">
                <template #body="{ data }">
                    {{ getPersonCount(data) }}
                </template>
            </Column>

            <!-- Aktionen Spalte -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewOccupationDetails(data)"
                        v-tooltip.top="'Berufsdetails anzeigen'"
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
