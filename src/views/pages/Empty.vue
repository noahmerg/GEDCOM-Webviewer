<script setup>
import { ref, onMounted } from 'vue';

const gedcom = ref(null);
const firstName = ref('');

onMounted(async () => {
    // lädt public/gedcom.json
    const res = await fetch('/data/gedcom.json');
    gedcom.value = await res.json();

    // wenn die Daten da sind, nimm den Namen des ersten Eintrags
    if (gedcom.value?.individuals?.length) {
        firstName.value = gedcom.value.individuals[0].name;
    }
});
</script>

<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Empty Page</div>
        <p>Use this page to start from scratch and place your custom content.</p>
        <p>{{ firstName }}</p>
    </div>
</template>
