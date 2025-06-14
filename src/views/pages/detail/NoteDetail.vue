<script setup>
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import NoteDisplay from '@/views/pages/detail/NoteDisplay.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

</script>

<template>
    <NoteDisplay/>
</template>


<style scoped>

</style>
