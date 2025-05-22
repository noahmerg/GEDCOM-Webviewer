// RepositoriesList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const gedcomStore = useGedcomStore();

const repositoriesList = computed(() => gedcomStore.allRepositoriesArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Archive'
    });

    return items;
});

function viewRepositoryDetails(repository) {
    console.log("Details anzeigen für Archiv:", repository.id, repository);
}

// Hilfsfunktion zur Formatierung der Adresse
function formatAddress(address) {
    if (!address) return '-';

    // Zeilenumbrüche in der Adresse durch HTML-Umbrüche ersetzen
    return address.split('\n').join('<br>');
}

// Hilfsfunktion zum Ermitteln der Anzahl an Quellen für dieses Repository
function getSourcesCount(repository) {
    if (!repository || !repository.id) return 0;

    // Zähle die Quellen, die auf dieses Repository verweisen
    return gedcomStore.allSourcesArray.value.filter(source =>
        source.repository === repository.id
    ).length;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel" />
        <h2 class="text-xl font-semibold mb-4">Archive und Aufbewahrungsorte</h2>

        <DataTable
            :value="repositoriesList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Archiven"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Archive und Aufbewahrungsorte</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Archive gefunden.</div>
            </template>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem;"></Column>

            <!-- Name Spalte -->
            <Column field="name" header="Name" :sortable="true" style="min-width: 20rem;"></Column>

            <!-- Adresse Spalte -->
            <Column field="address" header="Adresse" style="min-width: 20rem;">
                <template #body="{ data }">
                    <div v-if="data.address" class="address" v-html="formatAddress(data.address)"></div>
                    <div v-else>-</div>
                </template>
            </Column>

            <!-- Telefon Spalte -->
            <Column field="phoneNumber" header="Telefon" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ data.phoneNumber || '-' }}
                </template>
            </Column>

            <!-- E-Mail Spalte -->
            <Column field="email" header="E-Mail" style="min-width: 15rem;">
                <template #body="{ data }">
                    {{ data.email || '-' }}
                </template>
            </Column>

            <!-- Anzahl Quellen Spalte -->
            <Column header="Quellen" style="width: 10rem;" :sortable="false">
                <template #body="{ data }">
                    {{ getSourcesCount(data) }}
                </template>
            </Column>

            <!-- Aktionen Spalte -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewRepositoryDetails(data)"
                        v-tooltip.top="'Archivdetails anzeigen'"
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

.address {
    white-space: pre-line;
    line-height: 1.3;
}
</style>
