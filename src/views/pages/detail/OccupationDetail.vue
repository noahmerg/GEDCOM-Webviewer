<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import OccupationDisplay from '@/views/pages/detail/OccupationDIsplay.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

</script>

<template>
    <OccupationDisplay/>
</template>


<style scoped>

</style>
