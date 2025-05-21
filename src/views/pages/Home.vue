<script setup>

import { computed } from 'vue';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        icon: 'pi pi-home'
    });
    return items;
});
</script>

<template>
    <div class="card p-4 md:p-6">
        <AppBreadCrumb :model="breadcrumbModel" class="mb-6"/>
        To be implemented
    </div>
</template>

<style scoped>
</style>
