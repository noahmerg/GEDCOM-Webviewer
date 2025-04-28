<script setup>
import BestSellingWidget from '@/components/dashboard/BestSellingWidget.vue';
import NotificationsWidget from '@/components/dashboard/NotificationsWidget.vue';
import RecentSalesWidget from '@/components/dashboard/RecentSalesWidget.vue';
import RevenueStreamWidget from '@/components/dashboard/RevenueStreamWidget.vue';
import StatsWidget from '@/components/dashboard/StatsWidget.vue';
</script>

<!--Die Daten die in dem Dashboard sind, sind alle hardcoded (logischerweise)
und soll einfach zeigen wie die Komponenten verwendet werden können-->
<template>
    <!--die Klassen sind von Tailwind CSS, der Code der in den Klassen steht entspricht im Endeffekt
    den Klassennamen und so muss nicht erst das CSS dahinter angepasst werden wenn Änderungen gemacht werden
    sondern diese können direkt mit dem Klassennamen gemacht werden-->
    <!--12-Spalten-Grid-System um möglichst flexibel in der Aufteilung der Elemente zu sein-->
    <div class="grid grid-cols-12 gap-8">
        <!--Erstes oberes element wird direkt aus Statswidget importiert-->
        <StatsWidget />

        <!--Normaler Bildschirm werden 12 Spalten (volle Breite) des Grids verwendet-->
        <!--Bei xl Bildschirmen (Tailwind CSS Breakpoint: xl=1280px udnd Größer) nur 6 Spalten (also Hälfte)-->
        <div class="col-span-12 xl:col-span-6">
            <RecentSalesWidget />
            <BestSellingWidget />
        </div>
        <div class="col-span-12 xl:col-span-6">
            <RevenueStreamWidget />
            <NotificationsWidget />
        </div>
    </div>
</template>
