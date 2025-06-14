<script setup>

import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

</script>

<template>
    <div class="card p-4 md:p-6">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6"/>
    </div>
</template>

<style scoped>

</style>
