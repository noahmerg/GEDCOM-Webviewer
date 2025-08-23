<!--
This Vue component displays a dashboard with various statistics derived from GEDCOM data.
It uses PrimeVue components like Chart and DataTable to visualize the information.
The script section calculates all the necessary data points, and the template section renders them.
-->
<script setup>
import { computed, ref } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js'; // Pinia store for GEDCOM data
import Chart from 'primevue/chart'; // Chart component from PrimeVue
import DataTable from 'primevue/datatable'; // DataTable component from PrimeVue
import Column from 'primevue/column'; // Column component for DataTable

// Initialize the GEDCOM store
const gedcomStore = useGedcomStore();

/**
 * Helper function to extract the year from a date object.
 * @param {object} dateObject - The date object from the store.
 * @returns {number|null} The year or null if not available.
 */
const getYear = (dateObject) => {
    return dateObject?.timeStamp?.[0] || null;
};

/**
 * Helper function to get the month index (0-11) from a date object.
 * @param {object} dateObject - The date object from the store.
 * @returns {number} The month index or -1 if not available.
 */
const getMonthIndex = (dateObject) => {
    const month = dateObject?.timeStamp?.[1];
    return month ? month - 1 : -1;
};

/**
 * Calculates the age of a person.
 * If the person is deceased, it calculates the age at death.
 * If the person is alive, it calculates the current age.
 * @param {object} person - The person object from the store.
 * @returns {number|null} The calculated age or null if birth year is not available.
 */
const getAge = (person) => {
    const birthYear = getYear(person.birthDate);
    if (!birthYear) return null;

    const deathYear = getYear(person.deathDate);
    // Wenn verstorben, Alter bei Tod berechnen
    if (deathYear) {
        return deathYear - birthYear;
    }
    // Für lebende Personen Alter bis heute berechnen
    return new Date().getFullYear() - birthYear;
};

/**
 * Computes the main statistics for the dashboard cards.
 * This includes total individuals, total families, average life expectancy, and data quality.
 */
const stats = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return [];
    const individuals = gedcomStore.allIndividualsArray.value;
    const families = gedcomStore.allFamiliesArray.value;

    // Calculate average life expectancy based on deceased individuals with known birth and death dates
    const deceasedWithAge = individuals
        .filter((p) => p.deathDate && p.birthDate)
        .map(getAge)
        .filter((age) => age !== null && age >= 0);

    const avgLifeExpectancy = deceasedWithAge.length > 0 ? `${(deceasedWithAge.reduce((a, b) => a + b, 0) / deceasedWithAge.length).toFixed(1)} Jahre` : 'N/A';

    // Calculate data quality based on the percentage of individuals with a birth date
    const withBirthDate = individuals.filter((p) => p.birthDate).length;
    const dataQuality = individuals.length > 0 ? `${((withBirthDate / individuals.length) * 100).toFixed(0)} %` : '0 %';

    return [
        { title: 'Personen Gesamt', value: individuals.length, icon: 'pi pi-users', color: 'blue' },
        { title: 'Familien', value: families.length, icon: 'pi pi-sitemap', color: 'orange' },
        { title: 'Ø Lebenserwartung', value: avgLifeExpectancy, icon: 'pi pi-hourglass', color: 'purple', subtext: 'Basierend auf vorhandenen Geburts- und Todesdatum einzelner Personen' },
        { title: 'Datenqualität', value: dataQuality, icon: 'pi pi-check-square', color: 'green', subtext: 'Personen mit Geb.-Datum' }
    ];
});

/**
 * Computes data for the summary table.
 * This includes statistics about living/deceased individuals, marriage ages, and children per family, broken down by gender.
 */
const summaryTableData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return [];
    const individuals = gedcomStore.allIndividualsArray.value;
    const families = gedcomStore.allFamiliesArray.value;

    const men = individuals.filter((p) => p.male);
    const women = individuals.filter((p) => !p.male);

    // Calculate living vs deceased counts
    const living = individuals.filter((p) => !p.deathDate).length;
    const deceased = individuals.length - living;
    const livingMen = men.filter((p) => !p.deathDate).length;
    const deceasedMen = men.length - livingMen;
    const livingWomen = women.filter((p) => !p.deathDate).length;
    const deceasedWomen = women.length - livingWomen;

    // Calculate average marriage age
    let totalMarriageAge = 0,
        maleMarriageAge = 0,
        femaleMarriageAge = 0;
    let marriageCount = 0,
        maleMarriageCount = 0,
        femaleMarriageCount = 0;

    families.forEach((family) => {
        const marriageYear = getYear(family.marriageDate);
        if (!marriageYear) return;

        const husband = gedcomStore.getIndividualById(family.husband);
        if (husband) {
            const birthYear = getYear(husband.birthDate);
            if (birthYear) {
                const age = marriageYear - birthYear;
                if (age >= 0) {
                    maleMarriageAge += age;
                    totalMarriageAge += age;
                    maleMarriageCount++;
                    marriageCount++;
                }
            }
        }

        const wife = gedcomStore.getIndividualById(family.wife);
        if (wife) {
            const birthYear = getYear(wife.birthDate);
            if (birthYear) {
                const age = marriageYear - birthYear;
                if (age >= 0) {
                    femaleMarriageAge += age;
                    totalMarriageAge += age;
                    femaleMarriageCount++;
                    marriageCount++;
                }
            }
        }
    });

    // Calculate average number of children per family
    const totalChildren = families.reduce((sum, family) => sum + (family.children?.length || 0), 0);
    const avgChildren = families.length > 0 ? (totalChildren / families.length).toFixed(2) : '0.00';

    // Calculate data quality for men and women
    const qualityMen = men.length > 0 ? `${((men.filter((p) => p.birthDate).length / men.length) * 100).toFixed(0)} %` : 'N/A';
    const qualityWomen = women.length > 0 ? `${((women.filter((p) => p.birthDate).length / women.length) * 100).toFixed(0)} %` : 'N/A';

    return [
        { metric: 'Lebend / Verstorben', total: `${living} / ${deceased}`, men: `${livingMen} / ${deceasedMen}`, women: `${livingWomen} / ${deceasedWomen}` },
        {
            metric: 'Ø Heiratsalter',
            total: marriageCount > 0 ? `${(totalMarriageAge / marriageCount).toFixed(1)} Jahre` : 'N/A',
            men: maleMarriageCount > 0 ? `${(maleMarriageAge / maleMarriageCount).toFixed(1)} Jahre` : 'N/A',
            women: femaleMarriageCount > 0 ? `${(femaleMarriageAge / femaleMarriageCount).toFixed(1)} Jahre` : 'N/A'
        },
        { metric: 'Ø Kinder pro Familie', total: avgChildren, men: '-', women: '-' },
        { metric: 'Personen mit Geb.-Datum', total: stats.value[3]?.value || 'N/A', men: qualityMen, women: qualityWomen }
    ];
});

/**
 * Computes the top 5 most common surnames.
 */
const surnames = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return [];
    const individuals = gedcomStore.allIndividualsArray.value;
    const surnameCounts = individuals.reduce((acc, p) => {
        if (p.surname) acc[p.surname] = (acc[p.surname] || 0) + 1;
        return acc;
    }, {});
    const colors = ['orange', 'cyan', 'pink', 'green', 'teal'];
    return Object.entries(surnameCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, count], i) => ({
            name,
            count,
            percentage: (count / individuals.length) * 100,
            color: colors[i] || 'gray'
        }));
});

/**
 * Computes the top 5 most common given names for males and females.
 */
const givenNamesData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return { male: [], female: [] };
    const individuals = gedcomStore.allIndividualsArray.value;
    const maleNames = {},
        femaleNames = {};
    individuals.forEach((p) => {
        const name = p.givenName?.split(',')[0].split(' ')[0]; // Only considers the first given name
        if (name) {
            if (p.male) maleNames[name] = (maleNames[name] || 0) + 1;
            else femaleNames[name] = (femaleNames[name] || 0) + 1;
        }
    });
    const sortAndSlice = (obj) =>
        Object.entries(obj)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([name, count]) => ({ name, count }));
    return {
        male: sortAndSlice(maleNames),
        female: sortAndSlice(femaleNames)
    };
});

/**
 * Computes the top 5 most common birthplaces.
 */
const birthplacesData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return [];
    const individuals = gedcomStore.allIndividualsArray.value;
    const places = individuals.reduce((acc, p) => {
        if (p.birthPlace) acc[p.birthPlace] = (acc[p.birthPlace] || 0) + 1;
        return acc;
    }, {});
    const colors = ['teal', 'indigo', 'orange', 'red', 'purple'];
    const totalWithPlace = Object.values(places).reduce((s, c) => s + c, 0);
    if (totalWithPlace === 0) return [];
    return Object.entries(places)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([place, count], i) => ({
            place,
            count,
            percentage: (count / totalWithPlace) * 100,
            color: colors[i] || 'gray'
        }));
});

/**
 * Computes data for the gender distribution pie chart.
 */
const genderChartData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return { labels: [], datasets: [] };
    const individuals = gedcomStore.allIndividualsArray.value;
    const men = individuals.filter((p) => p.male).length;
    const women = individuals.filter((p) => !p.male).length;
    const unknown = individuals.length - men - women;
    return {
        labels: ['Männer', 'Frauen', 'Unbekannt'],
        datasets: [{ data: [men, women, unknown], backgroundColor: ['#42A5F5', '#EC407A', '#78909C'] }]
    };
});
const genderChartOptions = ref({ responsive: true, plugins: { legend: { position: 'top' } } });

/**
 * Computes data for the events over time line chart.
 * It groups births, marriages, and deaths by decade.
 */
const eventsOverTimeData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return { labels: [], datasets: [] };
    const births = {},
        marriages = {},
        deaths = {};

    // Count births and deaths per decade
    gedcomStore.allIndividualsArray.value.forEach((p) => {
        const birthYear = getYear(p.birthDate);
        if (birthYear) {
            const decade = Math.floor(birthYear / 10) * 10;
            births[decade] = (births[decade] || 0) + 1;
        }
        const deathYear = getYear(p.deathDate);
        if (deathYear) {
            const decade = Math.floor(deathYear / 10) * 10;
            deaths[decade] = (deaths[decade] || 0) + 1;
        }
    });
    // Count marriages per decade
    gedcomStore.allFamiliesArray.value.forEach((f) => {
        const marriageYear = getYear(f.marriageDate);
        if (marriageYear) {
            const decade = Math.floor(marriageYear / 10) * 10;
            marriages[decade] = (marriages[decade] || 0) + 1;
        }
    });

    // Get all unique decades and sort them
    const allDecades = [...new Set([...Object.keys(births), ...Object.keys(marriages), ...Object.keys(deaths)])].sort();

    return {
        labels: allDecades.map((d) => `${d}er`),
        datasets: [
            { label: 'Geburten', data: allDecades.map((d) => births[d] || 0), borderColor: '#42A5F5', tension: 0.4 },
            { label: 'Heiraten', data: allDecades.map((d) => marriages[d] || 0), borderColor: '#66BB6A', tension: 0.4 },
            { label: 'Tode', data: allDecades.map((d) => deaths[d] || 0), borderColor: '#FFA726', tension: 0.4 }
        ]
    };
});
const lineChartOptions = ref({ responsive: true, plugins: { legend: { display: true, position: 'top' } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } });

/**
 * Computes data for the seasonal distribution bar chart.
 * It counts births, marriages, and deaths for each month of the year.
 */
const seasonalDistributionData = computed(() => {
    if (!gedcomStore.isDataLoaded.value) return { labels: [], datasets: [] };
    const months = ['Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const birthCounts = Array(12).fill(0);
    const marriageCounts = Array(12).fill(0);
    const deathCounts = Array(12).fill(0);

    // Count births per month
    gedcomStore.allIndividualsArray.value.forEach((p) => {
        const monthIndex = getMonthIndex(p.birthDate);
        if (monthIndex !== -1) birthCounts[monthIndex]++;
    });
    // Count marriages per month
    gedcomStore.allFamiliesArray.value.forEach((f) => {
        const monthIndex = getMonthIndex(f.marriageDate);
        if (monthIndex !== -1) marriageCounts[monthIndex]++;
    });
    // Count deaths per month
    gedcomStore.allIndividualsArray.value.forEach((f) => {
        const monthIndex = getMonthIndex(f.deathDate);
        if (monthIndex !== -1) deathCounts[monthIndex]++;
    });

    return {
        labels: months,
        datasets: [
            { label: 'Geburten', data: birthCounts, backgroundColor: '#42A5F5' },
            { label: 'Heiraten', data: marriageCounts, backgroundColor: '#66BB6A' },
            { label: 'Tode', data: deathCounts, backgroundColor: '#FFA726' }
        ]
    };
});
</script>

<template>
    <div>
        <!-- Top section with main statistic cards -->
        <div class="grid grid-cols-12 gap-8 mb-8">
            <div v-for="stat in stats" :key="stat.title" class="col-span-12 md:col-span-6 xl:col-span-3">
                <div class="card h-full">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">{{ stat.title }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stat.value }}</div>
                        </div>
                        <div class="flex items-center justify-center rounded-border" :class="`bg-${stat.color}-100 dark:bg-${stat.color}-400/10`" style="width: 2.5rem; height: 2.5rem">
                            <i class="!text-xl" :class="[stat.icon, `text-${stat.color}-500`]"></i>
                        </div>
                    </div>
                    <span class="text-muted-color">{{ stat.subtext || 'basierend auf allen Daten' }}</span>
                </div>
            </div>
        </div>

        <!-- Main content grid -->
        <div class="grid grid-cols-12 gap-8">
            <!-- Left column with tables and lists -->
            <div class="col-span-12 xl:col-span-5 flex flex-col gap-8">
                <!-- Statistical Summary Table -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6">Statistische Übersicht</div>
                    <DataTable :value="summaryTableData" class="p-datatable-sm" responsiveLayout="scroll">
                        <Column field="metric" header="Merkmal" :style="{ minWidth: '150px' }"></Column>
                        <Column field="total" header="Gesamt"></Column>
                        <Column field="men" header="Männer"></Column>
                        <Column field="women" header="Frauen"></Column>
                    </DataTable>
                </div>

                <!-- Most Common Surnames List -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6">Häufigste Nachnamen</div>
                    <ul class="list-none p-0 m-0">
                        <li v-for="item in surnames" :key="item.name" class="flex justify-between items-center mb-2 text-sm">
                            <span class="truncate" :title="item.name">{{ item.name }}</span>
                            <span class="font-bold">{{ item.count }}x</span>
                        </li>
                    </ul>
                </div>

                <!-- Most Common Given Names List -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6">Häufigste Vornamen</div>
                    <div class="grid grid-cols-2 gap-8">
                        <div>
                            <div class="font-medium text-center mb-2 text-blue-500">Männlich</div>
                            <ul class="list-none p-0 m-0">
                                <li v-for="name in givenNamesData.male" :key="name.name" class="flex justify-between items-center mb-2 text-sm">
                                    <span>{{ name.name }}</span>
                                    <span class="font-bold">{{ name.count }}x</span>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <div class="font-medium text-center mb-2 text-pink-500">Weiblich</div>
                            <ul class="list-none p-0 m-0">
                                <li v-for="name in givenNamesData.female" :key="name.name" class="flex justify-between items-center mb-2 text-sm">
                                    <span>{{ name.name }}</span>
                                    <span class="font-bold">{{ name.count }}x</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <!-- Most Common Birthplaces List -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6">Häufigste Geburtsorte</div>
                    <ul class="list-none p-0 m-0">
                        <li v-for="item in birthplacesData" :key="item.place" class="flex justify-between items-center mb-2 text-sm">
                            <span class="truncate" :title="item.place">{{ item.place }}</span>
                            <span class="font-bold">{{ item.count }}x</span>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- Right column with charts -->
            <div class="col-span-12 xl:col-span-7 flex flex-col gap-8">
                <!-- Events Over Time Chart -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6 text-center">Ereignisse im Zeitverlauf</div>
                    <Chart type="line" :data="eventsOverTimeData" :options="lineChartOptions" />
                </div>
                <!-- Gender Distribution Chart -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6 text-center">Geschlechterverteilung</div>
                    <div class="flex justify-center">
                        <Chart type="pie" :data="genderChartData" :options="genderChartOptions" />
                    </div>
                </div>
                <!-- Seasonal Distribution Chart -->
                <div class="card">
                    <div class="font-semibold text-xl mb-6 text-center">Saisonale Verteilung von Geburten, Heiraten und Toden</div>
                    <Chart type="bar" :data="seasonalDistributionData" />
                </div>
            </div>
        </div>
    </div>
</template>
