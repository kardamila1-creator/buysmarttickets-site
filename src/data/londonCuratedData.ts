import type { LocaleCode } from '../i18n/types';
import type { AttractionInsiderTip } from '../types';

export const LONDON_INSIDER_TIPS: Record<
  string,
  Record<LocaleCode, AttractionInsiderTip[]>
> = {
  'london-london-eye-fast': {
    en: [
      { label: 'Best Time:', text: 'Book the first morning slot at 10:00 or twilight before dusk to avoid the longest South Bank queues.' },
      { label: 'Ticket Tip:', text: 'Standard timed tickets are the best value (€38); Fast-Track only skips the boarding lane, not security.' },
      { label: 'Photo Spot:', text: 'Stand on the far side of the capsule opposite the door for unobstructed shots of Big Ben and Parliament.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε το πρώτο πρωινό slot στις 10:00 ή λίγο πριν τη δύση για μικρότερη αναμονή στο South Bank.' },
      { label: 'Τύπος Εισιτηρίου:', text: 'Το απλό εισιτήριο με ώρα (€38) αξίζει περισσότερο· το Fast-Track μειώνει την ουρά επιβίβασης, όχι τον έλεγχο.' },
      { label: 'Σημείο Φωτογραφίας:', text: 'Σταθείτε απέναντι από την πόρτα της κάψουλας για καθαρή θέα στο Μπιγκ Μπεν και το Κοινοβούλιο.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez le premier créneau à 10 h ou juste avant le coucher du soleil pour limiter l’attente.' },
      { label: 'Astuce Billet :', text: 'Le billet standard horodaté (38 €) offre le meilleur rapport qualité-prix ; le coupe-file ne saute pas la sécurité.' },
      { label: 'Angle Photo :', text: 'Placez-vous face à la porte de la capsule pour photographier Big Ben et le Parlement sans reflets.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Buche den ersten Slot um 10:00 Uhr oder kurz vor Sonnenuntergang für kürzere Schlangen an der South Bank.' },
      { label: 'Ticket-Tipp:', text: 'Das Standard-Zeitfensterticket (€38) lohnt sich am meisten – Fast-Track umgeht nicht die Sicherheitskontrolle.' },
      { label: 'Foto-Spot:', text: 'Stell dich in der Kapsel gegenüber der Tür auf für freien Blick auf Big Ben und das Parlament.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva el primer turno a las 10:00 o justo antes del atardecer para evitar colas largas en South Bank.' },
      { label: 'Consejo de Entrada:', text: 'El boleto estándar con hora (€38) es la mejor opción; Fast-Track no evita el control de seguridad.' },
      { label: 'Foto Ideal:', text: 'Colócate frente a la puerta de la cápsula para fotografiar el Big Ben y el Parlamento sin obstáculos.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Prenota il primo ingresso alle 10:00 o poco prima del tramonto per evitare le code più lunghe.' },
      { label: 'Consiglio Biglietto:', text: 'Il biglietto standard a orario (€38) conviene di più; il Fast-Track non salta i controlli di sicurezza.' },
      { label: 'Punto Foto:', text: 'Posizionati sul lato opposto alla porta della capsula per inquadrare Big Ben e Parlamento al meglio.' },
    ],
  },
  'london-tower-of-london': {
    en: [
      { label: 'First Stop:', text: 'Arrive for the 09:00 opening and walk straight to the Crown Jewels before tour groups fill the Jewel House.' },
      { label: 'Free Tour:', text: 'Join a complimentary 60-minute Yeoman Warder (Beefeater) tour departing every 30 minutes from the main gate.' },
      { label: 'Good to Know:', text: 'Allow at least 3 hours to see the White Tower, battlements, and ravens; wear flat shoes for cobblestones.' },
    ],
    el: [
      { label: 'Πρώτη Στάση:', text: 'Φτάστε στο άνοιγμα στις 09:00 και πηγαίνετε κατευθείαν στα Κοσμήματα του Στέμματος πριν γεμίσουν από γκρουπ.' },
      { label: 'Δωρεάν Ξενάγηση:', text: 'Συμμετάσχετε στη δωρεάν ξενάγηση των Yeoman Warders (Beefeaters) που ξεκινά κάθε 30 λεπτά από την είσοδο.' },
      { label: 'Να Ξέρετε:', text: 'Υπολογίστε τουλάχιστον 3 ώρες για Λευκό Πύργο, τείχη και κοράκια· φορέστε άνετα παπούτσια για τα καλντερίμια.' },
    ],
    fr: [
      { label: 'Première Étape :', text: 'Arrivez à l’ouverture à 9 h et filez directement voir les Joyaux de la Couronne avant les groupes.' },
      { label: 'Visite Gratuite :', text: 'Suivez la visite guidée gratuite d’une heure avec un Beefeater (départ toutes les 30 minutes près de l’entrée).' },
      { label: 'Bon à Savoir :', text: 'Prévoyez 3 heures pour la Tour Blanche, les remparts et les corbeaux, avec des chaussures plates pour les pavés.' },
    ],
    de: [
      { label: 'Erster Halt:', text: 'Komm zur Öffnung um 09:00 Uhr und geh sofort zu den Kronjuwelen, bevor die Reisegruppen eintreffen.' },
      { label: 'Gratis-Tour:', text: 'Schließ dich einer kostenlosen 60-minütigen Beefeater-Führung an (Start alle 30 Minuten am Haupteingang).' },
      { label: 'Gut zu Wissen:', text: 'Plane 3 Std. für White Tower, Wehrmauern und Raben ein und trage flache Schuhe für das Kopfsteinpflaster.' },
    ],
    es: [
      { label: 'Primera Parada:', text: 'Llega a las 09:00 en punto y ve directo a las Joyas de la Corona antes de que lleguen los grupos grandes.' },
      { label: 'Tour Gratis:', text: 'Únete a la visita guiada gratuita de 60 minutos con un Beefeater (sale cada 30 minutos desde la puerta).' },
      { label: 'Ten en Cuenta:', text: 'Reserva unas 3 horas para la Torre Blanca, murallas y cuervos; lleva calzado cómodo para los adoquines.' },
    ],
    it: [
      { label: 'Prima Tappa:', text: 'Arriva all’apertura delle 09:00 e vai subito ai Gioielli della Corona prima dell’arrivo dei gruppi.' },
      { label: 'Tour Gratuito:', text: 'Partecipa alla visita guidata gratuita di 60 minuti con un Beefeater (ogni 30 minuti dall’ingresso).' },
      { label: 'Buono a Sapersi:', text: 'Calcola almeno 3 ore per Torre Bianca, bastioni e corvi; scarpe comode per il ciottolato.' },
    ],
  },
  'london-westminster-abbey': {
    en: [
      { label: 'Entrance Tip:', text: 'Visitors enter through the North Door beside St Margaret’s Church; look for the pre-booked ticket lane.' },
      { label: 'Sunday Notice:', text: 'Closed to visitors on Sundays — open strictly for worship services, so book Monday–Saturday slots.' },
      { label: 'Inside Tip:', text: 'Pick up the free multimedia guide (included with entry) and check the quiet cloisters and Pyx Chamber.' },
    ],
    el: [
      { label: 'Καλύτερη Είσοδος:', text: 'Η είσοδος επισκεπτών γίνεται από τη Βόρεια Πόρτα (North Door) δίπλα στην εκκλησία St Margaret’s.' },
      { label: 'Κυριακές:', text: 'Κλειστό για επισκέψεις κάθε Κυριακή (ανοιχτό μόνο για λειτουργίες) — κλείστε Δευτέρα έως Σάββατο.' },
      { label: 'Μην Χάσετε:', text: 'Πάρτε τον δωρεάν ηχητικό οδηγό που περιλαμβάνεται στο εισιτήριο και δείτε τα ήσυχα μοναστηριακά cloisters.' },
    ],
    fr: [
      { label: 'Côté Entrée :', text: 'L’accès se fait par la Porte Nord (North Door), près de l’église St Margaret’s, file billets réservés.' },
      { label: 'Dimanche :', text: 'Fermé aux visiteurs le dimanche (ouvert uniquement aux offices) — réservez du lundi au samedi.' },
      { label: 'Astuce Visite :', text: 'Récupérez l’audioguide multimédia inclus et passez par le cloître paisible à l’arrière de la nef.' },
    ],
    de: [
      { label: 'Eingangs-Tipp:', text: 'Der Besuchereingang liegt an der North Door neben St. Margaret’s Church (Spur für vorab gebuchte Tickets).' },
      { label: 'Sonntag:', text: 'Sonntags für Besucher geschlossen (nur Gottesdienste) – buche deinen Besuch von Montag bis Samstag.' },
      { label: 'Vor Ort:', text: 'Nutze den kostenlosen Multimedia-Guide im Ticketpreis und schau auch in den ruhigen Kreuzgang.' },
    ],
    es: [
      { label: 'Entrada:', text: 'Los visitantes acceden por la Puerta Norte (North Door), junto a St Margaret’s Church, en la fila reservada.' },
      { label: 'Domingos:', text: 'Cerrado a visitantes los domingos (solo culto religioso) — reserva tu entrada de lunes a sábado.' },
      { label: 'Consejo:', text: 'Recoge la audioguía multimedia incluida con tu entrada y visita los tranquilos claustros.' },
    ],
    it: [
      { label: 'Ingresso:', text: 'I visitatori entrano dalla Porta Nord (North Door) accanto a St Margaret’s Church, corsia prenotati.' },
      { label: 'Domenica:', text: 'Chiuso ai visitatori la domenica (solo funzioni religiose) — prenota dal lunedì al sabato.' },
      { label: 'Da Non Perdere:', text: 'Ritira l’audioguida multimediale inclusa e visita anche i silenziosi chiostri medievali.' },
    ],
  },
  'london-the-shard-view': {
    en: [
      { label: 'Best Time:', text: 'Book 45 minutes before sunset to see London in daylight, golden hour, and night lights in one visit.' },
      { label: 'Weather Guarantee:', text: 'If zero visibility obscures top landmarks, official tickets often allow a free return slot — confirm terms.' },
      { label: 'Getting There:', text: 'Take the Jubilee or Northern line to London Bridge; the entrance sits beside the station exit on Joiner Street.' },
    ],
    el: [
      { label: 'Ιδανική Ώρα:', text: 'Κλείστε 45 λεπτά πριν τη δύση για να δείτε το Λονδίνο με μέρα, χρυσή ώρα και νυχτερινά φώτα μαζί.' },
      { label: 'Ορατότητα:', text: 'Σε ημέρες με πολύ χαμηλή ορατότητα, τα επίσημα εισιτήρια συχνά επιτρέπουν δωρεάν επανεπίσκεψη — ελέγξτε όρους.' },
      { label: 'Πρόσβαση:', text: 'Μετρό London Bridge (Jubilee/Northern)· η είσοδος είναι ακριβώς δίπλα στην έξοδο της Joiner Street.' },
    ],
    fr: [
      { label: 'Meilleur Horaire :', text: 'Réservez 45 minutes avant le coucher du soleil pour admirer Londres de jour, au crépuscule et illuminée.' },
      { label: 'Météo :', text: 'En cas de visibilité nulle, certains billets officiels permettent de revenir gratuitement : vérifiez les conditions.' },
      { label: 'Accès :', text: 'Métro London Bridge (lignes Jubilee ou Northern), entrée sur Joiner Street juste au pied de la gare.' },
    ],
    de: [
      { label: 'Beste Zeit:', text: 'Buche 45 Minuten vor Sonnenuntergang für Tageslicht, goldene Stunde und das beleuchtete London.' },
      { label: 'Wetter-Tipp:', text: 'Bei sehr schlechter Sicht bieten offizielle Tickets oft einen kostenlosen Zweitbesuch – Bedingungen prüfen.' },
      { label: 'Anreise:', text: 'U-Bahn London Bridge (Jubilee/Northern); der Eingang liegt direkt an der Joiner Street.' },
    ],
    es: [
      { label: 'Mejor Hora:', text: 'Reserva 45 minutos antes del atardecer para ver Londres de día, al anochecer e iluminada.' },
      { label: 'Visibilidad:', text: 'Si la niebla tapa los monumentos, algunos boletos oficiales permiten volver gratis; revisa condiciones.' },
      { label: 'Cómo Llegar:', text: 'Metro London Bridge (Jubilee/Northern); la entrada está justo junto a la salida de Joiner Street.' },
    ],
    it: [
      { label: 'Orario Migliore:', text: 'Prenota 45 minuti prima del tramonto per vedere Londra di giorno, al crepuscolo e di notte.' },
      { label: 'Meteo:', text: 'In caso di scarsa visibilità alcuni biglietti ufficiali offrono un nuovo ingresso gratuito: verifica i termini.' },
      { label: 'Come Arrivare:', text: 'Metro London Bridge (Jubilee/Northern), ingresso su Joiner Street proprio accanto alla stazione.' },
    ],
  },
  'london-tower-bridge': {
    en: [
      { label: 'Bridge Lifts:', text: 'Check the official Tower Bridge lift timetable online beforehand to watch the bascules rise beneath the glass floor.' },
      { label: 'Entrance Tip:', text: 'Start at the North-West Tower on the Tower of London side and finish inside the Victorian Engine Rooms.' },
      { label: 'Ticket Value:', text: 'At €16, it is one of London’s best-value tickets; look for the mirrors on the ceiling for creative photos.' },
    ],
    el: [
      { label: 'Άνοιγμα Γέφυρας:', text: 'Ελέγξτε εκ των προτέρων το πρόγραμμα ανύψωσης της γέφυρας για να τη δείτε να ανοίγει κάτω από το γυάλινο δάπεδο.' },
      { label: 'Είσοδος:', text: 'Ξεκινήστε από τον Βορειοδυτικό Πύργο (πλευρά Πύργου του Λονδίνου) και ολοκληρώστε στα Βικτωριανά Μηχανοστάσια.' },
      { label: 'Αξία Εισιτηρίου:', text: 'Στα €16 είναι από τις πιο συμφέρουσες επιλογές στο Λονδίνο — εκμεταλλευτείτε τους καθρέφτες οροφής για φωτογραφίες.' },
    ],
    fr: [
      { label: 'Horaires de Levage :', text: 'Consultez le calendrier officiel des levées du pont pour voir les tabliers s’ouvrir sous le plancher vitré.' },
      { label: 'Côté Entrée :', text: 'Commencez par la tour Nord-Ouest (côté Tour de Londres) et terminez par la salle des machines victorienne.' },
      { label: 'Bon Plan :', text: 'À 16 €, c’est l’un des meilleurs tarifs à Londres ; profitez des miroirs au plafond pour des photos originales.' },
    ],
    de: [
      { label: 'Brückenöffnung:', text: 'Prüfe vorab den offiziellen Hebeplan von Tower Bridge, um ein Öffnen live durch den Glasboden zu erleben.' },
      { label: 'Eingangs-Tipp:', text: 'Starte im Nordwestturm (Seite Tower of London) und besuche zum Schluss die viktorianischen Maschinenräume.' },
      { label: 'Preis-Leistung:', text: 'Mit €16 eines der günstigsten Highlights in London – die Deckenspiegel sorgen für tolle Fotos.' },
    ],
    es: [
      { label: 'Aperturas:', text: 'Consulta antes el horario oficial de elevación del puente para verlo abrirse bajo el suelo de cristal.' },
      { label: 'Entrada:', text: 'Empieza en la Torre Noroeste (lado Torre de Londres) y termina en las salas de máquinas victorianas.' },
      { label: 'Gran Valor:', text: 'Por €16 es una de las entradas más asequibles en Londres; aprovecha los espejos del techo para fotos.' },
    ],
    it: [
      { label: 'Aperture del Ponte:', text: 'Controlla prima gli orari ufficiali di sollevamento per vedere il ponte aprirsi sotto il pavimento in vetro.' },
      { label: 'Ingresso:', text: 'Inizia dalla Torre Nord-Ovest (lato Torre di Londra) e termina nelle sale macchine vittoriane.' },
      { label: 'Ottimo Prezzo:', text: 'A €16 è una delle attrazioni più convenienti a Londra; sfrutta gli specchi sul soffitto per foto creative.' },
    ],
  },
  'london-st-pauls-cathedral': {
    en: [
      { label: 'Dome Climb:', text: 'It is 257 steps to the Whispering Gallery and 528 total to the Golden Gallery — wear trainers and carry water.' },
      { label: 'Sunday Notice:', text: 'Closed to visitors on Sundays — open for services only, so plan your sightseeing visit Monday–Saturday.' },
      { label: 'Free Bonus:', text: 'Check the daily schedule for free guided floor tours and attend Evensong at 17:00 for live choir acoustics.' },
    ],
    el: [
      { label: 'Ανάβαση Τρούλου:', text: 'Είναι 257 σκαλιά έως το Whispering Gallery και 528 συνολικά έως την κορυφή — φορέστε αθλητικά και πάρτε νερό.' },
      { label: 'Κυριακές:', text: 'Κλειστό για επισκέψεις κάθε Κυριακή (μόνο για λειτουργίες) — προγραμματίστε την επίσκεψη Δευτέρα–Σάββατο.' },
      { label: 'Extra Εμπειρία:', text: 'Ζητήστε τις δωρεάν ξεναγήσεις στο εσωτερικό ή παρακολουθήστε το Evensong στις 17:00 με τη χορωδία.' },
    ],
    fr: [
      { label: 'Montée au Dôme :', text: '257 marches jusqu’à la galerie des Murmures et 528 au total jusqu’au sommet : prévoyez des baskets et de l’eau.' },
      { label: 'Dimanche :', text: 'Fermé aux visiteurs le dimanche (offices uniquement) — planifiez votre visite du lundi au samedi.' },
      { label: 'Bonus Gratuit :', text: 'Renseignez-vous sur les visites guidées de la nef ou assistez à l’Evensong à 17 h pour écouter le chœur.' },
    ],
    de: [
      { label: 'Kuppel-Aufstieg:', text: '257 Stufen bis zur Flüstergalerie und 528 insgesamt bis ganz oben – bequeme Schuhe und Wasser mitnehmen.' },
      { label: 'Sonntag:', text: 'Sonntags für Besucher geschlossen (nur Gottesdienste) – plane den Besuch von Montag bis Samstag.' },
      { label: 'Gratis-Tipp:', text: 'Prüfe die kostenlosen Kurzführungen im Kirchenschiff oder den Chorgesang (Evensong) um 17:00 Uhr.' },
    ],
    es: [
      { label: 'Subida a la Cúpula:', text: 'Son 257 escalones a la Galería de los Susurros y 528 en total hasta arriba: lleva zapatillas y agua.' },
      { label: 'Domingos:', text: 'Cerrado a visitantes los domingos (solo misas) — organiza la visita de lunes a sábado.' },
      { label: 'Plan Extra:', text: 'Consulta las visitas gratuitas por la nave o escucha el coro en el Evensong de las 17:00.' },
    ],
    it: [
      { label: 'Salita alla Cupola:', text: '257 scalini fino alla Whispering Gallery e 528 in totale fino in cima: porta scarpe comode e acqua.' },
      { label: 'Domenica:', text: 'Chiuso ai visitatori la domenica (solo funzioni) — programma la visita dal lunedì al sabato.' },
      { label: 'Consiglio Extra:', text: 'Chiedi i tour gratuiti della navata o ascolta il coro all’Evensong delle 17:00.' },
    ],
  },
  'london-thames-river-cruise': {
    en: [
      { label: 'Seating Tip:', text: 'Board 15 minutes early at Westminster Pier to claim an upper open-deck seat on the right side facing east.' },
      { label: 'Weather Layer:', text: 'The Thames breeze feels much cooler on the water than on land — bring a windbreaker even on sunny days.' },
      { label: 'Greenwich Stop:', text: 'Disembark at Greenwich Pier to visit the Royal Observatory, Cutty Sark, and Greenwich Market on foot.' },
    ],
    el: [
      { label: 'Καλύτερη Θέση:', text: 'Επιβιβαστείτε 15 λεπτά νωρίτερα στο Westminster Pier για θέση στο ανοιχτό κατάστρωμα δεξιά.' },
      { label: 'Ρούχα:', text: 'Στον Τάμεση φυσάει πιο δροσερά από ό,τι στην πόλη — πάρτε ένα αντιανεμικό ακόμα και με ήλιο.' },
      { label: 'Στάση Γκρίνουιτς:', text: 'Κατεβείτε στο Greenwich Pier για να δείτε με τα πόδια το Αστεροσκοπείο, το Cutty Sark και την αγορά.' },
    ],
    fr: [
      { label: 'Meilleure Place :', text: 'Embarquez 15 minutes avant à Westminster Pier pour choisir une place sur le pont supérieur à droite.' },
      { label: 'Coupe-Vent :', text: 'La brise sur la Tamise est plus fraîche que sur la rive : prévoyez une veste même par beau temps.' },
      { label: 'Escale Greenwich :', text: 'Descendez à Greenwich Pier pour découvrir l’Observatoire royal, le Cutty Sark et le marché à pied.' },
    ],
    de: [
      { label: 'Sitzplatz-Tipp:', text: 'Sei 15 Minuten früher am Westminster Pier für gute Plätze oben rechts auf dem offenen Deck.' },
      { label: 'Jacke Einpacken:', text: 'Auf der Themse weht oft eine kühle Brise – nimm auch an sonnigen Tagen eine leichte Windjacke mit.' },
      { label: 'Greenwich-Stopp:', text: 'Steig am Greenwich Pier aus für das Royal Observatory, die Cutty Sark und den Markt.' },
    ],
    es: [
      { label: 'Mejor Asiento:', text: 'Embarca 15 minutos antes en Westminster Pier para sentarte arriba en la cubierta abierta, lado derecho.' },
      { label: 'Abrigo Ligero:', text: 'En el Támesis corre más brisa fresca que en tierra; lleva cortavientos incluso en días soleados.' },
      { label: 'Parada Greenwich:', text: 'Baja en Greenwich Pier para recorrer a pie el Observatorio Real, el Cutty Sark y el mercado.' },
    ],
    it: [
      { label: 'Posto Migliore:', text: 'Imbarcati 15 minuti prima al Westminster Pier per prendere posto sul ponte superiore a destra.' },
      { label: 'Giacca Leggera:', text: 'Sul Tamigi tira più vento che a terra: porta un antivento anche nelle giornate di sole.' },
      { label: 'Tappa Greenwich:', text: 'Scendi a Greenwich Pier per visitare a piedi il Royal Observatory, il Cutty Sark e il mercato.' },
    ],
  },
  'london-kensington-palace': {
    en: [
      { label: 'Best Route:', text: 'Pair your visit with a calm walk across Kensington Gardens past the Round Pond and Princess Diana Memorial.' },
      { label: 'Quiet Hours:', text: 'Arrive shortly after 10:00 opening or after 15:00 on weekdays for quieter rooms in the King’s State Apartments.' },
      { label: 'Nearest Tube:', text: 'High Street Kensington (District/Circle) and Queensway (Central) are both a 10-minute walk across the park.' },
    ],
    el: [
      { label: 'Ιδανική Βόλτα:', text: 'Συνδυάστε το παλάτι με έναν περίπατο στους Kensington Gardens, τη λίμνη Round Pond και το μνημείο της Νταϊάνα.' },
      { label: 'Ήσυχες Ώρες:', text: 'Πηγαίνετε στις 10:00 στο άνοιγμα ή μετά τις 15:00 τις καθημερινές για πιο ήσυχες αίθουσες.' },
      { label: 'Πλησιέστερο Μετρό:', text: 'High Street Kensington (District/Circle) ή Queensway (Central), 10 λεπτά περπάτημα.' },
    ],
    fr: [
      { label: 'Balade Idéale :', text: 'Associez la visite à une promenade dans Kensington Gardens, près du Round Pond et du mémorial de Diana.' },
      { label: 'Créneau Calme :', text: 'Venez dès 10 h ou après 15 h en semaine pour parcourir plus tranquillement les appartements du Roi.' },
      { label: 'Métro Proche :', text: 'High Street Kensington ou Queensway sont à 10 minutes à pied à travers le parc.' },
    ],
    de: [
      { label: 'Schöne Route:', text: 'Verbinde den Besuch mit einem Spaziergang durch Kensington Gardens vorbei am Round Pond und Diana-Brunnen.' },
      { label: 'Ruhige Zeiten:', text: 'Komm gleich um 10:00 Uhr oder werktags nach 15:00 Uhr für weniger Andrang in den Prunkräumen.' },
      { label: 'U-Bahn:', text: 'High Street Kensington (District/Circle) und Queensway (Central) liegen beide 10 Minuten entfernt.' },
    ],
    es: [
      { label: 'Ruta Ideal:', text: 'Combina el palacio con un paseo por Kensington Gardens, el Round Pond y el memorial de Diana.' },
      { label: 'Horas Tranquilas:', text: 'Ve a las 10:00 en la apertura o después de las 15:00 entre semana para recorrer las salas con calma.' },
      { label: 'Metro Cercano:', text: 'High Street Kensington o Queensway están a unos 10 minutos a pie por el parque.' },
    ],
    it: [
      { label: 'Percorso Ideale:', text: 'Abbina la visita a una passeggiata nei Kensington Gardens tra Round Pond e il memoriale di Diana.' },
      { label: 'Ore Tranquille:', text: 'Arriva all’apertura delle 10:00 o dopo le 15:00 nei feriali per visitare gli appartamenti senza folla.' },
      { label: 'Metro Vicina:', text: 'High Street Kensington o Queensway distano entrambe circa 10 minuti a piedi.' },
    ],
  },
  'london-harry-potter-warner': {
    en: [
      { label: 'Book Early:', text: 'Studio tickets sell out weeks or months ahead — locking in a coach-plus-entry package secures guaranteed timing.' },
      { label: 'Time Inside:', text: 'Most visitors spend 3.5 to 4 hours inside the sets before the return coach ride to Victoria or Baker Street.' },
      { label: 'Departure Check:', text: 'Double-check your voucher pickup point (Victoria Coach Station or King’s Cross) and arrive 20 minutes early.' },
    ],
    el: [
      { label: 'Έγκαιρη Κράτηση:', text: 'Τα εισιτήρια εξαντλούνται εβδομάδες πριν — το πακέτο με πούλμαν εξασφαλίζει επιβεβαιωμένη ώρα εισόδου.' },
      { label: 'Χρόνος Εντός:', text: 'Υπολογίστε 3,5–4 ώρες μέσα στα σκηνικά πριν το ταξίδι επιστροφής στη Victoria ή το Baker Street.' },
      { label: 'Σημείο Αναχώρησης:', text: 'Ελέγξτε στο voucher το ακριβές σημείο επιβίβασης (Victoria ή King’s Cross) και φτάστε 20 λεπτά νωρίτερα.' },
    ],
    fr: [
      { label: 'Réservez Tôt :', text: 'Les studios affichent complet des semaines à l’avance : la formule avec autocar garantit votre créneau.' },
      { label: 'Durée sur Place :', text: 'Comptez 3 h 30 à 4 heures dans les décors avant le trajet retour vers Victoria ou Baker Street.' },
      { label: 'Point de Départ :', text: 'Vérifiez l’adresse exacte sur votre bon (Victoria ou King’s Cross) et arrivez 20 minutes en avance.' },
    ],
    de: [
      { label: 'Früh Buchen:', text: 'Die Studio-Touren sind oft Wochen vorher ausgebucht – das Kombi-Paket mit Bus sichert feste Zeiten.' },
      { label: 'Zeit Vor Ort:', text: 'Plane 3,5 bis 4 Std. für die Filmsets ein, bevor es mit dem Bus zurück nach Victoria geht.' },
      { label: 'Abfahrt Check:', text: 'Prüfe den genauen Treffpunkt auf dem Voucher (Victoria oder King’s Cross) und sei 20 Min. vorher da.' },
    ],
    es: [
      { label: 'Reserva Antes:', text: 'Las entradas se agotan semanas antes; el paquete con autocar garantiza horario confirmado de entrada.' },
      { label: 'Tiempo Dentro:', text: 'Calcula entre 3,5 y 4 horas dentro de los estudios antes del regreso en autobús a Victoria.' },
      { label: 'Punto de Salida:', text: 'Confirma en tu bono la parada exacta (Victoria o King’s Cross) y llega 20 minutos antes.' },
    ],
    it: [
      { label: 'Prenota Prima:', text: 'I biglietti vanno esauriti con settimane di anticipo: il pacchetto con bus garantisce l’orario confermato.' },
      { label: 'Tempo Dentro:', text: 'Calcola 3,5–4 ore all’interno dei set prima del rientro in pullman a Victoria o Baker Street.' },
      { label: 'Controlla Partenza:', text: 'Verifica il punto di ritrovo esatto sul voucher (Victoria o King’s Cross) e arriva 20 minuti prima.' },
    ],
  },
  'london-london-explorer-pass': {
    en: [
      { label: 'Start Early:', text: 'The 2-day pass runs on consecutive calendar days, so activate it before 09:30 on your first morning.' },
      { label: 'Pre-Reservations:', text: 'Reserve timed slots in the Go City app for high-demand sights like The Shard or Tower of London first.' },
      { label: 'Best Pairing:', text: 'Combine high-value inclusions (Tower of London, Westminster Abbey, Shard, Thames Cruise) to maximize savings.' },
    ],
    el: [
      { label: 'Ξεκινήστε Νωρίς:', text: 'Το πάσο 2 ημερών μετρά διαδοχικές ημερολογιακές ημέρες — ενεργοποιήστε το πριν τις 09:30 την πρώτη μέρα.' },
      { label: 'Κρατήσεις Θέσεων:', text: 'Κλείστε από την εφαρμογή Go City ώρα για τα πιο δημοφιλή αξιοθέατα όπως το Shard ή τον Πύργο.' },
      { label: 'Καλύτερη Αξία:', text: 'Συνδυάστε ακριβές εισόδους (Πύργος, Γουέστμινστερ, Shard, κρουαζιέρα Τάμεση) για μέγιστο όφελος.' },
    ],
    fr: [
      { label: 'Commencez Tôt :', text: 'Le pass 2 jours fonctionne en jours calendaires consécutifs : activez-le avant 9 h 30 dès le premier matin.' },
      { label: 'Réservations :', text: 'Bloquez à l’avance dans l’appli Go City les créneaux très demandés comme The Shard ou la Tour de Londres.' },
      { label: 'Rentabilité :', text: 'Enchaînez les sites les plus chers (Tour, Abbaye, Shard, croisière) pour optimiser votre économie.' },
    ],
    de: [
      { label: 'Früh Starten:', text: 'Der 2-Tage-Pass zählt nach Kalendertagen – aktiviere ihn am ersten Tag schon vor 09:30 Uhr.' },
      { label: 'Reservierungen:', text: 'Reserviere beliebte Zeitfenster wie The Shard oder Tower of London vorab in der Go City App.' },
      { label: 'Beste Kombi:', text: 'Nutze zuerst die teuren Highlights (Tower, Westminster Abbey, Shard, Themse-Boot) für maximale Ersparnis.' },
    ],
    es: [
      { label: 'Empieza Temprano:', text: 'El pase de 2 días cuenta por días naturales consecutivos; actívalo antes de las 09:30 el primer día.' },
      { label: 'Reservas Previas:', text: 'Asegura en la app Go City las plazas con hora de The Shard o la Torre de Londres antes de ir.' },
      { label: 'Máximo Ahorro:', text: 'Prioriza las entradas más caras (Torre, Abadía, Shard y crucero) para aprovechar mejor el pase.' },
    ],
    it: [
      { label: 'Inizia Presto:', text: 'Il pass da 2 giorni vale per giorni solari consecutivi: attivalo prima delle 09:30 il primo giorno.' },
      { label: 'Prenotazioni:', text: 'Prenota in anticipo sull’app Go City gli ingressi più richiesti come The Shard o Torre di Londra.' },
      { label: 'Massimo Risparmio:', text: 'Abbina prima le attrazioni più costose (Torre, Abbazia, Shard e crociera) per ottimizzare il pass.' },
    ],
  },
  'london-british-museum-highlights': {
    en: [
      { label: 'Free Admission:', text: 'General museum entry is completely free; this paid option covers a live historian-led highlights tour.' },
      { label: 'Entrance Tip:', text: 'Use the Montague Place rear entrance (north side) for faster security screening than Great Russell Street.' },
      { label: 'Must-See Route:', text: 'Prioritize the Rosetta Stone (Room 4), Parthenon Galleries (Room 18), and Egyptian mummies (Rooms 62–63).' },
    ],
    el: [
      { label: 'Δωρεάν Είσοδος:', text: 'Η γενική είσοδος στο μουσείο είναι δωρεάν· το επί πληρωμή εισιτήριο καλύπτει τη ζωντανή ξενάγηση με ιστορικό.' },
      { label: 'Πιο Γρήγορη Είσοδος:', text: 'Χρησιμοποιήστε την πίσω είσοδο στην Montague Place (βόρεια) για συντομότερο έλεγχο από τη Great Russell Street.' },
      { label: 'Κορυφαία Εκθέματα:', text: 'Δείτε τη Στήλη της Ροζέτας (Αίθουσα 4), τα Γλυπτά του Παρθενώνα (18) και τις αιγυπτιακές μούμιες (62–63).' },
    ],
    fr: [
      { label: 'Entrée Gratuite :', text: 'L’accès général au musée est gratuit ; ce tarif correspond à la visite guidée des œuvres majeures.' },
      { label: 'Entrée Rapide :', text: 'Préférez l’entrée arrière sur Montague Place (côté nord) pour un contrôle plus rapide qu’au sud.' },
      { label: 'Incontournables :', text: 'Ciblez la Pierre de Rosette (salle 4), les frises du Parthénon (salle 18) et les momies (salles 62–63).' },
    ],
    de: [
      { label: 'Freier Eintritt:', text: 'Der allgemeine Museumszugang ist kostenlos – bezahlte Tickets beinhalten die geführte Highlights-Tour.' },
      { label: 'Eingangs-Tipp:', text: 'Nimm den Hintereingang an der Montague Place (Nordseite) für kürzere Kontrollen als an der Great Russell St.' },
      { label: 'Pflichtprogramm:', text: 'Stein von Rosetta (Saal 4), Parthenon-Galerie (Saal 18) und ägyptische Mumien (Säle 62–63) zuerst.' },
    ],
    es: [
      { label: 'Entrada Gratuita:', text: 'El acceso general es gratuito; el boleto de pago cubre la visita guiada con historiador por lo destacado.' },
      { label: 'Acceso Rápido:', text: 'Usa la entrada trasera de Montague Place (norte) para pasar seguridad más rápido que en Great Russell St.' },
      { label: 'Imprescindibles:', text: 'No te pierdas la Piedra de Rosetta (sala 4), el Partenón (sala 18) y las momias (salas 62–63).' },
    ],
    it: [
      { label: 'Ingresso Gratuito:', text: 'L’accesso generale al museo è gratuito; il biglietto a pagamento include il tour guidato con storico.' },
      { label: 'Ingresso Veloce:', text: 'Scegli l’ingresso sul retro in Montague Place (lato nord) per controlli più rapidi rispetto al viale principale.' },
      { label: 'Tappe Imperdibili:', text: 'Stele di Rosetta (sala 4), Marmi del Partenone (sala 18) e mummie egizie (sale 62–63).' },
    ],
  },
  'london-buckingham-palace-state': {
    en: [
      { label: 'Seasonal Dates:', text: 'State Rooms open to the public primarily in summer (mid-July to late September) — book early once released.' },
      { label: 'Security Tip:', text: 'Use Gate C on Buckingham Gate (not the front fence) and allow 20 minutes for airport-style security checks.' },
      { label: 'No Photos Inside:', text: 'Photography is prohibited inside the State Rooms, though you may snap photos when exiting into the Palace Garden.' },
    ],
    el: [
      { label: 'Εποχικό Άνοιγμα:', text: 'Οι Κρατικές Αίθουσες ανοίγουν κυρίως το καλοκαίρι (Ιούλιο–Σεπτέμβριο) — κλείστε μόλις ανοίξουν οι ημερομηνίες.' },
      { label: 'Είσοδος & Έλεγχος:', text: 'Η είσοδος γίνεται από τη Gate C (Buckingham Gate)· υπολογίστε 20 λεπτά για τον έλεγχο ασφαλείας.' },
      { label: 'Φωτογραφίες:', text: 'Απαγορεύονται οι φωτογραφίες μέσα στις αίθουσες, αλλά επιτρέπονται μόλις βγείτε στους κήπους του παλατιού.' },
    ],
    fr: [
      { label: 'Ouverture Saisonnière :', text: 'Les appartements d’État ouvrent surtout en été (mi-juillet à fin septembre) : réservez très tôt.' },
      { label: 'Contrôle :', text: 'Accédez par la Gate C (Buckingham Gate) et prévoyez 20 minutes pour le contrôle de sécurité.' },
      { label: 'Photos Interdites :', text: 'Les photos sont interdites à l’intérieur, mais autorisées à la sortie dans les jardins du palais.' },
    ],
    de: [
      { label: 'Saison-Hinweis:', text: 'Die Prunkräume öffnen überwiegend im Sommer (Juli bis Ende September) – frühzeitig reservieren.' },
      { label: 'Eingang:', text: 'Nutze Gate C an der Buckingham Gate und plane 20 Min. für die Sicherheitskontrolle ein.' },
      { label: 'Fotografieren:', text: 'In den Räumen selbst sind Fotos untersagt, im anschließenden Palastgarten darfst du fotografieren.' },
    ],
    es: [
      { label: 'Fechas de Apertura:', text: 'Los Salones de Estado abren sobre todo en verano (julio a septiembre); conviene reservar en cuanto salgan.' },
      { label: 'Seguridad:', text: 'Accede por la puerta Gate C (Buckingham Gate) y calcula 20 minutos para el control de seguridad.' },
      { label: 'Fotos:', text: 'No se permite fotografiar dentro de las salas, pero sí al salir hacia los jardines del palacio.' },
    ],
    it: [
      { label: 'Apertura Stagionale:', text: 'Le Sale di Stato aprono soprattutto in estate (metà luglio–fine settembre): prenota appena disponibili.' },
      { label: 'Ingresso:', text: 'Entra dal Gate C su Buckingham Gate e calcola 20 minuti per i controlli di sicurezza.' },
      { label: 'Fotografie:', text: 'Nelle sale interne le foto sono vietate, ma sono consentite uscendo nei giardini reali.' },
    ],
  },
  'london-churchill-war-rooms': {
    en: [
      { label: 'Booking Note:', text: 'One of London’s most popular smaller museums — pre-booked timed tickets via Viator or Tiqets avoid long queues.' },
      { label: 'Audio Guide:', text: 'The included audio guide provides vital context for the underground Map Room and Cabinet rooms; allow 2 hours.' },
      { label: 'Entrance Location:', text: 'Find the bunker entrance on Clive Steps off King Charles Street, facing St James’s Park near Whitehall.' },
    ],
    el: [
      { label: 'Κράτηση:', text: 'Από τα πιο δημοφιλή μικρά μουσεία στο Λονδίνο — τα εισιτήρια με ώρα μέσω Viator ή Tiqets γλιτώνουν μεγάλη ουρά.' },
      { label: 'Ηχητικός Οδηγός:', text: 'Χρησιμοποιήστε τον δωρεάν ηχητικό οδηγό για την αίθουσα χαρτών και το καταφύγιο· υπολογίστε 2 ώρες.' },
      { label: 'Τοποθεσία:', text: 'Η είσοδος βρίσκεται στα σκαλιά Clive Steps (King Charles Street), απέναντι από το St James’s Park.' },
    ],
    fr: [
      { label: 'Réservation :', text: 'Ce musée souterrain est très vite complet : réservez un créneau via Viator ou Tiqets pour éviter la file.' },
      { label: 'Audioguide :', text: 'L’audioguide inclus donne un contexte passionnant sur la salle des cartes ; prévoyez environ 2 heures.' },
      { label: 'Accès :', text: 'L’entrée se trouve aux marches Clive Steps (King Charles Street), face à St James’s Park.' },
    ],
    de: [
      { label: 'Buchungs-Tipp:', text: 'Eines der beliebtesten kleineren Museen in London – Zeitfenster über Viator oder Tiqets sparen lange Wartezeiten.' },
      { label: 'Audioguide:', text: 'Der enthaltene Audioguide erweckt Kartenraum und Bunker zum Leben; plane gut 2 Std. ein.' },
      { label: 'Eingang:', text: 'Du findest den Eingang an den Clive Steps (King Charles Street), gegenüber dem St. James’s Park.' },
    ],
    es: [
      { label: 'Reserva:', text: 'Es uno de los museos pequeños más solicitados en Londres; reservar con Viator o Tiqets evita largas colas.' },
      { label: 'Audioguía:', text: 'La audioguía incluida es clave para entender el búnker y la sala de mapas; dedica unas 2 horas.' },
      { label: 'Acceso:', text: 'La entrada está en Clive Steps (King Charles Street), frente a St James’s Park junto a Whitehall.' },
    ],
    it: [
      { label: 'Prenotazione:', text: 'Uno dei musei più richiesti a Londra: i biglietti a orario tramite Viator o Tiqets evitano lunghe code.' },
      { label: 'Audioguida:', text: 'L’audioguida inclusa è preziosa per scoprire la sala delle mappe e il bunker: calcola 2 ore.' },
      { label: 'Ingresso:', text: 'L’entrata si trova a Clive Steps (King Charles Street), di fronte a St James’s Park.' },
    ],
  },
  'london-madame-tussauds-london': {
    en: [
      { label: 'Beat the Rush:', text: 'Early morning (09:30–10:30) or mid-week afternoon slots have far shorter waits at the Baker Street entrance.' },
      { label: 'Combo Savings:', text: 'If also visiting London Eye or Shrek’s Adventure, check Merlin combo options on partner checkout.' },
      { label: 'Tube Exit:', text: 'Take the Baker Street exit onto Marylebone Road — the museum is a 2-minute walk east.' },
    ],
    el: [
      { label: 'Λιγότερος Κόσμος:', text: 'Τα πρωινά slot (09:30–10:30) ή τα απογεύματα καθημερινών έχουν πολύ λιγότερη αναμονή στην Baker Street.' },
      { label: 'Συνδυαστικά:', text: 'Αν θέλετε και London Eye, δείτε τα συνδυαστικά πακέτα Merlin στη σελίδα του συνεργάτη.' },
      { label: 'Μετρό:', text: 'Βγείτε στη στάση Baker Street προς Marylebone Road — το μουσείο απέχει μόλις 2 λεπτά.' },
    ],
    fr: [
      { label: 'Éviter la Foule :', text: 'Les créneaux de 9 h 30–10 h 30 ou les après-midis en semaine offrent une attente bien plus courte.' },
      { label: 'Billet Combiné :', text: 'Si vous prévoyez aussi le London Eye, comparez les pass combinés Merlin chez le partenaire.' },
      { label: 'Accès Métro :', text: 'Sortez à Baker Street côté Marylebone Road : le musée est à 2 minutes à pied.' },
    ],
    de: [
      { label: 'Wartezeit Sparen:', text: 'Früh morgens (09:30–10:30) oder werktags nachmittags geht es an der Baker Street deutlich schneller.' },
      { label: 'Kombi-Tipp:', text: 'Wenn du auch das London Eye planst, achte auf Merlin-Kombitickets beim Partner-Checkout.' },
      { label: 'U-Bahn:', text: 'Nimm den Ausgang Baker Street Richtung Marylebone Road – 2 Minuten zu Fuß zum Eingang.' },
    ],
    es: [
      { label: 'Evita Filas:', text: 'A primera hora (09:30–10:30) o entre semana por la tarde hay mucha menos espera en Baker Street.' },
      { label: 'Entradas Combo:', text: 'Si también vas al London Eye, revisa los paquetes combinados Merlin al reservar.' },
      { label: 'Metro:', text: 'Sal por Baker Street hacia Marylebone Road: el museo está a solo 2 minutos caminando.' },
    ],
    it: [
      { label: 'Meno Coda:', text: 'Gli ingressi tra le 09:30 e le 10:30 o nei pomeriggi feriali hanno attese decisamente più brevi.' },
      { label: 'Biglietti Combo:', text: 'Se visiti anche il London Eye, controlla le formule combinate Merlin sul sito del partner.' },
      { label: 'Metro:', text: 'Esci a Baker Street su Marylebone Road: il museo dista solo 2 minuti a piedi.' },
    ],
  },
  'london-windsor-stonehenge-bath': {
    en: [
      { label: 'Entry Check:', text: 'Verify whether your selected tier includes interior admission to Windsor Castle, Stonehenge, and the Roman Baths.' },
      { label: 'Windsor Notice:', text: 'Windsor Castle closes to visitors on Tuesdays and Wednesdays — choose other days if you want to tour inside.' },
      { label: 'Comfort Tip:', text: 'It is a full 11-hour coach day with exposed wind at Stonehenge; pack snacks, water, and a warm jacket.' },
    ],
    el: [
      { label: 'Έλεγχος Εισόδων:', text: 'Δείτε αν η επιλογή που κλείνετε περιλαμβάνει τις εισόδους για Windsor Castle, Stonehenge και Ρωμαϊκά Λουτρά.' },
      { label: 'Ημέρες Windsor:', text: 'Το Κάστρο Windsor είναι κλειστό Τρίτη & Τετάρτη — επιλέξτε άλλη μέρα αν θέλετε να μπείτε μέσα.' },
      { label: 'Άνεση Ταξιδιού:', text: 'Ολοήμερη εκδρομή 11 ωρών με αέρα στο Stonehenge — πάρτε νερό, σνακ και ένα ζεστό μπουφάν.' },
    ],
    fr: [
      { label: 'Vérifiez l’Offre :', text: 'Confirmez si votre formule inclut les entrées intérieures à Windsor, Stonehenge et aux Thermes romains de Bath.' },
      { label: 'Fermeture Windsor :', text: 'Le château de Windsor ferme le mardi et le mercredi : évitez ces jours pour la visite intérieure.' },
      { label: 'Confort :', text: 'Journée complète de 11 heures et site exposé au vent à Stonehenge : emportez eau, encas et veste chaude.' },
    ],
    de: [
      { label: 'Eintritte Prüfen:', text: 'Achte darauf, ob die Innen-Eintritte für Windsor Castle, Stonehenge und die Roman Baths inklusive sind.' },
      { label: 'Windsor-Hinweis:', text: 'Windsor Castle ist dienstags und mittwochs geschlossen – wähle andere Tage für die Innenbesichtigung.' },
      { label: 'Tagesausflug:', text: '11 Std. unterwegs, in Stonehenge oft windig: Snacks, Wasser und eine warme Jacke einpacken.' },
    ],
    es: [
      { label: 'Revisa Entradas:', text: 'Comprueba si tu opción incluye el acceso interior a Windsor, Stonehenge y las Termas Romanas de Bath.' },
      { label: 'Cierre Windsor:', text: 'El castillo de Windsor cierra martes y miércoles: elige otro día si quieres visitarlo por dentro.' },
      { label: 'Comodidad:', text: 'Es una jornada de 11 horas y en Stonehenge suele hacer viento; lleva agua, algo de comer y chaqueta.' },
    ],
    it: [
      { label: 'Verifica Ingressi:', text: 'Controlla se la tariffa include gli ingressi interni a Windsor, Stonehenge e alle Terme Romane di Bath.' },
      { label: 'Chiusura Windsor:', text: 'Il Castello di Windsor è chiuso martedì e mercoledì: scegli un altro giorno per entrare.' },
      { label: 'Comfort:', text: 'Escursione di 11 ore con vento a Stonehenge: porta acqua, snack e una giacca calda.' },
    ],
  },
  'london-hampton-court-palace': {
    en: [
      { label: 'Easy Train:', text: 'Take a direct South Western Railway train from London Waterloo to Hampton Court (~35 mins); walk 5 mins across the bridge.' },
      { label: 'Time Needed:', text: 'Allow 3–4 hours to cover Henry VIII’s Tudor Kitchens, Great Hall, State Apartments, and the 300-year-old maze.' },
      { label: 'Peak Tip:', text: 'Head straight for the maze or Great Hall early before midday school groups arrive; gardens shine April–October.' },
    ],
    el: [
      { label: 'Εύκολο Τρένο:', text: 'Πάρτε απευθείας τρένο από London Waterloo έως Hampton Court (~35 λεπτά) — 5 λεπτά περπάτημα από τον σταθμό.' },
      { label: 'Χρόνος Επίσκεψης:', text: 'Αφιερώστε 3–4 ώρες για τις κουζίνες των Τυδώρ, τη Μεγάλη Αίθουσα, τα διαμερίσματα και τον ιστορικό λαβύρινθο.' },
      { label: 'Καλύτερη Στρατηγική:', text: 'Ξεκινήστε νωρίς από τον λαβύρινθο ή τη Μεγάλη Αίθουσα πριν φτάσουν τα σχολεία το μεσημέρι.' },
    ],
    fr: [
      { label: 'Train Direct :', text: 'Prenez le train direct depuis London Waterloo jusqu’à Hampton Court (~35 min), puis 5 minutes à pied.' },
      { label: 'Durée Conseillée :', text: 'Prévoyez 3 à 4 heures pour les cuisines Tudor, la Grande Salle, les appartements et le célèbre labyrinthe.' },
      { label: 'Astuce Visite :', text: 'Commencez tôt par le labyrinthe ou la Grande Salle avant l’arrivée des groupes ; jardins superbes d’avril à octobre.' },
    ],
    de: [
      { label: 'Direktzug:', text: 'Nimm den Zug ab London Waterloo bis Hampton Court (~35 Min.); der Palast liegt 5 Min. hinter der Brücke.' },
      { label: 'Zeitplan:', text: 'Plane 3–4 Std. für Tudorküche, Große Halle, Prunkgemächer und das historische Heckenlabyrinth ein.' },
      { label: 'Besucher-Tipp:', text: 'Starte früh beim Labyrinth oder in der Großen Halle vor den Gruppen; die Gärten blühen April–Oktober.' },
    ],
    es: [
      { label: 'Tren Directo:', text: 'Toma el tren desde London Waterloo hasta Hampton Court (~35 min) y camina 5 minutos cruzando el puente.' },
      { label: 'Tiempo Necesario:', text: 'Dedica 3–4 horas a las cocinas Tudor, el Gran Salón, los apartamentos y el famoso laberinto de setos.' },
      { label: 'Consejo:', text: 'Ve temprano al laberinto o al Gran Salón antes de los grupos; los jardines lucen mejor de abril a octubre.' },
    ],
    it: [
      { label: 'Treno Diretto:', text: 'Prendi il treno diretto da London Waterloo a Hampton Court (~35 min) e cammina 5 minuti oltre il ponte.' },
      { label: 'Tempo Consigliato:', text: 'Dedica 3–4 ore alle cucine Tudor, alla Sala Grande, agli appartamenti reali e al famoso labirinto.' },
      { label: 'Consiglio:', text: 'Visita presto il labirinto o la Sala Grande prima dei gruppi; i giardini splendono da aprile a ottobre.' },
    ],
  },
};
