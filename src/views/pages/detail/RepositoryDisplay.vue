<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

</script>

<template>
    <div class="card p-4 md:p-6">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6"/>
    </div>
</template>

<style scoped>

</style>
