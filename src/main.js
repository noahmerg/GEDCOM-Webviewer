import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import Aura from '@primeuix/themes/aura'; // Stelle sicher, dass dieser Pfad korrekt ist
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';

import '@/assets/styles.scss'; // Stelle sicher, dass dieser Pfad korrekt ist
import { StyleClass } from 'primevue'; // Korrekter Import für die Direktive
import { createPinia } from 'pinia';

// 1. Importiere deinen Store (die Definition)
import { useGedcomStore } from '@/utils/gedcom-store.js'; // Pfad zu deiner Store-Datei

// 2. Importiere deine JSON-Datei
import gedcomJsonDataFromFile from '@/public/data/gedcom_data.json'; // Pfad zu deiner JSON-Datei

const app = createApp(App);

// 3. Erstelle die Pinia-Instanz
const pinia = createPinia();

// 4. Füge Pinia der App hinzu (WICHTIG: Vor der Store-Nutzung)
app.use(pinia);

// 5. JETZT kannst du eine Instanz deines Stores holen
const gedcomStore = useGedcomStore();

// 6. Lade die Daten in den Store
gedcomStore.loadGedcomJson(gedcomJsonDataFromFile);

// Logge zur Überprüfung, ob Daten geladen wurden (optional)
if (gedcomStore.isDataLoaded) {
    console.log(`GEDCOM-Daten aus "${gedcomStore.gedcomFileName || 'unbekannter Datei'}" erfolgreich in den Store geladen.`); // Fallback für FileName
    console.log(`Anzahl Individuen: ${gedcomStore.individuals.size}`);
} else {
    console.error("Fehler: GEDCOM-Daten konnten nicht in den Store geladen werden oder der Store ist nicht korrekt initialisiert.");
}

// Restliche app.use Aufrufe
app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            prefix: 'p', // Optional: Standard-Prefix für PrimeVue-Komponenten
            darkModeSelector: '.app-dark',
            // cssLayer: false // Optional: Falls du CSS Layers nicht nutzt
        }
    }
});
app.use(ToastService);
app.use(ConfirmationService);

app.directive('styleclass', StyleClass);

app.mount('#app');
