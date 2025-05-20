<script setup>
import { ref, onMounted } from 'vue';

const gedcom = ref(null);
const firstName = ref('');

onMounted(async () => {
});
</script>

<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Empty Page</div>
        <p>Use this page to start from scratch and place your custom content.</p>
        <p>{{ firstName }}</p>
    </div>
</template>
