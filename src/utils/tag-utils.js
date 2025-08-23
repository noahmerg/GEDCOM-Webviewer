// This file provides utilities for handling GEDCOM tags.

// Mapping of GEDCOM tags (uppercase) to German labels.
export const GEDCOM_TAG_LABELS = {
    ABBR: 'Abkürzung',
    ADDR: 'Adresse',
    ADR1: 'Erste Zeile einer Adresse',
    ADR2: 'Zweite Zeile einer Adresse',
    ADR3: 'Dritte Zeile einer Adresse',
    ADOP: 'Adoption',
    AFN: 'Ancestral File Nummer',
    AGE: 'Alter',
    AGNC: 'Behörde',
    ALIA: 'Alias-Name',
    ANCE: 'Vorfahren',
    ANCI: 'Interessent an Vorfahren',
    ANUL: 'Annullierung',
    ASSO: 'Beziehung zu einer Person',
    AUTH: 'Autor',
    BAPL: 'LDS-Taufe',
    BAPM: 'Taufe',
    BARM: 'Bar-Mitzwah',
    BASM: 'Bas-Mitzwah',
    BIRT: 'Geburt',
    BLES: 'Segnung',
    BLOB: 'Binär-Datei',
    BURI: 'Beerdigung',
    CALN: 'Signatur',
    CAST: 'Stand',
    CAUS: 'Ursache',
    CENS: 'Volkszählung',
    CHAN: 'Änderung',
    CHAR: 'Zeichensatz',
    CHIL: 'Kind',
    CHR: 'Taufe',
    CHRA: 'Erwachsenentaufe',
    CITY: 'Stadt',
    CONC: 'Verkettung',
    CONF: 'Konfirmation/Firmung',
    CONL: 'Konfirmation (LDS)',
    CONT: 'Fortsetzung',
    COPR: 'Copyright',
    CORP: 'Institution',
    CREM: 'Feuerbestattung',
    CTRY: 'Land',
    DATA: 'Quelleninformationen',
    DATE: 'Datum',
    DEAT: 'Tod',
    DESC: 'Nachkommen',
    DESI: 'Interessent an Nachkommen',
    DEST: 'Zielsystem',
    DIV: 'Scheidung',
    DIVF: 'Scheidung eingereicht',
    DSCR: 'Körperliche Beschreibung',
    EDUC: 'Ausbildung',
    EMAIL: 'E-Mail-Adresse',
    EMIG: 'Auswanderung',
    ENDL: 'Endowment (Begabung)',
    ENGA: 'Verlobung',
    EVEN: 'Ereignis',
    FACT: 'Fakt oder Merkmal',
    FAM: 'Familie',
    FAMC: 'Kind einer Familie',
    FAMF: 'Familiendatei',
    FAMS: 'Partner',
    FAX: 'Fax-Nummer',
    FCOM: 'Erstkommunion',
    FILE: 'Datei',
    FONE: 'Audio-Variante eines Textes',
    FORM: 'Format',
    GEDC: 'GEDCOM',
    GIVN: 'Vornamen',
    GRAD: 'Ausbildungsabschluss',
    HEAD: 'Vorspann',
    HUSB: 'Ehemann',
    IDNO: 'Identitätsnummer',
    IMMI: 'Einwanderung',
    INDI: 'Person',
    LANG: 'Sprache',
    LATI: 'Breitengrad',
    LONG: 'Längengrad',
    MAP: 'Karte',
    MARB: 'Aufgebot',
    MARC: 'Ehevertrag',
    MARL: 'Eheerlaubnis',
    MARR: 'Heirat',
    MARS: 'Ehevereinbarung',
    MEDI: 'Medientyp',
    NAME: 'Name',
    NATI: 'Nationalität',
    NATU: 'Einbürgerung',
    NCHI: 'Anzahl Kinder',
    NICK: 'Spitzname',
    NMR: 'Anzahl Heiraten',
    NOTE: 'Notiz',
    NPFX: 'vorangestellter Namenszusatz (Titel)',
    NSFX: 'nachgestellter Namenszusatz',
    OBJE: 'Verweis auf Daten',
    OCCU: 'Beruf',
    ORDI: 'Heilige Handlung',
    ORDN: 'Ordinierung',
    PAGE: 'Seite',
    PEDI: 'Ahnentafel',
    PHON: 'Telefon',
    PLAC: 'Ort',
    POST: 'Postleitzahl',
    PROB: 'Testamentsbestätigung',
    PROP: 'Besitz',
    PUBL: 'Veröffentlichung',
    QUAY: 'Datenqualität',
    REFN: 'Referenznummer',
    RELA: 'Beziehung',
    RELI: 'Religion',
    REPO: 'Aufbewahrungsort',
    RESI: 'Wohnort',
    RESN: 'vertrauliche Daten',
    RETI: 'Ruhestand',
    RFN: 'Datensatznummer',
    RIN: 'Datensatzidentnummer',
    ROLE: 'Rolle',
    ROMN: 'romanisierte Textform',
    SEX: 'Geschlecht',
    SLGC: 'Siegelung an Eltern',
    SLGS: 'Siegelung an Ehepartner',
    SOUR: 'Quelle',
    SPFX: 'Nachnamenspräfix',
    SSN: 'Sozialversicherungsnummer',
    STAE: 'Bundesland',
    STAT: 'Status',
    SUBM: 'Einsender, Übermittler',
    SUBN: 'Übertragung',
    SURN: 'Nachname',
    TEMP: 'LDS-Tempel',
    TEXT: 'Zitat',
    TIME: 'Zeit',
    TITL: 'Titel',
    TRLR: 'Dateiende',
    TYPE: 'Typ',
    VERS: 'Version',
    WIFE: 'Ehefrau',
    WWW: 'URL, Internet-Adresse',
    WILL: 'Testament'
};

/**
 * Returns a readable German label for a GEDCOM fact.
 * It prioritizes the fact's TYPE value, then the mapping for the TAG.
 * @param {object} fact - The fact object (should have at least 'tag' and optionally 'type').
 * @returns {string} The German label or the original tag as a fallback.
 */
export function getDisplayLabelForFact(fact) {
    if (!fact || !fact.tag) return ''; // Invalid fact

    const tagKey = fact.tag.toUpperCase();
    const typeKey = fact.type ? fact.type.toUpperCase() : '';

    // --- Special handling for our reference tags ---
    // This is checked before the general logic.
    switch (tagKey) {
        case 'INDI':
            return 'Person'; // Or more specific: 'Direct Reference (Person)'
        case 'FAM':
            return 'Familie'; // Or more specific: 'Direct Reference (Family)'
        case 'DIREKTE REFERENZ': // Catches the string tag
            return 'Direkte Referenz';
    }
    // --------------------------------------------------------

    // Special handling for the MARR tag (marriage)
    if (tagKey === 'MARR') {
        if (typeKey === 'CIVIL') {
            return 'Standesamtliche Trauung';
        }
        if (typeKey === 'RELI') {
            return 'Kirchliche Trauung';
        }
        // Fallback for MARR without a specific type
        return GEDCOM_TAG_LABELS.MARR || 'Heirat';
    }

    // 1. Check if the fact has a specific 'type' that can serve as a label.
    if (fact.type && fact.type.trim() !== '') {
        return fact.type;
    }

    // 2. If no 'type' is present, use the mapping for the TAG.
    return GEDCOM_TAG_LABELS[tagKey] || fact.tag; // Fallback to the raw fact.tag (important!)
}
