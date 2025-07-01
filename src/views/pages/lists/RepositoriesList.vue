// RepositoriesList.vue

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

const repositoriesList = computed(() => gedcomStore.allRepositoriesArray).value;

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function viewRepositoryDetails(repository) {
    console.log('Details anzeigen für Archiv:', repository.id, repository);
    router.push({ name: 'RepositoryDetail', params: { id: repository.id } });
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
    return gedcomStore.allSourcesArray.value.filter((source) => source.repository === repository.id).length;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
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

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'repository')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem"></Column>

            <!-- Name Spalte -->
            <Column field="name" header="Name" :sortable="true" style="min-width: 20rem"></Column>

            <!-- Adresse Spalte -->
            <Column field="address" header="Adresse" style="min-width: 20rem">
                <template #body="{ data }">
                    <div v-if="data.address" class="address" v-html="formatAddress(data.address)"></div>
                    <div v-else>-</div>
                </template>
            </Column>

            <!-- Telefon Spalte -->
            <Column field="phoneNumber" header="Telefon" style="min-width: 12rem">
                <template #body="{ data }">
                    {{ data.phoneNumber || '-' }}
                </template>
            </Column>

            <!-- E-Mail Spalte -->
            <Column field="email" header="E-Mail" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ data.email || '-' }}
                </template>
            </Column>

            <!-- Anzahl Quellen Spalte -->
            <Column header="Quellen" style="width: 10rem" :sortable="false">
                <template #body="{ data }">
                    {{ getSourcesCount(data) }}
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
.address {
    white-space: pre-line;
    line-height: 1.3;
}
</style>
