import type { LocaleCode } from '../i18n/types';
import type { AttractionInsiderTip } from '../types';

export const BARCELONA_INSIDER_TIPS: Record<
  string,
  Record<LocaleCode, AttractionInsiderTip[]>
> = {
  'barcelona-sagrada-familia': {
    en: [
      { label: 'Best Light:', text: 'Book 09:00–10:30 for blue-green eastern light or 16:30–17:30 for fiery orange western stained glass.' },
      { label: 'Tower Access:', text: 'Nativity Tower gives closer views of Gaudí’s carvings; Passion Tower opens higher over Eixample and the sea.' },
      { label: 'Dress Code:', text: 'Shoulders and knees must be covered, and arrive 15 minutes early for airport-style security checks.' },
    ],
    el: [
      { label: 'Ιδανικό Φως:', text: 'Κλείστε 09:00–10:30 για μπλε-πράσινες αποχρώσεις ή 16:30–17:30 για ζεστό πορτοκαλί φως από τα βιτρό.' },
      { label: 'Πύργοι:', text: 'Ο Πύργος της Γέννησης δείχνει από κοντά τα γλυπτά του Γκαουντί, ενώ του Πάθους προσφέρει πιο ανοιχτή θέα.' },
      { label: 'Ενδυμασία:', text: 'Καλύψτε ώμους και γόνατα και φτάστε 15 λεπτά νωρίτερα για τον έλεγχο ασφαλείας στην είσοδο.' },
    ],
    fr: [
      { label: 'Meilleure Lumière :', text: 'Choisissez 9 h–10 h 30 pour des reflets bleus et verts, ou 16 h 30–17 h 30 pour des vitraux orange vif.' },
      { label: 'Accès Tours :', text: 'La tour de la Nativité montre les sculptures de près ; celle de la Passion offre un panorama plus dégagé.' },
      { label: 'Tenue :', text: 'Épaules et genoux couverts obligatoires. Arrivez 15 minutes à l’avance pour le contrôle de sécurité.' },
    ],
    de: [
      { label: 'Bestes Licht:', text: 'Buche 09:00–10:30 Uhr für kühles Morgenlicht oder 16:30–17:30 Uhr für warmes Abendlicht durch die Glasfenster.' },
      { label: 'Türme:', text: 'Der Geburts-Turm liegt näher an Gaudís Details, der Passions-Turm bietet einen weiteren Blick über Barcelona.' },
      { label: 'Kleidung:', text: 'Schultern und Knie müssen bedeckt sein; komm 15 Minuten früher wegen der Sicherheitskontrolle.' },
    ],
    es: [
      { label: 'Mejor Luz:', text: 'Reserva entre las 09:00 y 10:30 para luz azul verdosa o entre las 16:30 y 17:30 para tonos cálidos naranjas.' },
      { label: 'Torres:', text: 'La torre del Nacimiento acerca los detalles esculpidos; la de la Pasión abre vistas amplias hacia el mar.' },
      { label: 'Vestimenta:', text: 'Lleva hombros y rodillas cubiertos y acude 15 minutos antes para pasar el control de seguridad.' },
    ],
    it: [
      { label: 'Luce Migliore:', text: 'Prenota 09:00–10:30 per vetrate blu e verdi o 16:30–17:30 per riflessi arancioni intensi sulla navata.' },
      { label: 'Torri:', text: 'La Torre della Natività mostra da vicino le sculture di Gaudí; quella della Passione apre di più sulla città.' },
      { label: 'Abbigliamento:', text: 'Spalle e ginocchia devono essere coperte. Arriva 15 minuti prima per il controllo di sicurezza.' },
    ],
  },
  'barcelona-park-guell': {
    en: [
      { label: 'Easiest Approach:', text: 'Exit at Vallcarca metro (L3) and take the outdoor escalators up Baixada de la Glòria to skip the steep climb.' },
      { label: 'Entry Rule:', text: 'There is no re-entry once you leave the Monumental Zone, and tickets give a 30-minute entry window.' },
      { label: 'Crowd Strategy:', text: 'Go for the first morning slot before tour buses arrive, then linger in the free hillside paths afterward.' },
    ],
    el: [
      { label: 'Εύκολη Πρόσβαση:', text: 'Κατεβείτε στη στάση Vallcarca (L3) και χρησιμοποιήστε τις υπαίθριες κυλιόμενες σκάλες για να αποφύγετε την ανηφόρα.' },
      { label: 'Κανόνας Εισόδου:', text: 'Δεν επιτρέπεται επανείσοδος στη Μνημειακή Ζώνη. Το εισιτήριο ισχύει για είσοδο εντός 30 λεπτών.' },
      { label: 'Αποφυγή Κόσμου:', text: 'Προτιμήστε το πρώτο πρωινό ωράριο πριν φτάσουν τα πούλμαν και συνεχίστε στα δωρεάν μονοπάτια του λόφου.' },
    ],
    fr: [
      { label: 'Accès Facile :', text: 'Sortez au métro Vallcarca (L3) et prenez les escalators extérieurs de Baixada de la Glòria pour éviter la pente.' },
      { label: 'Règle d’Entrée :', text: 'Toute sortie de la zone monumentale est définitive. Le billet accorde un créneau d’entrée de 30 minutes.' },
      { label: 'Moins de Monde :', text: 'Optez pour le premier horaire du matin avant les cars touristiques, puis explorez les sentiers gratuits.' },
    ],
    de: [
      { label: 'Leichtester Aufstieg:', text: 'Steig an der Metro Vallcarca (L3) aus und nutze die Rolltreppen der Baixada de la Glòria statt des steilen Wegs.' },
      { label: 'Einlassregel:', text: 'Nach dem Verlassen der Monumentalzone ist kein Wiedereintritt möglich; das Zeitfenster beträgt 30 Minuten.' },
      { label: 'Ohne Trubel:', text: 'Buche den frühesten Morgen-Slot vor den Reisebussen und erkunde danach die freien Wege auf dem Hügel.' },
    ],
    es: [
      { label: 'Subida Cómoda:', text: 'Baja en el metro Vallcarca (L3) y usa las escaleras mecánicas de Baixada de la Glòria para evitar la cuesta.' },
      { label: 'Regla de Acceso:', text: 'No se permite volver a entrar tras salir de la zona monumental; tienes 30 minutos de margen para acceder.' },
      { label: 'Menos Gente:', text: 'Elige el primer turno de la mañana antes de los grupos organizados y pasea luego por la zona gratuita.' },
    ],
    it: [
      { label: 'Salita Facile:', text: 'Scendi alla metro Vallcarca (L3) e prendi le scale mobili di Baixada de la Glòria per evitare la salita ripida.' },
      { label: 'Regola d’Ingresso:', text: 'Non è ammesso il rientro dopo essere usciti dalla Zona Monumentale; la fascia di accesso dura 30 minuti.' },
      { label: 'Meno Folla:', text: 'Scegli il primo ingresso del mattino prima dei pullman turistici e prosegui poi sui sentieri gratuiti.' },
    ],
  },
  'barcelona-casa-batllo': {
    en: [
      { label: 'Rooftop Timing:', text: 'Late afternoon brings softer light across the iridescent dragon-spine tiles and fewer photos in direct glare.' },
      { label: 'Smart Guide:', text: 'Allow 75–90 minutes to enjoy the AR tablet animations inside the lightwell and the Gaudí Dome.' },
      { label: 'Combo Walk:', text: 'Pair with Casa Milà five minutes north on Passeig de Gràcia to compare two very different Gaudí facades.' },
    ],
    el: [
      { label: 'Φως στην Ταράτσα:', text: 'Αργά το απόγευμα το φως αναδεικνύει τα πολύχρωμα κεραμίδια της στέγης χωρίς έντονη αντηλιά.' },
      { label: 'Χρόνος Επίσκεψης:', text: 'Υπολογίστε 75–90 λεπτά για να δείτε με άνεση το AR tablet, τη φωτεινή αυλή και το Gaudí Dome.' },
      { label: 'Συνδυασμός:', text: 'Συνδυάστε την με την Casa Milà, πέντε λεπτά πιο πάνω στην Passeig de Gràcia.' },
    ],
    fr: [
      { label: 'Lumière sur le Toit :', text: 'En fin d’après-midi, les tuiles irisées du dragon captent une lumière douce idéale pour les photos.' },
      { label: 'Temps Prévu :', text: 'Prévoyez 75 à 90 minutes pour profiter de la tablette en réalité augmentée et du dôme Gaudí.' },
      { label: 'Visite Combinée :', text: 'Enchaînez avec la Casa Milà, à cinq minutes à pied sur le Passeig de Gràcia.' },
    ],
    de: [
      { label: 'Licht auf dem Dach:', text: 'Am späten Nachmittag schimmern die schuppenartigen Dachziegel im weichen Licht ohne harte Blendung.' },
      { label: 'Zeit einplanen:', text: 'Rechne mit 75 bis 90 Minuten für die AR-Animationen im Lichthof und die immersive Gaudí-Kuppel.' },
      { label: 'Perfekte Kombi:', text: 'Verbinde den Besuch mit der Casa Milà nur fünf Gehminuten nördlich am Passeig de Gràcia.' },
    ],
    es: [
      { label: 'Luz en la Azotea:', text: 'Por la tarde la luz suaviza el brillo de las escamas cerámicas del tejado y facilita buenas fotos.' },
      { label: 'Tiempo Ideal:', text: 'Dedica 75–90 minutos para disfrutar de la tableta de realidad aumentada y la cúpula Gaudí.' },
      { label: 'Ruta Gaudí:', text: 'Combínala con Casa Milà, a solo cinco minutos caminando por el Paseo de Gràcia.' },
    ],
    it: [
      { label: 'Luce sul Tetto:', text: 'Nel tardo pomeriggio le tegole iridescenti del drago catturano una luce morbida e senza riflessi forti.' },
      { label: 'Tempo Consigliato:', text: 'Calcola 75–90 minuti per goderti con calma il tablet in realtà aumentata e la cupola Gaudí.' },
      { label: 'Abbinamento:', text: 'Uniscila a Casa Milà, a cinque minuti a piedi lungo il Passeig de Gràcia.' },
    ],
  },
  'barcelona-casa-mila': {
    en: [
      { label: 'Top-Down Route:', text: 'Start on the rooftop terrace right after entering while it is quieter, then work down through the attic and apartment.' },
      { label: 'Architecture Focus:', text: 'Look up inside the courtyard to see how Gaudí painted the walls lighter near the bottom for balanced daylight.' },
      { label: 'Metro Stop:', text: 'Diagonal station (L3/L5) drops you directly across the street from the main entrance on Passeig de Gràcia.' },
    ],
    el: [
      { label: 'Σειρά Περιήγησης:', text: 'Ανεβείτε πρώτα στην ταράτσα όσο είναι πιο ήσυχη και κατεβείτε έπειτα στη σοφίτα και το διαμέρισμα.' },
      { label: 'Λεπτομέρεια:', text: 'Παρατηρήστε στις αυλές πώς τα χρώματα ανοίγουν προς τα κάτω για να φτάνει ομοιόμορφο φως.' },
      { label: 'Πρόσβαση Μετρό:', text: 'Η στάση Diagonal (L3/L5) βρίσκεται ακριβώς απέναντι από την είσοδο στην Passeig de Gràcia.' },
    ],
    fr: [
      { label: 'Parcours Malins :', text: 'Montez directement sur le toit-terrasse dès l’entrée, puis redescendez par les combles et l’appartement.' },
      { label: 'Détail à Voir :', text: 'Dans les cours intérieures, les murs s’éclaircissent vers le bas pour équilibrer la lumière naturelle.' },
      { label: 'Accès Métro :', text: 'La station Diagonal (L3/L5) se trouve juste en face de l’entrée sur le Passeig de Gràcia.' },
    ],
    de: [
      { label: 'Clevere Route:', text: 'Starte sofort oben auf der ruhigeren Dachterrasse und gehe danach durch Dachboden und Wohnung hinunter.' },
      { label: 'Architektur-Detail:', text: 'In den Innenhöfen werden die Farben nach unten heller, damit das Tageslicht alle Etagen erreicht.' },
      { label: 'Metro-Anbindung:', text: 'Die Station Diagonal (L3/L5) liegt direkt gegenüber vom Haupteingang am Passeig de Gràcia.' },
    ],
    es: [
      { label: 'Recorrido Ideal:', text: 'Sube primero a la azotea cuando aún hay menos gente y luego baja por la buhardilla y el piso histórico.' },
      { label: 'Detalle Oculto:', text: 'Fíjate en cómo los patios interiores aclaran su color hacia abajo para repartir mejor la luz natural.' },
      { label: 'Metro Cercano:', text: 'La estación Diagonal (L3/L5) te deja justo frente a la entrada en el Paseo de Gràcia.' },
    ],
    it: [
      { label: 'Percorso Furbo:', text: 'Inizia subito dalla terrazza sul tetto, poi scendi con calma verso il sottotetto e l’appartamento storico.' },
      { label: 'Dettaglio:', text: 'Nei cortili interni i colori diventano più chiari verso il basso per diffondere meglio la luce diurna.' },
      { label: 'Fermata Metro:', text: 'La stazione Diagonal (L3/L5) si trova proprio davanti all’ingresso sul Passeig de Gràcia.' },
    ],
  },
  'barcelona-picasso-museum': {
    en: [
      { label: 'Opening Days:', text: 'Closed on Mondays — book Tuesday through Sunday and choose morning hours for quieter medieval galleries.' },
      { label: 'Must-See Room:', text: 'Don’t skip the Las Meninas series (rooms 12–13), all 58 canvases donated directly by Picasso himself.' },
      { label: 'Neighborhood Tip:', text: 'Leave 30 minutes to stroll Carrer de Montcada and grab coffee nearby in the historic El Born lanes.' },
    ],
    el: [
      { label: 'Ημέρες Λειτουργίας:', text: 'Κλειστό κάθε Δευτέρα — προτιμήστε Τρίτη έως Κυριακή και πρωινές ώρες για πιο ήρεμη περιήγηση.' },
      { label: 'Μη Χάσετε:', text: 'Δείτε οπωσδήποτε τη σειρά Las Meninas (αίθουσες 12–13), 58 έργα που δώρισε ο ίδιος ο Πικάσο.' },
      { label: 'Περιοχή:', text: 'Αφιερώστε 30 λεπτά για βόλτα στην οδό Montcada και καφέ στα σοκάκια του El Born.' },
    ],
    fr: [
      { label: 'Fermeture Hebdo :', text: 'Fermé le lundi — réservez du mardi au dimanche, idéalement le matin pour des salles plus calmes.' },
      { label: 'Salle Incontournable :', text: 'Ne manquez pas la série des Ménines (salles 12–13), 58 toiles offertes directement par Picasso.' },
      { label: 'Quartier El Born :', text: 'Prévoyez 30 minutes pour flâner sur la Carrer de Montcada et boire un café dans les ruelles.' },
    ],
    de: [
      { label: 'Ruhetag:', text: 'Montags geschlossen – buche Dienstag bis Sonntag, am besten vormittags für ruhigere Säle.' },
      { label: 'Highlight-Saal:', text: 'Verpasse nicht die Las-Meninas-Serie (Räume 12–13) mit 58 Gemälden aus Picassos eigener Schenkung.' },
      { label: 'Viertel-Tipp:', text: 'Plane 30 Minuten für die mittelalterliche Carrer de Montcada und einen Kaffee im Viertel El Born ein.' },
    ],
    es: [
      { label: 'Día de Cierre:', text: 'Cerrado los lunes — reserva de martes a domingo y prioriza primera hora para ver las salas con calma.' },
      { label: 'Imprescindible:', text: 'Visita la serie de Las Meninas (salas 12–13), con 58 obras donadas por el propio Picasso.' },
      { label: 'Plan en El Born:', text: 'Reserva media hora para pasear por la calle Montcada y tomar algo en las callejuelas cercanas.' },
    ],
    it: [
      { label: 'Giorno di Chiusura:', text: 'Chiuso il lunedì — prenota da martedì a domenica, preferibilmente al mattino per sale meno affollate.' },
      { label: 'Da Non Perdere:', text: 'Ammira la serie Las Meninas (sale 12–13), 58 opere donate personalmente da Picasso.' },
      { label: 'Quartiere:', text: 'Dedica 30 minuti a Carrer de Montcada e a un caffè tra i vicoli storici di El Born.' },
    ],
  },
  'barcelona-palau-musica': {
    en: [
      { label: 'Best Seat View:', text: 'Walk up to the second-floor balcony during your visit for eye-level photos of the stained-glass skylight drop.' },
      { label: 'Photo Timing:', text: 'Midday sunlight makes the golden-blue dome glow brightest across the stage sculptures.' },
      { label: 'Rehearsal Note:', text: 'If musicians are rehearsing, quiet entry rules apply — keep phones silenced inside the auditorium.' },
    ],
    el: [
      { label: 'Καλύτερη Θέα:', text: 'Ανεβείτε στον εξώστη του δεύτερου ορόφου για να φωτογραφίσετε τον θόλο βιτρό στο ύψος των ματιών.' },
      { label: 'Φωτισμός:', text: 'Το μεσημεριανό φως αναδεικνύει πιο έντονα τα χρυσά και μπλε χρώματα της οροφής.' },
      { label: 'Πρόβες:', text: 'Αν γίνονται πρόβες στην αίθουσα, κρατήστε το κινητό στο αθόρυβο και σεβαστείτε την ησυχία.' },
    ],
    fr: [
      { label: 'Meilleur Point de Vue :', text: 'Montez au balcon du deuxième étage pour photographier la verrière inversée à hauteur des yeux.' },
      { label: 'Lumière :', text: 'Le soleil de midi fait briller les nuances dorées et bleues de la coupole au-dessus de la scène.' },
      { label: 'Répétitions :', text: 'En cas de répétition sur scène, laissez votre téléphone en mode silencieux et restez discret.' },
    ],
    de: [
      { label: 'Beste Aussicht:', text: 'Geh auf den Balkon im zweiten Stock für Fotos der umgedrehten Buntglaskuppel auf Augenhöhe.' },
      { label: 'Tageslicht:', text: 'Zur Mittagszeit strahlen die goldenen und blauen Glasfarben über der Bühne am intensivsten.' },
      { label: 'Probenhinweis:', text: 'Bei Orchesterproben gilt Ruhe im Saal – schalte dein Smartphone vor dem Betreten lautlos.' },
    ],
    es: [
      { label: 'Mejor Foto:', text: 'Sube al balcón de la segunda planta para ver la claraboya invertida de vidrieras casi a la altura de los ojos.' },
      { label: 'Hora de Luz:', text: 'A mediodía el sol intensifica los tonos dorados y azules de la cúpula sobre el escenario.' },
      { label: 'Ensayos:', text: 'Si hay músicos ensayando, mantén el móvil en silencio y disfruta de la acústica de la sala.' },
    ],
    it: [
      { label: 'Vista Migliore:', text: 'Sali alla balconata del secondo piano per fotografare il lucernario rovesciato ad altezza occhi.' },
      { label: 'Luce Ideale:', text: 'A mezzogiorno il sole accende al massimo i riflessi dorati e blu della cupola in vetro.' },
      { label: 'Prove in Sala:', text: 'Se l’orchestra sta provando, tieni il telefono silenzioso e muoviti con discrezione.' },
    ],
  },
  'barcelona-fc-barcelona-museum': {
    en: [
      { label: 'Renovation Update:', text: 'Spotify Camp Nou is under major reconstruction, so tours currently feature the immersive museum and viewing terrace rather than locker rooms.' },
      { label: 'Crowd Advice:', text: 'Weekday mornings have shorter waits at the VR station, Robokeeper challenge, and 360° circular room.' },
      { label: 'Transit Stop:', text: 'Take Metro L3 to Palau Reial or Les Corts — both are a flat 7-minute walk from the museum entrance.' },
    ],
    el: [
      { label: 'Εργασίες Σταδίου:', text: 'Λόγω ανάπλασης του Spotify Camp Nou, η επίσκεψη περιλαμβάνει το διαδραστικό μουσείο και την εξέδρα θέας.' },
      { label: 'Αποφυγή Ουράς:', text: 'Τα πρωινά των καθημερινών έχουν μικρότερη αναμονή στο VR, το Robokeeper και την αίθουσα 360°.' },
      { label: 'Μετρό:', text: 'Χρησιμοποιήστε τη γραμμή L3 έως Palau Reial ή Les Corts (7 λεπτά περπάτημα).' },
    ],
    fr: [
      { label: 'Travaux du Stade :', text: 'Le Spotify Camp Nou est en rénovation : la visite comprend le musée immersif et le belvédère panoramique.' },
      { label: 'Moins d’Attente :', text: 'Les matins en semaine sont plus fluides pour la zone VR, le Robokeeper et la salle immersive 360°.' },
      { label: 'Accès Métro :', text: 'Prenez la ligne L3 jusqu’à Palau Reial ou Les Corts, à 7 minutes à pied de l’entrée.' },
    ],
    de: [
      { label: 'Stadionumbau:', text: 'Wegen des Umbaus des Spotify Camp Nou umfasst die Tour aktuell das immersive Museum und die Aussichtsterrasse.' },
      { label: 'Wartezeit sparen:', text: 'Werktags vormittags sind VR-Bereich, Robokeeper und der 360°-Raum deutlich leerer.' },
      { label: 'Anreise:', text: 'Nimm die Metro L3 bis Palau Reial oder Les Corts – beide liegen 7 Gehminuten entfernt.' },
    ],
    es: [
      { label: 'Obras del Estadio:', text: 'Por la reforma del Spotify Camp Nou, el recorrido se centra en el museo inmersivo y el mirador panorámico.' },
      { label: 'Menos Cola:', text: 'Entre semana por la mañana hay menos espera en la zona VR, Robokeeper y la sala circular 360°.' },
      { label: 'Cómo Llegar:', text: 'Baja en Palau Reial o Les Corts (Metro L3), a unos 7 minutos a pie del acceso principal.' },
    ],
    it: [
      { label: 'Lavori allo Stadio:', text: 'Per la ristrutturazione dello Spotify Camp Nou, il tour include il museo immersivo e la terrazza panoramica.' },
      { label: 'Orario Furbo:', text: 'Al mattino nei giorni feriali trovi meno fila alla zona VR, al Robokeeper e alla sala 360°.' },
      { label: 'Metro:', text: 'Scendi a Palau Reial o Les Corts (linea L3), a 7 minuti a piedi dall’ingresso.' },
    ],
  },
  'barcelona-montjuic-cable-car': {
    en: [
      { label: 'Check the Wind:', text: 'The cable car can pause briefly during strong coastal gusts — ride earlier on breezy days.' },
      { label: 'Castle Pairing:', text: 'Allow 45–60 minutes at Montjuïc Castle terrace before returning down; castle grounds stay open late in summer.' },
      { label: 'How to Reach:', text: 'Take the Montjuïc funicular from Paral·lel metro (L2/L3) straight up to the cable car boarding station.' },
    ],
    el: [
      { label: 'Άνεμος:', text: 'Σε δυνατούς ανέμους η λειτουργία μπορεί να διακοπεί προσωρινά — προτιμήστε πρωινή διαδρομή.' },
      { label: 'Συνδυασμός:', text: 'Κρατήστε 45–60 λεπτά στο Κάστρο Μοντζουίκ για να απολαύσετε τη θέα στο λιμάνι και την πόλη.' },
      { label: 'Πρόσβαση:', text: 'Πάρτε το funicular από τη στάση Paral·lel (L2/L3) κατευθείαν στον σταθμό του τελεφερίκ.' },
    ],
    fr: [
      { label: 'Météo & Vent :', text: 'En cas de fortes rafales côtières, le téléphérique peut être suspendu : privilégiez le début de journée.' },
      { label: 'Château :', text: 'Prévoyez 45 à 60 minutes au sommet pour faire le tour des remparts du Château de Montjuïc.' },
      { label: 'Accès :', text: 'Prenez le funiculaire depuis le métro Paral·lel (L2/L3) jusqu’à la gare inférieure du téléphérique.' },
    ],
    de: [
      { label: 'Wind beachten:', text: 'Bei starkem Küstenwind pausiert die Seilbahn kurzzeitig – fahre an windigen Tagen lieber vormittags.' },
      { label: 'Burg-Stopp:', text: 'Plane 45 bis 60 Minuten oben am Schloss Montjuïc für den Rundgang über die Festungsmauern ein.' },
      { label: 'Anbindung:', text: 'Mit der Standseilbahn ab Metro Paral·lel (L2/L3) gelangst du direkt zur Talstation.' },
    ],
    es: [
      { label: 'Atención al Viento:', text: 'Con rachas fuertes el teleférico puede detenerse temporalmente; en días ventosos sube por la mañana.' },
      { label: 'Castillo:', text: 'Dedica 45–60 minutos en la cima para recorrer las murallas del Castillo de Montjuïc.' },
      { label: 'Cómo Llegar:', text: 'Toma el funicular desde el metro Paral·lel (L2/L3) directo hasta la estación de salida.' },
    ],
    it: [
      { label: 'Controlla il Vento:', text: 'Con forti raffiche di vento la funivia può fermarsi temporaneamente: sali prima in giornata.' },
      { label: 'Castello:', text: 'Dedica 45–60 minuti ai bastioni del Castello di Montjuïc per il panorama sul porto.' },
      { label: 'Collegamento:', text: 'Prendi la funicolare dalla metro Paral·lel (L2/L3) fino alla stazione di imbarco.' },
    ],
  },
  'barcelona-montserrat-monastery': {
    en: [
      { label: 'Dress for Altitude:', text: 'At 720m elevation, Montserrat runs 5–7°C cooler than central Barcelona — pack a light layer even in summer.' },
      { label: 'Choir Schedule:', text: 'The Escolania boys’ choir typically sings weekdays around 13:00 (excluding school holidays); reserve ahead.' },
      { label: 'Short Hike:', text: 'If time allows, take the Sant Joan funicular up for a gentle 20-minute cliffside viewpoint walk.' },
    ],
    el: [
      { label: 'Θερμοκρασία:', text: 'Στα 720 μ. υψόμετρο έχει 5–7°C χαμηλότερη θερμοκρασία από το κέντρο — πάρτε ένα ελαφρύ μπουφάν.' },
      { label: 'Χορωδία:', text: 'Η παιδική χορωδία Escolania τραγουδά συνήθως καθημερινές γύρω στις 13:00 (εκτός σχολικών διακοπών).' },
      { label: 'Πεζοπορία:', text: 'Ανεβείτε με το funicular Sant Joan για έναν εύκολο 20λεπτο περίπατο με πανοραμική θέα.' },
    ],
    fr: [
      { label: 'Altitude :', text: 'À 720 m, il fait souvent 5 à 7 °C de moins qu’à Barcelone : emportez une veste légère même en été.' },
      { label: 'Chœur d’Enfants :', text: 'L’Escolania chante habituellement en semaine vers 13 h (hors vacances scolaires). Pensez à réserver.' },
      { label: 'Balade Facile :', text: 'Montez avec le funiculaire de Sant Joan pour une marche panoramique de 20 minutes sur la crête.' },
    ],
    de: [
      { label: 'Kühlere Luft:', text: 'Auf 720 m Höhe ist es 5–7 °C frischer als in Barcelona – nimm auch im Sommer eine leichte Jacke mit.' },
      { label: 'Knabenchor:', text: 'Der Chor Escolania singt meist werktags gegen 13:00 Uhr (außerhalb der Ferien); frühzeitig prüfen.' },
      { label: 'Kurze Wanderung:', text: 'Mit der Standseilbahn Sant Joan erreichst du einen leichten 20-Minuten-Panoramaweg.' },
    ],
    es: [
      { label: 'Temperatura:', text: 'A 720 metros de altitud suele hacer entre 5 y 7 °C menos que en Barcelona; lleva chaqueta ligera.' },
      { label: 'Escolanía:', text: 'El coro suele cantar entre semana hacia las 13:00 (salvo vacaciones escolares); conviene consultar horarios.' },
      { label: 'Paseo Corto:', text: 'Sube con el funicular de Sant Joan para hacer un sendero panorámico sencillo de 20 minutos.' },
    ],
    it: [
      { label: 'Altitudine:', text: 'A 720 m fa spesso 5–7 °C in meno che a Barcellona: porta uno strato leggero anche d’estate.' },
      { label: 'Coro:', text: 'Il coro Escolania canta di solito nei feriali verso le 13:00 (escluse le vacanze scolastiche).' },
      { label: 'Breve Sentiero:', text: 'Prendi la funicolare di Sant Joan per una passeggiata panoramica facile di 20 minuti.' },
    ],
  },
  'barcelona-barcelona-aquarium': {
    en: [
      { label: 'Rainy-Day Winner:', text: 'Midday weekend slots fill up fast — visit right at opening (10:00) or after 16:00 for a calmer tunnel walk.' },
      { label: 'Tunnel Repeat:', text: 'Use the moving walkway on the first pass, then step aside or loop back to photograph sharks overhead.' },
      { label: 'Port Vell Stroll:', text: 'Combine with a walk across the Rambla de Mar wooden swing bridge to Barceloneta beach.' },
    ],
    el: [
      { label: 'Καλύτερη Ώρα:', text: 'Τα σαββατοκύριακα γεμίζει γρήγορα το μεσημέρι — ελάτε στις 10:00 ή μετά τις 16:00 για πιο άνετη επίσκεψη.' },
      { label: 'Σήραγγα Καρχαριών:', text: 'Απολαύστε πρώτα τον κινούμενο διάδρομο και ξαναπεράστε για καθαρές φωτογραφίες με τους καρχαρίες.' },
      { label: 'Βόλτα στο Λιμάνι:', text: 'Συνδυάστε την επίσκεψη με περίπατο στην ξύλινη γέφυρα Rambla de Mar προς τη Μπαρτσελονέτα.' },
    ],
    fr: [
      { label: 'Créneau Calme :', text: 'Très prisé le week-end à midi : venez dès l’ouverture à 10 h ou après 16 h pour profiter du tunnel.' },
      { label: 'Tunnel des Requins :', text: 'Laissez-vous porter par le tapis roulant, puis refaites un passage pour prendre vos photos.' },
      { label: 'Port Vell :', text: 'Prolongez par une promenade sur la passerelle en bois Rambla de Mar jusqu’à la plage.' },
    ],
    de: [
      { label: 'Beste Besuchszeit:', text: 'Am Wochenende ist es mittags voll – komm direkt um 10:00 Uhr oder nach 16:00 Uhr für den Haitunnel.' },
      { label: 'Tunnel-Tipp:', text: 'Nutze erst das Laufband und geh dann in Ruhe zurück, um die Haie über dir zu fotografieren.' },
      { label: 'Hafenbummel:', text: 'Spaziere anschließend über die Holzbrücke Rambla de Mar weiter zum Strand Barceloneta.' },
    ],
    es: [
      { label: 'Hora Tranquila:', text: 'Los fines de semana se llena a mediodía; entra a las 10:00 o después de las 16:00 para verlo con calma.' },
      { label: 'Túnel de Tiburones:', text: 'Recórrelo primero por la cinta móvil y luego vuelve atrás para fotografiar los tiburones.' },
      { label: 'Paseo Marítimo:', text: 'Combínalo con un paseo por la pasarela de madera de Rambla de Mar hacia la Barceloneta.' },
    ],
    it: [
      { label: 'Orario Tranquillo:', text: 'Nel weekend è affollato a mezzogiorno: entra alle 10:00 o dopo le 16:00 per goderti il tunnel.' },
      { label: 'Tunnel degli Squali:', text: 'Fai il primo giro sul nastro mobile, poi ripassa per scattare foto senza fretta.' },
      { label: 'Passeggiata:', text: 'Abbina la visita a una camminata sul ponte pedonale Rambla de Mar fino alla spiaggia.' },
    ],
  },
  'barcelona-barcelona-turbopass': {
    en: [
      { label: 'Do the Math:', text: 'A 3-day pass pays off when you visit Sagrada Família, Park Güell, Casa Batlló, and use the metro 3+ times daily.' },
      { label: 'Book Time Slots:', text: 'Even with a city pass, confirm timed entries for Sagrada Família and Park Güell right after purchase.' },
      { label: 'Activation Tip:', text: 'Activate on your first full sightseeing morning rather than late afternoon to maximize all three calendar days.' },
    ],
    el: [
      { label: 'Αξίζει;', text: 'Συμφέρει όταν συνδυάζετε Σαγράδα Φαμίλια, Πάρκο Γκουέλ, Casa Batlló και 3+ διαδρομές μετρό την ημέρα.' },
      { label: 'Κρατήστε Ώρες:', text: 'Αμέσως μετά την αγορά, κλείστε τα χρονικά slots για Σαγράδα Φαμίλια και Πάρκο Γκουέλ.' },
      { label: 'Ενεργοποίηση:', text: 'Ενεργοποιήστε το πρωί της πρώτης πλήρους ημέρας σας ώστε να αξιοποιήσετε και τις 3 ημερολογιακές ημέρες.' },
    ],
    fr: [
      { label: 'Rentabilité :', text: 'Rentable dès que vous enchaînez Sagrada Família, Park Güell, Casa Batlló et plusieurs trajets en métro.' },
      { label: 'Réservez vos Créneaux :', text: 'Après achat, bloquez vite vos horaires pour la Sagrada Família et le Park Güell.' },
      { label: 'Activation :', text: 'Activez le pass dès le matin d’une journée complète pour profiter pleinement des trois jours.' },
    ],
    de: [
      { label: 'Lohnt sich der Pass?', text: 'Er rechnet sich mit Sagrada Família, Park Güell, Casa Batlló und mehreren Metrofahrten pro Tag.' },
      { label: 'Zeitslots sichern:', text: 'Reserviere deine Uhrzeiten für Sagrada Família und Park Güell direkt nach dem Kauf.' },
      { label: 'Startzeit:', text: 'Aktiviere den Pass morgens an einem vollen Tag, damit alle drei Kalendertage voll zählen.' },
    ],
    es: [
      { label: 'Cuándo Compensa:', text: 'Sale a cuenta si visitas Sagrada Família, Park Güell, Casa Batlló y usas el metro varias veces al día.' },
      { label: 'Reserva Horarios:', text: 'Nada más comprarlo, confirma tus turnos de entrada para Sagrada Família y Park Güell.' },
      { label: 'Activación:', text: 'Actívalo por la mañana en un día completo para aprovechar al máximo las tres jornadas.' },
    ],
    it: [
      { label: 'Quando Conviene:', text: 'È vantaggioso se visiti Sagrada Família, Park Güell, Casa Batlló e usi spesso la metro.' },
      { label: 'Prenota gli Orari:', text: 'Subito dopo l’acquisto conferma le fasce orarie per Sagrada Família e Park Güell.' },
      { label: 'Attivazione:', text: 'Attivalo al mattino di una giornata intera per sfruttare al meglio tutti e tre i giorni.' },
    ],
  },
  'barcelona-mnac-montjuic': {
    en: [
      { label: 'Easy Escalators:', text: 'Skip climbing the huge front staircase — take the outdoor escalators flanking the avenues up from Plaça d’Espanya.' },
      { label: 'Rooftop View:', text: 'The museum rooftop viewpoint opens directly over the Magic Fountain axis and Tibidabo hills.' },
      { label: 'Art Highlights:', text: 'Go straight to the Romanesque apse frescoes rescued from Pyrenees churches before exploring Modernisme rooms.' },
    ],
    el: [
      { label: 'Κυλιόμενες Σκάλες:', text: 'Ανεβείτε εύκολα με τις εξωτερικές κυλιόμενες σκάλες από την Plaça d’Espanya αντί για όλα τα σκαλοπάτια.' },
      { label: 'Θέα από την Ταράτσα:', text: 'Το πανοραμικό μπαλκόνι βλέπει ευθεία το Μαγικό Σιντριβάνι και τον λόφο Tibidabo.' },
      { label: 'Κορυφαία Έργα:', text: 'Ξεκινήστε από τις ρομανικές τοιχογραφίες των Πυρηναίων και συνεχίστε στις αίθουσες Modernisme.' },
    ],
    fr: [
      { label: 'Escalators :', text: 'Évitez la longue montée d’escaliers grâce aux escalators extérieurs depuis la Plaça d’Espanya.' },
      { label: 'Toit Panoramique :', text: 'La terrasse offre une vue droite sur la Fontaine Magique et les collines du Tibidabo.' },
      { label: 'À Ne Pas Manquer :', text: 'Commencez par les fresques romanes des Pyrénées avant de parcourir les salles modernistes.' },
    ],
    de: [
      { label: 'Rolltreppen nutzen:', text: 'Umgeh die große Freitreppe einfach mit den Außenrolltreppen ab der Plaça d’Espanya.' },
      { label: 'Dachterrasse:', text: 'Vom Dach blickst du direkt über den Magischen Brunnen bis zum Tibidabo-Hügel.' },
      { label: 'Kunst-Tipp:', text: 'Starte bei den romanischen Fresken aus den Pyrenäen und geh dann weiter in die Jugendstilsäle.' },
    ],
    es: [
      { label: 'Escaleras Mecánicas:', text: 'Ahorra esfuerzo subiendo por las escaleras mecánicas exteriores desde la Plaça d’Espanya.' },
      { label: 'Terraza Mirador:', text: 'Desde lo alto verás el eje de la Fuente Mágica y el skyline hacia el Tibidabo.' },
      { label: 'Imprescindible:', text: 'Empieza por los frescos románicos de los Pirineos antes de pasar a la colección modernista.' },
    ],
    it: [
      { label: 'Scale Mobili:', text: 'Evita la lunga scalinata prendendo le scale mobili esterne che partono da Plaça d’Espanya.' },
      { label: 'Terrazza Panoramica:', text: 'Il tetto del museo domina la Fontana Magica e la collina del Tibidabo.' },
      { label: 'Da Vedere:', text: 'Inizia dagli affreschi romanici dei Pirenei e prosegui nelle sale del Modernismo catalano.' },
    ],
  },
  'barcelona-sant-pau-modernista': {
    en: [
      { label: 'Easy Pairing:', text: 'Walk 10 minutes straight up tree-lined Avinguda de Gaudí from Sagrada Família for a peaceful Art Nouveau contrast.' },
      { label: 'Underground Tunnels:', text: 'Don’t miss the sunlit tiled subterranean corridors built to move hospital beds quietly beneath the gardens.' },
      { label: 'Light & Photos:', text: 'Morning sun hits the main administration facade squarely, bringing out the terracotta brick and ceramic domes.' },
    ],
    el: [
      { label: 'Ιδανικός Συνδυασμός:', text: 'Περπατήστε 10 λεπτά στην Avinguda de Gaudí από τη Σαγράδα Φαμίλια για μια ήρεμη επίσκεψη Art Nouveau.' },
      { label: 'Υπόγειες Σήραγγες:', text: 'Μην παραλείψετε τους κεραμικούς υπόγειους διαδρόμους που συνέδεαν τα περίπτερα κάτω από τους κήπους.' },
      { label: 'Φωτογραφία:', text: 'Το πρωινό φως φωτίζει όλη την κύρια πρόσοψη και αναδεικνύει τους πολύχρωμους τρούλους.' },
    ],
    fr: [
      { label: 'Enchaînement Facile :', text: 'Remontez l’avenue de Gaudí pendant 10 minutes depuis la Sagrada Família pour une visite bien plus calme.' },
      { label: 'Tunnels Souterrains :', text: 'Explorez les couloirs en céramique sous les jardins, construits pour relier les pavillons en silence.' },
      { label: 'Photo Matinale :', text: 'Le soleil du matin éclaire la façade principale et fait ressortir briques rouges et coupoles vernissées.' },
    ],
    de: [
      { label: 'Perfekte Nachbarschaft:', text: 'Geh 10 Minuten die baumgesäumte Avinguda de Gaudí von der Sagrada Família hinauf für ruhigen Jugendstil.' },
      { label: 'Tunnel-System:', text: 'Sieh dir die gefliesten unterirdischen Gänge an, die früher die Pavillons unter den Gärten verbanden.' },
      { label: 'Foto-Licht:', text: 'Die Morgensonne trifft die Hauptfassade frontal und lässt Backstein und Keramikkuppeln leuchten.' },
    ],
    es: [
      { label: 'Paseo Perfecto:', text: 'Camina 10 minutos por la Avinguda de Gaudí desde la Sagrada Família para disfrutar el modernismo sin colas.' },
      { label: 'Galerías Subterráneas:', text: 'Recorre los túneles revestidos de cerámica bajo los jardines que conectaban los antiguos pabellones.' },
      { label: 'Luz Fotográfica:', text: 'Por la mañana el sol ilumina de frente la fachada principal, realzando ladrillos y cúpulas de mosaico.' },
    ],
    it: [
      { label: 'Abbinamento Ideale:', text: 'Cammina 10 minuti lungo l’Avinguda de Gaudí dalla Sagrada Família per un gioiello Art Nouveau molto più tranquillo.' },
      { label: 'Gallerie Sotterranee:', text: 'Non perdere i tunnel rivestiti in ceramica che collegavano i padiglioni sotto i giardini.' },
      { label: 'Luce Perfetta:', text: 'Il sole del mattino illumina la facciata principale esaltando mattoni rossi e cupole a mosaico.' },
    ],
  },
  'barcelona-poble-espanyol': {
    en: [
      { label: 'Hidden Bonus:', text: 'Your entry ticket includes the Fran Daurel museum showcasing original works by Picasso, Miró, and Dalí.' },
      { label: 'Local Feel:', text: 'Visit late afternoon when artisan glassblowers and ceramicists are working and plazas turn lively.' },
      { label: 'Montjuïc Loop:', text: 'Pair easily with MNAC or Fundació Joan Miró — both sit a 10–15 minute walk away on the hill.' },
    ],
    el: [
      { label: 'Κρυμμένο Μουσείο:', text: 'Το εισιτήριο περιλαμβάνει το μουσείο Fran Daurel με αυθεντικά έργα Πικάσο, Μιρό και Νταλί.' },
      { label: 'Ιδανική Ώρα:', text: 'Ελάτε αργά το απόγευμα όταν λειτουργούν τα εργαστήρια τεχνιτών και οι πλατείες ζωντανεύουν.' },
      { label: 'Συνδυασμός:', text: 'Συνδυάζεται εύκολα με το MNAC ή το Ίδρυμα Joan Miró, 10–15 λεπτά με τα πόδια.' },
    ],
    fr: [
      { label: 'Bonus Culturel :', text: 'Votre billet inclut le musée Fran Daurel avec des œuvres originales de Picasso, Miró et Dalí.' },
      { label: 'Ambiance :', text: 'Venez en fin d’après-midi quand les ateliers d’artisans sont actifs et que les places s’animent.' },
      { label: 'Montjuïc :', text: 'Associez facilement la visite au MNAC ou à la Fundació Joan Miró, à 10–15 minutes à pied.' },
    ],
    de: [
      { label: 'Kunst-Bonus:', text: 'Das Ticket enthält das Museum Fran Daurel mit Originalwerken von Picasso, Miró und Dalí.' },
      { label: 'Schönste Zeit:', text: 'Komm am späten Nachmittag, wenn Glasbläser und Keramiker arbeiten und die Plätze lebendig werden.' },
      { label: 'Montjuïc-Runde:', text: 'Ideal kombinierbar mit dem MNAC oder der Fundació Joan Miró (10–15 Gehminuten entfernt).' },
    ],
    es: [
      { label: 'Museo Incluido:', text: 'La entrada incluye el Museo Fran Daurel, con obras originales de Picasso, Miró y Dalí.' },
      { label: 'Mejor Momento:', text: 'Ve por la tarde cuando los artesanos trabajan en sus talleres y las plazas tienen mejor ambiente.' },
      { label: 'Plan en Montjuïc:', text: 'Combínalo fácilmente con el MNAC o la Fundació Joan Miró, a 10–15 minutos caminando.' },
    ],
    it: [
      { label: 'Bonus Incluso:', text: 'Il biglietto comprende il museo Fran Daurel con opere originali di Picasso, Miró e Dalí.' },
      { label: 'Atmosfera:', text: 'Passa nel tardo pomeriggio quando le botteghe artigiane lavorano e le piazze si animano.' },
      { label: 'Itinerario:', text: 'Si abbina facilmente al MNAC o alla Fundació Joan Miró, a 10–15 minuti a piedi.' },
    ],
  },
  'barcelona-girona-costa-brava': {
    en: [
      { label: 'Long Day Prep:', text: 'Wear comfortable walking shoes for Girona’s medieval stone stairs and bring water for summer afternoons.' },
      { label: 'Dalí Photo Tip:', text: 'Keep your camera ready outside the Figueres museum — the giant eggs and Oscar-like roof statues are iconic.' },
      { label: 'Lunch Timing:', text: 'Stop for Catalan pastries (xuixo) in Girona’s old quarter before boarding the transfer to Figueres.' },
    ],
    el: [
      { label: 'Εξοπλισμός:', text: 'Φορέστε άνετα παπούτσια για τα πέτρινα σκαλοπάτια της Χιρόνα και πάρτε νερό για το καλοκαίρι.' },
      { label: 'Φωτογραφία Νταλί:', text: 'Φωτογραφίστε πρώτα την εξωτερική πρόσοψη στο Φιγκέρες με τα γιγάντια αυγά και τα χρυσά αγαλματίδια.' },
      { label: 'Τοπική Γεύση:', text: 'Δοκιμάστε ένα παραδοσιακό γλυκό xuixo στην παλιά πόλη της Χιρόνα πριν την αναχώρηση για Φιγκέρες.' },
    ],
    fr: [
      { label: 'Chaussures :', text: 'Portez des chaussures confortables pour les escaliers pavés de Gérone et emportez de l’eau en été.' },
      { label: 'Extérieur Dalí :', text: 'Prenez le temps de photographier la façade rouge aux œufs géants du Théâtre-Musée à Figueres.' },
      { label: 'Pause Gourmande :', text: 'Goûtez un xuixo catalan dans le centre historique de Gérone avant le départ vers Figueres.' },
    ],
    de: [
      { label: 'Gute Schuhe:', text: 'Trage bequeme Schuhe für Gironas mittelalterliche Steintreppen und nimm im Sommer genug Wasser mit.' },
      { label: 'Dalí-Fassade:', text: 'Fotografiere in Figueres unbedingt die surrealistische Außenfassade mit den riesigen Eiern auf dem Dach.' },
      { label: 'Snack-Tipp:', text: 'Probiere in Gironas Altstadt ein frisches Xuixo-Gebäck vor der Weiterfahrt nach Figueres.' },
    ],
    es: [
      { label: 'Calzado Cómodo:', text: 'Lleva calzado adecuado para las escaleras empedradas de Girona y agua fresca en los meses cálidos.' },
      { label: 'Fachada Dalí:', text: 'Fotografía el exterior del Teatro-Museo de Figueres con sus huevos gigantes antes de entrar.' },
      { label: 'Parada Dulce:', text: 'Prueba un xuixo tradicional en el casco antiguo de Girona antes de salir hacia Figueres.' },
    ],
    it: [
      { label: 'Scarpe Comode:', text: 'Indossa scarpe adatte alle scalinate medievali di Girona e porta acqua nei pomeriggi estivi.' },
      { label: 'Facciata Dalí:', text: 'Fotografa l’esterno del Teatro-Museo di Figueres con le grandi uova sul tetto prima di entrare.' },
      { label: 'Assaggio Locale:', text: 'Prova un dolce xuixo tipico nel centro storico di Girona prima di ripartire per Figueres.' },
    ],
  },
  'barcelona-miro-foundation': {
    en: [
      { label: 'Opening Days:', text: 'Closed on Mondays — visit Tuesday to Sunday mornings for bright Mediterranean light inside the Sert galleries.' },
      { label: 'Rooftop Sculptures:', text: 'Walk out onto the upper whitewashed terrace for colorful Miró sculptures framed against Barcelona’s skyline.' },
      { label: 'Montjuïc Pairing:', text: 'It sits a 5-minute walk from the Montjuïc cable car station and 12 minutes from MNAC.' },
    ],
    el: [
      { label: 'Ημέρες Λειτουργίας:', text: 'Κλειστό κάθε Δευτέρα — προτιμήστε πρωινές ώρες Τρίτη έως Κυριακή για φυσικό μεσογειακό φως στις αίθουσες.' },
      { label: 'Ταράτσα Γλυπτών:', text: 'Βγείτε στην λευκή ταράτσα για πολύχρωμα γλυπτά του Μιρό με φόντο την πόλη.' },
      { label: 'Συνδυασμός:', text: 'Απέχει μόλις 5 λεπτά με τα πόδια από το τελεφερίκ Μοντζουίκ και 12 λεπτά από το MNAC.' },
    ],
    fr: [
      { label: 'Fermeture Hebdo :', text: 'Fermé le lundi — venez du mardi au dimanche matin pour profiter de la lumière naturelle des galeries.' },
      { label: 'Terrasse :', text: 'Montez sur la terrasse blanche pour photographier les sculptures colorées de Miró face à Barcelone.' },
      { label: 'À Proximité :', text: 'Située à 5 minutes à pied du téléphérique de Montjuïc et à 12 minutes du MNAC.' },
    ],
    de: [
      { label: 'Ruhetag:', text: 'Montags geschlossen – besuche die hellen Ausstellungsräume von Dienstag bis Sonntag am besten vormittags.' },
      { label: 'Dachterrasse:', text: 'Auf der weißen Terrasse stehen bunte Miró-Skulpturen mit Blick über ganz Barcelona.' },
      { label: 'Kurze Wege:', text: 'Nur 5 Gehminuten von der Montjuïc-Seilbahn und 12 Minuten vom MNAC entfernt.' },
    ],
    es: [
      { label: 'Día de Cierre:', text: 'Cerrado los lunes — acude de martes a domingo por la mañana para ver las salas con plena luz natural.' },
      { label: 'Terraza:', text: 'Sal a la terraza encalada superior para ver las esculturas de Miró con el perfil de Barcelona al fondo.' },
      { label: 'Ubicación Ideal:', text: 'Está a 5 minutos a pie del teleférico de Montjuïc y a 12 minutos del MNAC.' },
    ],
    it: [
      { label: 'Giorno di Chiusura:', text: 'Chiuso il lunedì — visita da martedì a domenica mattina per ammirare le sale con luce naturale.' },
      { label: 'Terrazza:', text: 'Esci sulla terrazza bianca superiore per le sculture colorate di Miró con vista su Barcellona.' },
      { label: 'Comoda Posizione:', text: 'Dista 5 minuti a piedi dalla funivia di Montjuïc e 12 minuti dal MNAC.' },
    ],
  },
};
