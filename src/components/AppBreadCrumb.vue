<script setup>
import Breadcrumb from 'primevue/breadcrumb'; // Importiere die PrimeVue Breadcrumb Komponente
import { defineProps } from 'vue';

// Definiere die 'model'-Prop, die das Array der Breadcrumb-Items erwartet
defineProps({
    model: {
        type: Array,
        required: true,
        default: () => [] // Guter Default-Wert ist ein leeres Array
    }
});
</script>

<template>
    <Breadcrumb :model="model" class="mb-6">
        <template #item="{ item, props }">
            <!-- Wenn das item eine 'route' hat, rendere es als router-link -->
            <router-link v-if="item.route" v-slot="{ href, navigate, isActive }" :to="item.route" custom>
                <a :href="href" v-bind="props.action" @click="navigate" :aria-current="isActive ? 'page' : undefined">
                    <span v-if="item.icon" :class="[item.icon, 'p-menuitem-icon']" />
                    <span v-if="item.label" class="p-menuitem-text" :class="{ 'ml-2': item.icon && item.label }">{{ item.label }}</span>
                </a>
            </router-link>
            <!-- Andernfalls (wenn item keine 'route' hat), rendere es als einfachen Text -->
            <!-- (z.B. für die aktuelle Seite im Breadcrumb) -->
            <span v-else>
        <span v-if="item.icon" :class="[item.icon, 'p-menuitem-icon']" />
        <span v-if="item.label" class="p-menuitem-text" :class="{ 'ml-2': item.icon && item.label }">{{ item.label }}</span>
      </span>
        </template>
    </Breadcrumb>
</template>

<style scoped>
:deep(.p-breadcrumb .p-menuitem-link[aria-current="page"] .p-menuitem-text) {
    font-weight: 600; /* Beispiel: Aktiven Link fett machen */
}
</style>
