<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import ProfileDisplay from '@/views/pages/ProfileDisplay.vue';


const route = useRoute();

const currentPerson = ref(null);
const isLoading = ref(true);

// --- MOCK PINIA STORE FOR NOW ---
const MOCK_DB_INDIVIDUALS = [
    {
        id: "I1",
        notes: [],
        media: ["O1"], // Assuming "O1" is relevant if you map it later
        sources: [],
        lastChange: null,
        associations: [],
        name: "MUSTERMANN Max, Manfred", // Full name string
        children: ["I10", "I11"],
        givenName: "Max, Manfred",    // This is what ProfileDisplay might use for firstName
        mother: "I13",
        father: "I12",
        parents: "F5",
        surname: "Mustermann",        // This is what ProfileDisplay might use for lastName
        burialDate: null,
        deathDate: null,              // This is what ProfileDisplay might use for deathDate
        baptismDate: null,
        birthDate: "21.05.1943",      // This is what ProfileDisplay might use for birthDate
        isMale: true,                 // ProfileDisplay would convert this to gender 'm' or 'f'
        birthLocation: "P_BROOWOJO93FH", // ProfileDisplay would need to map/display this
        baptismLocation: null,
        deathLocation: null,          // ProfileDisplay would need to map/display this
        burialLocation: null,
        alternativeNames: "",         // ProfileDisplay might use for nickname
        primaryImage: "O1"            // ProfileDisplay would need to map to an image URL
    },
    {
        id: "I2",
        notes: [],
        media: [],
        sources: [],
        lastChange: null,
        associations: [],
        name: "GABLER Erika",
        children: ["I10", "I11"],
        givenName: "Erika",
        mother: "I14",
        father: "I4",
        parents: "F2",
        surname: "Gabler",
        burialDate: null,
        deathDate: null,
        baptismDate: null,
        birthDate: "12.09.1945",
        isMale: false,
        birthLocation: "P29",
        baptismLocation: null,
        deathLocation: null,
        burialLocation: null,
        alternativeNames: ""
    },
    {
        id: "I3",
        notes: [],
        media: [],
        sources: [],
        lastChange: null,
        associations: [],
        name: "MUSTERMANN Leon",
        children: [],
        givenName: "Leon",
        mother: "I15",
        father: "I11",
        parents: "F3",
        surname: "Mustermann",
        burialDate: null,
        deathDate: null,
        baptismDate: null,
        birthDate: "15.03.2003",
        isMale: true,
        birthLocation: null,
        baptismLocation: null,
        deathLocation: null,
        burialLocation: null,
        alternativeNames: ""
    },
    {
        id: "I5",
        notes: ["N1"],
        media: [],
        sources: [],
        lastChange: null,
        associations: [],
        name: "GABLER Erik",
        children: [],
        givenName: "Erik",
        mother: "I14",
        father: "I4",
        parents: "F2",
        surname: "Gabler",
        burialDate: null,
        deathDate: null,
        baptismDate: null,
        birthDate: "12.09.1945",
        isMale: true,
        birthLocation: "P29",
        baptismLocation: null,
        deathLocation: null,
        burialLocation: null,
        alternativeNames: "GABLER Norbert"
    }
];

const fetchPersonById = async (id) => {
    console.log('Fetching person with ID:', id);
    // Simulate API call / Pinia store action
    return new Promise((resolve) => {
        setTimeout(() => {
            const person = MOCK_DB_INDIVIDUALS.find((p) => p.id === id);
            resolve(person);
        }, 500);
    });
};
// --- END MOCK ---

onMounted(async () => {
    const personId = route.params.id; // Get ID from route
    if (personId) {
        isLoading.value = true;
        // In real app: currentPerson.value = await individualsStore.fetchIndividualById(personId);
        currentPerson.value = await fetchPersonById(personId);
        isLoading.value = false;
    }
});
</script>

<template>
    <div>
        <div v-if="isLoading" class="text-center">
            <div v-if="isLoading">
                <div class="card p-4 md:p-6">
                    <div class="mb-6">
                        <Skeleton width="40%" height="1.75rem"></Skeleton>
                    </div>

                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="w-full md:w-1/3 lg:w-1/4">
                            <div class="flex flex-col gap-6">
                                <Skeleton width="100%" height="220px" class="rounded-lg"></Skeleton>
                                <Skeleton width="100%" height="80px" class="rounded-lg"></Skeleton>
                                <Skeleton width="100%" height="120px" class="rounded-lg"></Skeleton>
                            </div>
                        </div>
                        <Divider layout="vertical"/>
                        <div class="flex-1">
                            <div class=" h-full">
                                <Skeleton width="100%" height="100%"></Skeleton>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <ProfileDisplay v-else-if="currentPerson" :person="currentPerson" />
        <div v-else class="text-center p-10">
            <p>Person not found.</p>
        </div>
    </div>
</template>
