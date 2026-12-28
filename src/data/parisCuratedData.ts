import type { LocaleCode } from '../i18n/types';
import type { AttractionInsiderTip } from '../types';

export const PARIS_STARTING_PRICE_LABELS: Record<
  LocaleCode,
  { fromTemplate: string; disclaimer: string }
> = {
  en: {
    fromTemplate: 'From €{price}',
    disclaimer: 'Indicative 2026 starting price · Live rates confirmed on partner checkout.',
  },
  el: {
    fromTemplate: 'Ενδεικτικά από €{price}',
    disclaimer: 'Ενδεικτική τιμή εκκίνησης 2026 · Οι τελικές τιμές επιβεβαιώνονται στον συνεργάτη.',
  },
  es: {
    fromTemplate: 'Desde €{price}',
    disclaimer: 'Precio orientativo 2026 · Tarifas en vivo confirmadas en la web del socio.',
  },
  de: {
    fromTemplate: 'Ab €{price}',
    disclaimer: 'Richtpreis 2026 · Live-Preise werden direkt beim Partner bestätigt.',
  },
  fr: {
    fromTemplate: 'À partir de €{price}',
    disclaimer: 'Tarif indicatif 2026 · Prix en direct confirmés chez le partenaire.',
  },
  it: {
    fromTemplate: 'Da €{price}',
    disclaimer: 'Prezzo indicativo 2026 · Tariffe live confermate sul sito del partner.',
  },
};

export function formatParisStartingPrice(
  locale: LocaleCode,
  priceEur: number
): string {
  const rounded = Math.round(priceEur);
  const copy = PARIS_STARTING_PRICE_LABELS[locale] ?? PARIS_STARTING_PRICE_LABELS.en;
  return copy.fromTemplate.replace('{price}', String(rounded));
}

export const PARIS_INSIDER_TIPS: Record<
  string,
  Record<LocaleCode, AttractionInsiderTip[]>
> = {
  'paris-louvre-priority': {
    en: [
      { label: 'Best Time:', text: 'Book the first 09:00 slot or Friday evening late opening to see the Mona Lisa with thinner crowds.' },
      { label: 'Entrance Tip:', text: 'Use the Carrousel du Louvre underground entrance or Porte des Lions to bypass the outdoor Pyramid queue.' },
      { label: '2026 Pricing:', text: 'Standard adult entry is €22 for EU/EEA residents and €32 for non-EEA visitors (closed Tuesdays).' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε το πρώτο slot στις 09:00 ή το βραδινό της Παρασκευής για λιγότερο κόσμο στη Μόνα Λίζα.' },
      { label: 'Καλύτερη Είσοδος:', text: 'Διαλέξτε την υπόγεια είσοδο Carrousel du Louvre ή την Porte des Lions για να αποφύγετε την ουρά στην Πυραμίδα.' },
      { label: 'Τιμές 2026:', text: 'Η τιμή ενηλίκων είναι €22 για κατοίκους ΕΕ/ΕΟΧ και €32 εκτός ΕΕ (κλειστά κάθε Τρίτη).' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva el primer turno de las 09:00 o el viernes por la noche para ver la Mona Lisa con menos gente.' },
      { label: 'Entrada Recomendada:', text: 'Usa el acceso subterráneo Carrousel du Louvre o Porte des Lions para evitar la cola de la Pirámide.' },
      { label: 'Tarifas 2026:', text: 'Entrada adulta: €22 residentes UE/EEE y €32 visitantes no EEE (cerrado los martes).' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Buche den ersten Slot um 09:00 Uhr oder Freitagabend für deutlich weniger Andrang an der Mona Lisa.' },
      { label: 'Eingangs-Tipp:', text: 'Nutze Carrousel du Louvre (unterirdisch) oder Porte des Lions statt der Warteschlange an der Pyramide.' },
      { label: 'Preise 2026:', text: 'Regulärer Erwachsenentarif: €22 für EU/EWR und €32 für Nicht-EWR-Gäste (dienstags geschlossen).' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez le créneau de 09:00 ou la nocturne du vendredi pour admirer la Joconde plus sereinement.' },
      { label: 'Côté Entrée :', text: 'Passez par le Carrousel du Louvre ou la Porte des Lions pour éviter la file devant la Pyramide.' },
      { label: 'Tarifs 2026 :', text: 'Adulte : 22 € pour les résidents UE/EEE et 32 € hors EEE (fermé le mardi).' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Prenota il primo ingresso alle 09:00 o il venerdì sera per trovare meno folla davanti alla Monna Lisa.' },
      { label: 'Ingresso Consigliato:', text: 'Usa l’ingresso sotterraneo Carrousel du Louvre o Porte des Lions per evitare la coda alla Piramide.' },
      { label: 'Prezzi 2026:', text: 'Biglietto adulto: €22 residenti UE/SEE e €32 extra-SEE (chiuso il martedì).' },
    ],
  },
  'paris-eiffel-tower-summit': {
    en: [
      { label: 'Best Time:', text: 'Book 60 days ahead for sunset slots, or go early morning for crisp light and shorter security lines.' },
      { label: 'Ticket Options:', text: '2026 online summit elevator & hosted packages start from €74 (official counter summit rate is ~€36.70 when available).' },
      { label: 'Good to Know:', text: 'The summit can close briefly in high winds, and the tower sparkles for 5 minutes every hour after dusk.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε νωρίς για ηλιοβασίλεμα ή προτιμήστε πρωινή ώρα για καθαρή ορατότητα και πιο γρήγορο έλεγχο.' },
      { label: 'Επιλογές Εισιτηρίων:', text: 'Τα online πακέτα κορυφής με ασανσέρ & συνοδό ξεκινούν από €74 (επίσημο εκδοτήριο ~€36,70 όταν υπάρχει διαθεσιμότητα).' },
      { label: 'Να Ξέρετε:', text: 'Η κορυφή ενδέχεται να κλείσει με δυνατούς ανέμους· ο πύργος λαμπυρίζει κάθε ώρα μετά τη δύση για 5 λεπτά.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva con semanas de antelación para el atardecer o ve temprano para menos colas de seguridad.' },
      { label: 'Opciones 2026:', text: 'Los paquetes online con ascensor hasta la cima parten de €74 (taquilla oficial aprox. €36,70 según disponibilidad).' },
      { label: 'Ten en Cuenta:', text: 'La cima puede cerrarse por viento fuerte y la torre centellea 5 minutos a cada hora al anochecer.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Frühzeitig für Sonnenuntergang buchen oder morgens kommen für kürzere Sicherheitskontrollen.' },
      { label: 'Optionen 2026:', text: 'Online-Pakete mit Aufzug zur Spitze starten ab €74 (offizieller Schalterpreis ca. €36,70 bei Verfügbarkeit).' },
      { label: 'Gut zu Wissen:', text: 'Bei starkem Wind kann die Spitze schließen; nach Einbruch der Dunkelheit glitzert der Turm stündlich.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez tôt pour le coucher de soleil ou privilégiez le matin pour un contrôle sécurité plus rapide.' },
      { label: 'Options 2026 :', text: 'Les formules en ligne ascenseur sommet débutent à 74 € (tarif guichet officiel env. 36,70 € selon disponibilité).' },
      { label: 'Bon à Savoir :', text: 'Le sommet peut fermer par vent fort ; la tour scintille 5 minutes chaque heure après la tombée de la nuit.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Prenota in anticipo per il tramonto oppure sali al mattino presto per code di sicurezza più rapide.' },
      { label: 'Opzioni 2026:', text: 'I pacchetti online con ascensore fino alla cima partono da €74 (biglietteria ufficiale circa €36,70 se disponibile).' },
      { label: 'Buono a Sapersi:', text: 'La cima può chiudere in caso di vento forte; dopo il tramonto la torre scintilla ogni ora per 5 minuti.' },
    ],
  },
  'paris-versailles-palace': {
    en: [
      { label: 'Best Time:', text: 'Visit mid-week (Wed–Fri) with the 09:00 palace slot and head straight to the Hall of Mirrors first.' },
      { label: 'Getting There:', text: 'Take RER C train directly to Versailles Château Rive Gauche (~40 mins from central Paris), a 10-min walk.' },
      { label: '2026 Pricing:', text: 'Standard palace entry starts from €21; full Passport runs €22–€37 by season/residency. Closed Mondays.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επιλέξτε Τετάρτη–Παρασκευή στις 09:00 και πηγαίνετε πρώτα στην Αίθουσα των Καθρεπτών.' },
      { label: 'Πρόσβαση:', text: 'Πάρτε το RER C έως Versailles Château Rive Gauche (~40 λεπτά από το κέντρο), 10 λεπτά περπάτημα.' },
      { label: 'Τιμές 2026:', text: 'Η απλή είσοδος ξεκινά από €21· πλήρες Passport €22–€37 ανά εποχή/κατοικία. Κλειστό κάθε Δευτέρα.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve de miércoles a viernes a las 09:00 y dirígete primero a la Galería de los Espejos.' },
      { label: 'Cómo Llegar:', text: 'Toma el tren RER C hasta Versailles Château Rive Gauche (~40 min desde el centro) y camina 10 min.' },
      { label: 'Tarifas 2026:', text: 'La entrada básica empieza en €21; Passport completo €22–€37 según temporada. Cerrado los lunes.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Mittwoch bis Freitag um 09:00 Uhr starten und direkt zuerst den Spiegelsaal besichtigen.' },
      { label: 'Anreise:', text: 'Mit der RER C bis Versailles Château Rive Gauche (~40 Min.), dann ca. 10 Min. zu Fuß.' },
      { label: 'Preise 2026:', text: 'Standard-Palasteintritt ab €21; Komplett-Passport €22–€37 je Saison. Montags geschlossen.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Venez du mercredi au vendredi à 09:00 et filez dès l’ouverture vers la Galerie des Glaces.' },
      { label: 'Accès :', text: 'Prenez le RER C jusqu’à Versailles Château Rive Gauche (~40 min depuis Paris), puis 10 min à pied.' },
      { label: 'Tarifs 2026 :', text: 'Entrée Palais dès 21 € ; Billet Passeport complet 22–37 € selon la saison. Fermé le lundi.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Vai da mercoledì a venerdì alle 09:00 e raggiungi subito la Galleria degli Specchi.' },
      { label: 'Come Arrivare:', text: 'Prendi la RER C fino a Versailles Château Rive Gauche (~40 min dal centro), poi 10 min a piedi.' },
      { label: 'Prezzi 2026:', text: 'Ingresso Palazzo da €21; pass completo €22–€37 in base alla stagione. Chiuso il lunedì.' },
    ],
  },
  'paris-musee-dorsay': {
    en: [
      { label: 'Best Time:', text: 'Thursday late-night openings stay calmer and offer €13 reduced entry after 18:00.' },
      { label: 'Smart Route:', text: 'Take the elevator straight to Level 5 for the Impressionists and famous giant clock window before exploring below.' },
      { label: 'Good to Know:', text: 'Closed on Mondays. Pair easily with the Tuileries Garden or Musée de l’Orangerie across the Seine.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Η βραδινή λειτουργία της Πέμπτης είναι πιο ήσυχη με μειωμένο εισιτήριο €13 μετά τις 18:00.' },
      { label: 'Έξυπνη Διαδρομή:', text: 'Ανεβείτε κατευθείαν στον 5ο όροφο για τους ιμπρεσιονιστές και το διάσημο γιγάντιο ρολόι.' },
      { label: 'Να Ξέρετε:', text: 'Κλειστά κάθε Δευτέρα. Συνδυάζεται ιδανικά με βόλτα στον Κήπο των Tuileries απέναντι.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'El horario nocturno de los jueves es más tranquilo con entrada reducida de €13 desde las 18:00.' },
      { label: 'Ruta Inteligente:', text: 'Sube primero a la planta 5 para ver los impresionistas y el gran reloj antes de bajar.' },
      { label: 'Ten en Cuenta:', text: 'Cierra los lunes. Combina perfectamente con un paseo por el Jardín de las Tullerías.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Donnerstagabend ist es deutlich ruhiger und ab 18:00 Uhr gilt der ermäßigte Tarif von €13.' },
      { label: 'Kluge Route:', text: 'Fahr zuerst in Etage 5 zu den Impressionisten und dem berühmten Bahnhofsuhr-Fenster.' },
      { label: 'Gut zu Wissen:', text: 'Montags geschlossen. Lässt sich super mit dem Tuilerien-Garten auf der anderen Seineseite verbinden.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'La nocturne du jeudi est plus calme avec tarif réduit à 13 € dès 18:00.' },
      { label: 'Parcours Malin :', text: 'Montez directement au 5e étage pour les impressionnistes et la grande horloge avant de redescendre.' },
      { label: 'Bon à Savoir :', text: 'Fermé le lundi. Se combine facilement avec une balade dans le jardin des Tuileries.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Il giovedì sera è più tranquillo con ingresso ridotto a €13 dopo le 18:00.' },
      { label: 'Percorso Furbo:', text: 'Sali subito al 5° piano per gli impressionisti e il celebre grande orologio prima di scendere.' },
      { label: 'Buono a Sapersi:', text: 'Chiuso il lunedì. Ottimo da abbinare ai Giardini delle Tuileries sull’altra riva della Senna.' },
    ],
  },
  'paris-arc-de-triomphe': {
    en: [
      { label: 'Best Time:', text: 'Climb 45 minutes before sunset to see Paris glow and catch the Eiffel Tower sparkle on the hour.' },
      { label: 'Entrance Tip:', text: 'Never cross the roundabout on foot—use the underground pedestrian tunnel marked Passage du Souvenir.' },
      { label: 'Good to Know:', text: 'There are 284 spiral steps to the terrace; an elevator is available only for visitors with reduced mobility.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Ανεβείτε 45 λεπτά πριν το ηλιοβασίλεμα για χρυσό φως και τα φώτα του Πύργου του Άιφελ.' },
      { label: 'Καλύτερη Είσοδος:', text: 'Μην διασχίζετε τον κυκλικό κόμβο — χρησιμοποιήστε την υπόγεια διάβαση Passage du Souvenir.' },
      { label: 'Να Ξέρετε:', text: 'Η ταράτσα έχει 284 σκαλιά· υπάρχει ανελκυστήρας μόνο για άτομα με περιορισμένη κινητικότητα.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Sube 45 minutos antes del atardecer para ver la ciudad dorada y la Torre Eiffel centellear.' },
      { label: 'Entrada Segura:', text: 'Nunca cruces la rotonda a pie: utiliza el paso subterráneo Passage du Souvenir.' },
      { label: 'Ten en Cuenta:', text: 'Son 284 escalones en espiral; el ascensor está reservado a personas con movilidad reducida.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: '45 Minuten vor Sonnenuntergang hinaufsteigen für goldene Stunde und glitzernden Eiffelturm.' },
      { label: 'Zugangs-Tipp:', text: 'Nie über den Kreisverkehr laufen — nutze den Fußgängertunnel Passage du Souvenir.' },
      { label: 'Gut zu Wissen:', text: '284 Wendeltreppenstufen führen aufs Dach; Aufzug nur für Gäste mit eingeschränkter Mobilität.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Montez 45 minutes avant le coucher du soleil pour admirer Paris et la Tour Eiffel scintiller.' },
      { label: 'Côté Entrée :', text: 'Ne traversez jamais le rond-point à pied : empruntez le souterrain Passage du Souvenir.' },
      { label: 'Bon à Savoir :', text: '284 marches en colimaçon mènent à la terrasse ; ascenseur réservé aux personnes à mobilité réduite.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Sali 45 minuti prima del tramonto per goderti la luce dorata e la Torre Eiffel illuminata.' },
      { label: 'Accesso Sicuro:', text: 'Non attraversare mai la rotatoria a piedi: usa il sottopassaggio Passage du Souvenir.' },
      { label: 'Buono a Sapersi:', text: 'Ci sono 284 scalini a chiocciola; l’ascensore è riservato alle persone con mobilità ridotta.' },
    ],
  },
  'paris-sainte-chapelle': {
    en: [
      { label: 'Best Time:', text: 'Visit on a sunny morning or late afternoon when sunlight floods the upper chapel’s 15-meter stained glass.' },
      { label: 'Combo Tip:', text: 'Standard single entry starts from €13; adding the neighboring Conciergerie combo runs ~€20–€28.' },
      { label: 'Good to Know:', text: 'Arrive 30 minutes early—airport-style Palais de Justice security can take 15–25 minutes even with timed tickets.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επισκεφτείτε ένα ηλιόλουστο πρωί ή απόγευμα ώστε ο ήλιος να αναδεικνύει τα βιτρό ύψους 15 μ.' },
      { label: 'Συνδυαστικό:', text: 'Το απλό εισιτήριο ξεκινά από €13· το συνδυαστικό με τη Conciergerie κοστίζει ~€20–€28.' },
      { label: 'Να Ξέρετε:', text: 'Φτάστε 30 λεπτά νωρίτερα — ο έλεγχος ασφαλείας στο Palais de Justice διαρκεί συχνά 15–25 λεπτά.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Ve en una mañana soleada o al final de la tarde para ver brillar las vidrieras de 15 metros.' },
      { label: 'Tarifa Combinada:', text: 'La entrada individual empieza en €13; el combo con la vecina Conciergerie ronda los €20–€28.' },
      { label: 'Ten en Cuenta:', text: 'Llega 30 minutos antes: el control de seguridad del Palacio de Justicia puede llevar 15–25 minutos.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Bei Sonnenschein am Vormittag oder späten Nachmittag leuchten die 15 m hohen Glasfenster am schönsten.' },
      { label: 'Kombi-Tipp:', text: 'Der Einzeleintritt startet ab €13; das Kombiticket mit der Conciergerie liegt bei ca. €20–€28.' },
      { label: 'Gut zu Wissen:', text: '30 Minuten vorab kommen — die Sicherheitskontrolle im Justizpalast dauert oft 15–25 Minuten.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Choisissez un matin ou une fin d’après-midi ensoleillés pour voir flamboyer les vitraux de 15 m.' },
      { label: 'Billet Jumelé :', text: 'Le billet simple commence à 13 € ; le duo avec la Conciergerie coûte env. 20–28 €.' },
      { label: 'Bon à Savoir :', text: 'Arrivez 30 minutes en avance : le contrôle sécurité du Palais de Justice prend souvent 15 à 25 minutes.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Scegli una mattina o un pomeriggio di sole per ammirare la luce attraverso le vetrate alte 15 m.' },
      { label: 'Combo Utile:', text: 'L’ingresso singolo parte da €13; il combinato con la Conciergerie costa circa €20–€28.' },
      { label: 'Buono a Sapersi:', text: 'Arriva 30 minuti prima: i controlli al Palazzo di Giustizia richiedono spesso 15–25 minuti.' },
    ],
  },
  'paris-seine-evening-cruise': {
    en: [
      { label: 'Best Time:', text: 'Board right before dusk to see Paris landmarks in golden light and catch the sparkling Eiffel Tower on the return.' },
      { label: 'Seating Tip:', text: 'Sit on the upper open-air deck (left side heading east) for glare-free photos of Notre-Dame and the Louvre.' },
      { label: 'Good to Know:', text: 'Most standard 1-hour sightseeing cruises run every 30 minutes and include multilingual audio commentary.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Επιβιβαστείτε λίγο πριν το σούρουπο για τη χρυσή ώρα και τον φωτισμένο Πύργο του Άιφελ στην επιστροφή.' },
      { label: 'Καλύτερη Θέση:', text: 'Καθίστε στο ανοιχτό επάνω κατάστρωμα για καθαρές φωτογραφίες σε Νοτρ Νταμ και Λούβρο χωρίς αντανακλάσεις.' },
      { label: 'Να Ξέρετε:', text: 'Οι περισσότερες ωριαίες κρουαζιέρες αναχωρούν ανά 30 λεπτά με πολύγλωσσο ηχητικό οδηγό.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Embarca justo antes del anochecer para ver los monumentos iluminados y la Torre Eiffel centelleando.' },
      { label: 'Mejor Asiento:', text: 'Sube a la cubierta superior al aire libre para tomar fotos sin reflejos de Notre-Dame y el Louvre.' },
      { label: 'Ten en Cuenta:', text: 'Los cruceros estándar de 1 hora suelen salir cada 30 minutos con audioguía multilingüe.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Kurz vor der Dämmerung starten, um die beleuchtete Stadt und den glitzernden Eiffelturm zu sehen.' },
      { label: 'Sitzplatz-Tipp:', text: 'Auf dem offenen Oberdeck sitzt du perfekt für spiegelfreie Fotos von Notre-Dame und Louvre.' },
      { label: 'Gut zu Wissen:', text: 'Standard-Rundfahrten (1 Std.) starten meist alle 30 Minuten inklusive mehrsprachigem Audioguide.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Embarquez juste avant le crépuscule pour profiter de l’heure dorée et de la Tour Eiffel scintillante.' },
      { label: 'Meilleure Place :', text: 'Installez-vous sur le pont supérieur découvert pour photographier Notre-Dame et le Louvre sans reflets.' },
      { label: 'Bon à Savoir :', text: 'Les croisières d’1h partent généralement toutes les 30 minutes avec audioguide multilingue.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Imbarcati poco prima del tramonto per goderti le luci della sera e la Torre Eiffel scintillante al ritorno.' },
      { label: 'Posto Migliore:', text: 'Scegli il ponte superiore scoperto per foto senza riflessi di Notre-Dame e del Louvre.' },
      { label: 'Buono a Sapersi:', text: 'Le crociere standard da 1 ora partono ogni 30 minuti con commento audio multilingue.' },
    ],
  },
  'paris-paris-catacombs': {
    en: [
      { label: 'Best Time:', text: 'Official tickets sell out days ahead (released 7 days prior)—book early morning slots for quiet tunnels.' },
      { label: 'What to Wear:', text: 'It stays a cool 14°C (57°F) year-round underground with damp stone floors; pack a light jacket and closed shoes.' },
      { label: 'Good to Know:', text: 'Closed Mondays. Expect 243 steps down/up and no restrooms or large backpacks (max 40×30 cm) inside.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Τα εισιτήρια εξαντλούνται μέρες πριν — προτιμήστε πρωινές ώρες για πιο ήσυχη ατμόσφαιρα στις στοές.' },
      { label: 'Τι να Φορέσετε:', text: 'Κάτω η θερμοκρασία είναι σταθερά 14°C με υγρό δάπεδο· πάρτε ελαφρύ μπουφάν και κλειστά παπούτσια.' },
      { label: 'Να Ξέρετε:', text: 'Κλειστά Δευτέρα. Υπάρχουν 243 σκαλιά, όχι τουαλέτες μέσα, και σακίδια έως 40×30 εκ.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Las entradas se agotan con días de antelación; elige turnos tempranos para un recorrido más tranquilo.' },
      { label: 'Qué Llevar:', text: 'Hace 14°C todo el año bajo tierra y el suelo está húmedo: lleva chaqueta ligera y calzado cerrado.' },
      { label: 'Ten en Cuenta:', text: 'Cierra los lunes. Hay 243 escalones, no hay baños dentro y las mochilas grandes no están permitidas.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Tickets sind oft Tage vorher ausverkauft — frühe Slots bieten die ruhigste Atmosphäre in den Stollen.' },
      { label: 'Kleidung:', text: 'Unter der Erde hat es ganzjährig 14°C bei feuchten Steinen: leichte Jacke und feste Schuhe mitnehmen.' },
      { label: 'Gut zu Wissen:', text: 'Montags geschlossen. 243 Stufen, keine Toiletten unten und Rucksäcke max. 40×30 cm erlaubt.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Les billets partent très vite : choisissez un créneau matinal pour une visite plus calme des galeries.' },
      { label: 'Tenue Conseillée :', text: 'Il fait 14 °C toute l’année sous terre avec un sol humide : prévoyez une veste légère et des chaussures fermées.' },
      { label: 'Bon à Savoir :', text: 'Fermé le lundi. 243 marches, pas de toilettes à l’intérieur et sacs limités à 40×30 cm.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'I biglietti vanno esauriti giorni prima: scegli la mattina presto per visitare le gallerie con calma.' },
      { label: 'Cosa Indossare:', text: 'Sottoterra ci sono 14°C tutto l’anno con pavimento umido: porta una giacca leggera e scarpe chiuse.' },
      { label: 'Buono a Sapersi:', text: 'Chiuso il lunedì. 243 gradini, nessun bagno all’interno e zaini ammessi fino a 40×30 cm.' },
    ],
  },
  'paris-disneyland-paris': {
    en: [
      { label: 'Best Time:', text: 'Mid-week non-holiday dates offer the lowest dated ticket prices (from ~€65) and shorter ride waits.' },
      { label: 'Getting There:', text: 'Take RER A eastbound to Marne-la-Vallée / Chessy (~40 mins)—the station drops you steps from the gates.' },
      { label: 'Good to Know:', text: 'Download the official Disneyland Paris app to check live queue times, mobile food orders, and nighttime show hours.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Καθημερινές εκτός αργιών έχουν τις χαμηλότερες τιμές (από ~€65) και μικρότερες ουρές στα παιχνίδια.' },
      { label: 'Πρόσβαση:', text: 'Πάρτε το RER A έως Marne-la-Vallée / Chessy (~40 λεπτά) — ο σταθμός είναι ακριβώς μπροστά στην είσοδο.' },
      { label: 'Να Ξέρετε:', text: 'Κατεβάστε το επίσημο app της Disneyland Paris για live αναμονές και ώρες του βραδινού σόου.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Entre semana y fuera de festivos encuentras las tarifas más bajas (desde ~€65) y menos filas.' },
      { label: 'Cómo Llegar:', text: 'Toma el RER A hasta Marne-la-Vallée / Chessy (~40 min); la estación está frente a las puertas.' },
      { label: 'Ten en Cuenta:', text: 'Descarga la app oficial de Disneyland Paris para ver tiempos de espera en directo y horarios del show nocturno.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Unter der Woche außerhalb der Ferien gibt es die günstigsten Preise (ab ~€65) und kürzere Wartezeiten.' },
      { label: 'Anreise:', text: 'Mit der RER A bis Marne-la-Vallée / Chessy (~40 Min.) direkt vor den Parkeingang.' },
      { label: 'Gut zu Wissen:', text: 'Die offizielle Disneyland-App zeigt Live-Wartezeiten, Mobile-Order-Restaurants und Abendshow-Zeiten.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'En semaine hors vacances, les billets datés sont moins chers (dès ~65 €) et les files plus courtes.' },
      { label: 'Accès :', text: 'Prenez le RER A jusqu’à Marne-la-Vallée / Chessy (~40 min), juste devant l’entrée des parcs.' },
      { label: 'Bon à Savoir :', text: 'Téléchargez l’application officielle pour suivre les temps d’attente et les horaires du spectacle nocturne.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Nei giorni feriali fuori dalle festività trovi i prezzi più bassi (da ~€65) e code più brevi.' },
      { label: 'Come Arrivare:', text: 'Prendi la RER A fino a Marne-la-Vallée / Chessy (~40 min): la stazione è davanti ai cancelli.' },
      { label: 'Buono a Sapersi:', text: 'Scarica l’app ufficiale di Disneyland Paris per tempi di attesa in tempo reale e orari degli spettacoli.' },
    ],
  },
  'paris-moulin-rouge-show': {
    en: [
      { label: 'Show Times:', text: 'Two nightly shows at 21:00 and 23:00—the late 23:00 seating is typically more affordable than 21:00.' },
      { label: 'Dress Code:', text: 'Smart/elegant attire is strictly expected—avoid flip-flops, shorts, gym wear, or athletic sneakers.' },
      { label: 'Good to Know:', text: 'Arrive 30 minutes early for seating (Metro Blanche, Line 2). Photography is not allowed during the performance.' },
    ],
    el: [
      { label: 'Ώρες Παραστάσεων:', text: 'Δύο σόου κάθε βράδυ στις 21:00 και 23:00 — η παράσταση των 23:00 είναι συνήθως πιο οικονομική.' },
      { label: 'Ενδυμασία:', text: 'Απαιτείται προσεγμένο/κομψό ντύσιμο — αποφύγετε σορτς, αθλητικά, φόρμες και σαγιονάρες.' },
      { label: 'Να Ξέρετε:', text: 'Φτάστε 30 λεπτά νωρίτερα (Μετρό Blanche, Γραμμή 2). Απαγορεύονται οι φωτογραφίες κατά τη διάρκεια.' },
    ],
    es: [
      { label: 'Horarios:', text: 'Dos funciones cada noche a las 21:00 y 23:00; la sesión de las 23:00 suele resultar más económica.' },
      { label: 'Vestimenta:', text: 'Se exige atuendo elegante/smart: evita chanclas, pantalones cortos, ropa deportiva o zapatillas.' },
      { label: 'Ten en Cuenta:', text: 'Llega 30 minutos antes (Metro Blanche, Línea 2). No se permiten fotos durante el espectáculo.' },
    ],
    de: [
      { label: 'Vorstellungen:', text: 'Täglich um 21:00 und 23:00 Uhr — die späte 23:00-Uhr-Show ist meist etwas günstiger.' },
      { label: 'Dresscode:', text: 'Elegante Kleidung ist Pflicht — keine Shorts, Flip-Flops, Sportkleidung oder Turnschuhe.' },
      { label: 'Gut zu Wissen:', text: '30 Minuten vorab eintreffen (Metro Blanche, Linie 2). Fotografieren während der Show ist untersagt.' },
    ],
    fr: [
      { label: 'Horaires :', text: 'Deux représentations chaque soir à 21:00 et 23:00 : la séance de 23:00 est souvent plus avantageuse.' },
      { label: 'Tenue Exigée :', text: 'Tenue de ville élégante obligatoire : évitez shorts, tongs, vêtements de sport ou baskets.' },
      { label: 'Bon à Savoir :', text: 'Arrivez 30 minutes en avance (métro Blanche, ligne 2). Photos interdites pendant le spectacle.' },
    ],
    it: [
      { label: 'Orari Show:', text: 'Due spettacoli ogni sera alle 21:00 e alle 23:00: la fascia delle 23:00 è spesso più conveniente.' },
      { label: 'Dress Code:', text: 'È richiesto abbigliamento elegante: evita pantaloncini, infradito, tute sportive o sneaker.' },
      { label: 'Buono a Sapersi:', text: 'Arriva 30 minuti prima (metro Blanche, linea 2). Non è consentito fotografare durante lo show.' },
    ],
  },
  'paris-montmartre-sacre-coeur': {
    en: [
      { label: 'Best Time:', text: 'Morning walks feel quieter around Place du Tertre before portrait artists and crowds fill the square.' },
      { label: 'Access Tip:', text: 'Use the Montmartre Funicular (standard Metro ticket) to skip climbing 222 steep stairs up to the Basilica.' },
      { label: 'Good to Know:', text: 'Main entry inside Sacré-Cœur is free; modest dress is respectful and watch bags closely around busy steps.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Οι πρωινοί περίπατοι είναι πιο ήσυχοι στην Place du Tertre πριν γεμίσει η πλατεία από επισκέπτες.' },
      { label: 'Εύκολη Ανάβαση:', text: 'Χρησιμοποιήστε το τελεφερίκ Funiculaire (με εισιτήριο μετρό) για να αποφύγετε τα 222 σκαλιά.' },
      { label: 'Να Ξέρετε:', text: 'Η κύρια είσοδος στη Sacré-Cœur είναι δωρεάν· προσέχετε τα προσωπικά σας αντικείμενα στα σκαλιά.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Por la mañana Place du Tertre está mucho más tranquila antes de que lleguen las multitudes.' },
      { label: 'Acceso Fácil:', text: 'Usa el funicular de Montmartre (billete de metro normal) para evitar subir 222 escalones.' },
      { label: 'Ten en Cuenta:', text: 'El acceso principal al Sacré-Cœur es gratuito; vigila bien tus pertenencias en las escaleras.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Morgens ist es rund um die Place du Tertre noch angenehm ruhig vor dem großen Besucherandrang.' },
      { label: 'Aufstiegs-Tipp:', text: 'Nimm die Standseilbahn Funiculaire (normales Metroticket) statt der 222 steilen Stufen hinauf.' },
      { label: 'Gut zu Wissen:', text: 'Der Hauptzutritt in die Sacré-Cœur ist kostenlos; auf den Treppen gut auf Taschen achten.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Le matin, la Place du Tertre est beaucoup plus calme avant l’affluence de la journée.' },
      { label: 'Astuce Montée :', text: 'Prenez le funiculaire de Montmartre (ticket de métro classique) pour éviter les 222 marches.' },
      { label: 'Bon à Savoir :', text: 'L’entrée principale du Sacré-Cœur est gratuite ; gardez un œil attentif sur vos sacs sur le parvis.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Al mattino Place du Tertre è molto più tranquilla prima dell’arrivo della folla.' },
      { label: 'Salita Facile:', text: 'Usa la funicolare di Montmartre (normale biglietto metro) per evitare i 222 gradini.' },
      { label: 'Buono a Sapersi:', text: 'L’ingresso principale al Sacré-Cœur è gratuito; tieni al sicuro la borsa sulle scalinate affollate.' },
    ],
  },
  'paris-giverny-monet-day-trip': {
    en: [
      { label: 'Season Notice:', text: 'Monet’s House & Gardens are open seasonally from early April to November 1 only—plan accordingly.' },
      { label: 'Best Months:', text: 'May–June bring peak wisteria and roses; July–August showcase the iconic blooming water lilies.' },
      { label: 'Good to Know:', text: 'Wear comfortable flat shoes and allow a quick stop at Monet’s grave at nearby Sainte-Radegonde Church.' },
    ],
    el: [
      { label: 'Εποχικότητα:', text: 'Το σπίτι και οι κήποι του Μονέ λειτουργούν από αρχές Απριλίου έως 1 Νοεμβρίου.' },
      { label: 'Καλύτεροι Μήνες:', text: 'Μάιος–Ιούνιος για τριανταφυλλιές· Ιούλιος–Αύγουστος για τα ανθισμένα νούφαρα στη λίμνη.' },
      { label: 'Να Ξέρετε:', text: 'Φορέστε άνετα παπούτσια για τα χαλίκια και αφήστε λίγο χρόνο για το γραφικό χωριό του Ζιβερνί.' },
    ],
    es: [
      { label: 'Temporada:', text: 'La casa y los jardines de Monet abren solo de abril a principios de noviembre.' },
      { label: 'Mejores Meses:', text: 'Mayo–junio para rosas y glicinias; julio–agosto para ver los nenúfares en plena floración.' },
      { label: 'Ten en Cuenta:', text: 'Lleva calzado cómodo para los senderos de grava y pasea unos minutos por el pueblo de Giverny.' },
    ],
    de: [
      { label: 'Saison-Hinweis:', text: 'Monets Haus & Gärten öffnen saisonal nur von Anfang April bis zum 1. November.' },
      { label: 'Beste Monate:', text: 'Mai–Juni für Rosen und Blauregen; Juli–August für die voll blühenden Seerosen.' },
      { label: 'Gut zu Wissen:', text: 'Bequeme flache Schuhe tragen und etwas Zeit für einen Spaziergang durch das Dorf Giverny einplanen.' },
    ],
    fr: [
      { label: 'Saison :', text: 'La maison et les jardins de Monet sont ouverts uniquement de début avril au 1er novembre.' },
      { label: 'Meilleurs Mois :', text: 'Mai–juin pour les roses et glycines ; juillet–août pour les célèbres nymphéas en fleurs.' },
      { label: 'Bon à Savoir :', text: 'Prévoyez des chaussures plates confortables et gardez un instant pour flâner dans le village.' },
    ],
    it: [
      { label: 'Stagione:', text: 'La casa e i giardini di Monet aprono solo da inizio aprile al 1° novembre.' },
      { label: 'Mesi Migliori:', text: 'Maggio–giugno per glicini e rose; luglio–agosto per ammirare le ninfee in piena fioritura.' },
      { label: 'Buono a Sapersi:', text: 'Indossa scarpe comode per i viali in ghiaia e dedica tempo al delizioso villaggio di Giverny.' },
    ],
  },
  'paris-loire-valley-castles': {
    en: [
      { label: 'Long Day Tip:', text: 'Tours depart early (~07:00) and return around 19:30–20:00—bring water, snacks, and a phone power bank.' },
      { label: 'Best Highlight:', text: 'Check whether your tour includes both Château de Chambord’s double-helix staircase and Chenonceau over the river.' },
      { label: 'Good to Know:', text: 'Bring a light layer even in summer—stone château halls stay cool and gardens are breezy.' },
    ],
    el: [
      { label: 'Μεγάλη Μέρα:', text: 'Η αναχώρηση γίνεται νωρίς (~07:00) με επιστροφή ~19:30–20:00 — πάρτε νερό, σνακ και power bank.' },
      { label: 'Κορυφαία Σημεία:', text: 'Ελέγξτε ότι το πρόγραμμα περιλαμβάνει το Chambord (διπλή σκάλα) και το Chenonceau πάνω στο ποτάμι.' },
      { label: 'Να Ξέρετε:', text: 'Πάρτε μια ελαφριά ζακέτα ακόμα και το καλοκαίρι — οι πέτρινες αίθουσες κρατούν δροσιά.' },
    ],
    es: [
      { label: 'Jornada Larga:', text: 'Salida temprana (~07:00) y regreso sobre las 19:30–20:00: lleva agua, snack y batería externa.' },
      { label: 'Imprescindibles:', text: 'Comprueba si incluye Chambord (escalera de doble hélice) y Chenonceau sobre el río.' },
      { label: 'Ten en Cuenta:', text: 'Lleva algo ligero de abrigo incluso en verano: las salas de piedra son frescas.' },
    ],
    de: [
      { label: 'Langer Tag:', text: 'Frühe Abfahrt (~07:00) und Rückkehr gegen 19:30–20:00 Uhr — Wasser, Snacks und Powerbank einpacken.' },
      { label: 'Höhepunkte:', text: 'Prüfe, ob Chambord (Doppelwendeltreppe) und das Wasserschloss Chenonceau beide enthalten sind.' },
      { label: 'Gut zu Wissen:', text: 'Auch im Sommer eine leichte Schicht mitnehmen — in den Steinsälen ist es oft angenehm kühl.' },
    ],
    fr: [
      { label: 'Longue Journée :', text: 'Départ matinal (~07:00) et retour vers 19:30–20:00 : prévoyez eau, encas et batterie externe.' },
      { label: 'Incontournables :', text: 'Vérifiez si la visite inclut Chambord (escalier à double révolution) et Chenonceau sur le Cher.' },
      { label: 'Bon à Savoir :', text: 'Prenez un gilet léger même en été : l’intérieur en pierre des châteaux reste frais.' },
    ],
    it: [
      { label: 'Giornata Lunga:', text: 'Partenza presto (~07:00) e rientro verso le 19:30–20:00: porta acqua, snack e power bank.' },
      { label: 'Tappe Chiave:', text: 'Verifica che includa sia Chambord (scala a doppia elica) sia Chenonceau sul fiume Cher.' },
      { label: 'Buono a Sapersi:', text: 'Porta uno strato leggero anche in estate: le sale in pietra dei castelli restano fresche.' },
    ],
  },
  'paris-champagne-day-trip': {
    en: [
      { label: 'Cellar Tip:', text: 'Historic chalk cellars stay a chilly 10°C (50°F) year-round—bring a warm sweater or jacket even in July.' },
      { label: 'Tasting Pace:', text: 'Eat a hearty breakfast before pickup; small-group tours typically include 4–8 generous Champagne pours.' },
      { label: 'Good to Know:', text: 'Allow room in your checked luggage if buying cellar-direct bottles, and confirm if lunch is included.' },
    ],
    el: [
      { label: 'Στα Κελάρια:', text: 'Τα υπόγεια κελάρια κιμωλίας έχουν μόλις 10°C όλο τον χρόνο — πάρτε ζακέτα ακόμα και τον Ιούλιο.' },
      { label: 'Γευσιγνωσία:', text: 'Φάτε καλό πρωινό πριν την αναχώρηση· οι εκδρομές περιλαμβάνουν συνήθως 4–8 δοκιμές σαμπάνιας.' },
      { label: 'Να Ξέρετε:', text: 'Ελέγξτε αν περιλαμβάνεται μεσημεριανό γεύμα και κρατήστε χώρο αν θέλετε να αγοράσετε φιάλες.' },
    ],
    es: [
      { label: 'En las Bodegas:', text: 'Las cuevas de tiza se mantienen a 10°C todo el año: lleva jersey o chaqueta incluso en verano.' },
      { label: 'Ritmo de Cata:', text: 'Desayuna bien antes de salir; los tours suelen incluir entre 4 y 8 copas de champán.' },
      { label: 'Ten en Cuenta:', text: 'Comprueba si el almuerzo está incluido y reserva espacio si piensas comprar botellas.' },
    ],
    de: [
      { label: 'Keller-Tipp:', text: 'Die Kreidekeller haben ganzjährig kühle 10°C — auch im Hochsommer unbedingt eine Jacke mitnehmen.' },
      { label: 'Verkostung:', text: 'Vor der Abfahrt gut frühstücken; Kleingruppentouren bieten meist 4–8 Champagner-Proben.' },
      { label: 'Gut zu Wissen:', text: 'Prüfe, ob ein Mittagessen enthalten ist, und plane ggf. Platz im Koffer für Flaschenkauf ein.' },
    ],
    fr: [
      { label: 'Côté Caves :', text: 'Les crayères historiques restent à 10 °C toute l’année : prenez un pull ou une veste même en juillet.' },
      { label: 'Dégustations :', text: 'Prenez un bon petit-déjeuner avant le départ : la journée compte souvent 4 à 8 dégustations.' },
      { label: 'Bon à Savoir :', text: 'Vérifiez si le déjeuner est inclus et prévoyez de la place si vous achetez des bouteilles sur place.' },
    ],
    it: [
      { label: 'In Cantina:', text: 'Le storiche cantine di gesso sono a 10°C tutto l’anno: porta un maglione o una giacca anche d’estate.' },
      { label: 'Degustazioni:', text: 'Fai una colazione abbondante prima di partire: di solito sono inclusi 4–8 assaggi di Champagne.' },
      { label: 'Buono a Sapersi:', text: 'Controlla se il pranzo è compreso e lascia spazio in valigia se pensi di acquistare bottiglie.' },
    ],
  },
  'paris-mont-saint-michel': {
    en: [
      { label: 'Long Journey:', text: 'Expect ~4–4.5 hours driving each way from Paris—pack neck pillow, snacks, water, and a charger.' },
      { label: 'Walking Tip:', text: 'Wear grippy shoes for the steep cobbled village lane and 350+ steps climbing to the Gothic abbey.' },
      { label: 'Good to Know:', text: 'Free shuttle buses link the mainland coach park to the island gates; dress warmly for breezy Normandy tides.' },
    ],
    el: [
      { label: 'Διάρκεια Ταξιδιού:', text: 'Υπολογίστε ~4–4,5 ώρες διαδρομή ανά κατεύθυνση — πάρτε νερό, σνακ, μαξιλαράκι και φορτιστή.' },
      { label: 'Περπάτημα:', text: 'Φορέστε άνετα παπούτσια για τα λιθόστρωτα και τα 350+ σκαλιά προς το γοτθικό αβαείο.' },
      { label: 'Να Ξέρετε:', text: 'Δωρεάν shuttle συνδέει το πάρκινγκ με το νησί· πάρτε αντιανεμικό για το αεράκι της Νορμανδίας.' },
    ],
    es: [
      { label: 'Trayecto Largo:', text: 'Cuenta con ~4–4,5 horas por trayecto desde París: lleva agua, snacks y cargador.' },
      { label: 'Consejo de Paseo:', text: 'Usa calzado antideslizante para la cuesta adoquinada y los más de 350 escalones hasta la abadía.' },
      { label: 'Ten en Cuenta:', text: 'El bus lanzadera gratuito une el parking con la isla; lleva abrigo ligero para el viento costero.' },
    ],
    de: [
      { label: 'Lange Fahrt:', text: 'Plane ca. 4–4,5 Stunden Fahrt pro Strecke ab Paris ein — Wasser, Snacks und Ladegerät mitnehmen.' },
      { label: 'Schuh-Tipp:', text: 'Rutschfeste Schuhe für die steilen Kopfsteinpflastergassen und über 350 Stufen zur Abtei tragen.' },
      { label: 'Gut zu Wissen:', text: 'Ein kostenloser Shuttle fährt vom Parkplatz zur Insel; winddichte Jacke für die Normandie empfohlen.' },
    ],
    fr: [
      { label: 'Long Trajet :', text: 'Comptez ~4 h à 4 h 30 par trajet depuis Paris : prévoyez eau, encas et chargeur de téléphone.' },
      { label: 'À Pied :', text: 'Portez des chaussures antidérapantes pour les ruelles pavées et les 350+ marches vers l’abbaye.' },
      { label: 'Bon à Savoir :', text: 'Des navettes gratuites relient le parking à l’île ; prévoyez un coupe-vent face aux embruns.' },
    ],
    it: [
      { label: 'Lungo Viaggio:', text: 'Calcola ~4–4,5 ore di guida per tratta da Parigi: porta acqua, snack e caricabatterie.' },
      { label: 'Scarpe Comode:', text: 'Indossa suole antiscivolo per il borgo acciottolato e gli oltre 350 gradini fino all’abbazia.' },
      { label: 'Buono a Sapersi:', text: 'Navetta gratuita dal parcheggio all’isola; porta una giacca antivento per la brezza della Normandia.' },
    ],
  },
  'paris-hop-on-hop-off': {
    en: [
      { label: 'Best Strategy:', text: 'Ride one full loop early on Day 1 to orient yourself around major sights, then hop off at your favorites.' },
      { label: 'Seating Tip:', text: 'Bring sunglasses, sunscreen, or a light raincoat—upper open-deck seats give the best views and photos.' },
      { label: 'Good to Know:', text: 'Check last departure time (usually ~18:30–19:30) and compare 24h vs 48h + Seine cruise combo value.' },
    ],
    el: [
      { label: 'Καλύτερη Στρατηγική:', text: 'Κάντε έναν πλήρη γύρο την 1η μέρα για να προσανατολιστείτε και μετά κατεβείτε στα αγαπημένα σας σημεία.' },
      { label: 'Άνεση στο Κατάστρωμα:', text: 'Πάρτε γυαλιά ηλίου ή ένα ελαφρύ αδιάβροχο — το ανοιχτό επάνω επίπεδο έχει την καλύτερη θέα.' },
      { label: 'Να Ξέρετε:', text: 'Ελέγξτε την τελευταία αναχώρηση (~18:30–19:30) και συγκρίνετε το πακέτο 24h/48h με κρουαζιέρα Σηκουάνα.' },
    ],
    es: [
      { label: 'Mejor Estrategia:', text: 'Haz un circuito completo el primer día para orientarte y luego baja en tus paradas favoritas.' },
      { label: 'En Cubierta:', text: 'Lleva gafas de sol o chubasquero ligero: la planta superior descubierta ofrece las mejores fotos.' },
      { label: 'Ten en Cuenta:', text: 'Revisa la última salida (~18:30–19:30) y valora el combo de 24h/48h con crucero por el Sena.' },
    ],
    de: [
      { label: 'Beste Strategie:', text: 'Fahr am ersten Tag eine volle Runde zur Orientierung und steige danach gezielt an deinen Favoriten aus.' },
      { label: 'Oberdeck-Tipp:', text: 'Sonnenbrille oder leichte Regenjacke einpacken — oben hast du die beste Aussicht für Fotos.' },
      { label: 'Gut zu Wissen:', text: 'Achte auf die letzte Abfahrt (~18:30–19:30 Uhr) und vergleiche 24h/48h inkl. Seine-Bootskombi.' },
    ],
    fr: [
      { label: 'Bonne Stratégie :', text: 'Effectuez une boucle complète le premier jour pour vous repérer, puis descendez à vos arrêts préférés.' },
      { label: 'Pont Supérieur :', text: 'Prévoyez lunettes de soleil ou imperméable léger : le haut découvert offre les plus belles photos.' },
      { label: 'Bon à Savoir :', text: 'Vérifiez le dernier départ (~18:30–19:30) et comparez les pass 24h/48h avec croisière Seine.' },
    ],
    it: [
      { label: 'Strategia Furba:', text: 'Fai un giro completo il primo giorno per orientarti, poi scendi alle fermate che ti interessano di più.' },
      { label: 'Sul Ponte:', text: 'Porta occhiali da sole o k-way leggero: il piano superiore scoperto regala la vista migliore.' },
      { label: 'Buono a Sapersi:', text: 'Controlla l’ultima corsa (~18:30–19:30) e valuta il pacchetto 24h/48h con crociera sulla Senna.' },
    ],
  },
};
