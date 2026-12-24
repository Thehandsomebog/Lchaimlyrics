/** Homepage translations only; service pages remain English. */
function initHomepageLanguageSwitcher() {
    const switchers = document.querySelectorAll('[data-language-switcher]');
    if (!switchers.length) return;

    const storageKey = 'lchaimlyrics-language';
    const languageMeta = {
        en: { flag: '🇺🇸', code: 'EN', label: 'English' },
        fr: { flag: '🇫🇷', code: 'FR', label: 'Français' },
        he: { flag: '🇮🇱', code: 'HE', label: 'עברית' },
        es: { flag: '🇪🇸', code: 'ES', label: 'Español' }
    };
    const originalTextNodes = new WeakMap();
    const originalAttributes = new WeakMap();
    const originalTitle = document.title;
    const originalMetaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    const translations = {
        fr: {
            "Still Planning Your Celebration Music?": "Vous préparez encore la musique de votre fête ?",
            "Find song ideas, listening links, and practical ways to make the music fit your celebration.": "Découvrez des idées de chansons, des liens d’écoute et des conseils pour adapter la musique à votre fête.",
            "Jewish Wedding First-Dance Songs": "Chansons pour la première danse d’un mariage juif",
            "Compare song ideas and prepare your first-dance handoff for the DJ.": "Comparez des idées de chansons et préparez les indications pour votre DJ.",
            "Explore first-dance ideas →": "Découvrir les idées pour la première danse →",
            "Bar & Bat Mitzvah Montage Songs": "Chansons de montage pour Bar et Bat Mitzvah",
            "Plan the music for family memories, friendships, and the final celebration.": "Planifiez la musique pour les souvenirs de famille, les amitiés et la fête finale.",
            "Plan your montage soundtrack →": "Préparer la bande-son du montage →",
            "Henna Party Song Ideas": "Idées de chansons pour une fête du henné",
            "Choose music for the entrance, ceremony, family moments, and dancing.": "Choisissez la musique pour l’entrée, la cérémonie, les moments en famille et la danse.",
            "Explore henna music ideas →": "Découvrir les idées de musique pour le henné →",
            'Listen': 'Écouter',
            'How It Works': 'Comment ça marche',
            'Pricing': 'Forfaits',
            'Blog': 'Blog',
            'Contact': 'Contact',
            'Start Your Song': 'Commencer ma chanson',
            'A Custom Song for the Simcha They\'ll Never Forget': 'Une chanson personnalisée pour une simcha inoubliable',
            'Share the names, memories, Hebrew details, and family moments that matter. We turn them into a private, studio-quality song for your wedding, Bar/Bat Mitzvah, henna, or milestone celebration.': 'Partagez les noms, souvenirs, détails en hébreu et moments familiaux qui comptent. Nous les transformons en une chanson privée de qualité studio pour votre mariage, Bar/Bat Mitzvah, henné ou grande célébration.',
            'Start My Simcha Song': 'Commencer ma chanson de simcha',
            'Studio-Quality': 'Qualité studio',
            'Professionally produced songs that feel celebration-ready.': 'Des chansons produites professionnellement, prêtes pour votre célébration.',
            '48-Hour Delivery': 'Livraison en 48 heures',
            'Fast turnaround, with a 24-hour priority option when timing is tight.': 'Un délai rapide, avec une option prioritaire de 24 heures quand le temps presse.',
            'Vocalist Choice': 'Choix du chanteur',
            'Choose a male or female vocalist to fit your family and observance.': 'Choisissez une voix masculine ou féminine selon votre famille et vos besoins religieux.',
            'Private by Default': 'Privé par défaut',
            'Your story and your song stay yours alone.': 'Votre histoire et votre chanson restent uniquement à vous.',
            'Listen by Celebration': 'Écouter par célébration',
            'Sample the range of moments we write for, from the chuppah to the party entrance. Each song is built around the family, the milestone, and the story behind it.': 'Écoutez les moments pour lesquels nous écrivons, de la houppa à l’entrée de fête. Chaque chanson est construite autour de la famille, de l’étape célébrée et de son histoire.',
            'The Cohen Wedding Henna': 'Le henné de mariage des Cohen',
            'Henna': 'Henné',
            '"A celebration of our Miami love story that had everyone at the henna dancing and singing along. It captured our spirits perfectly."': '« Une célébration de notre histoire d’amour à Miami qui a fait danser et chanter tout le monde au henné. La chanson a parfaitement capturé notre énergie. »',
            'Explore Henna Songs →': 'Explorer les chansons de henné →',
            'Ashkenazi Wedding': 'Mariage ashkénaze',
            'A lively Ashkenazi wedding track built for the hora, the dance floor, and the moment the whole room jumps in together.': 'Une chanson de mariage ashkénaze entraînante, pensée pour la hora, la piste de danse et le moment où toute la salle se lève ensemble.',
            'Explore Wedding Songs →': 'Explorer les chansons de mariage →',
            'Chuppah': 'Houppa',
            'A softer chuppah song shaped for the ceremony itself, with a romantic feel that lets the moment breathe.': 'Une chanson plus douce pour la houppa, conçue pour la cérémonie avec une émotion romantique qui laisse respirer le moment.',
            'Planning a Bat Mitzvah, engagement, anniversary, or birthday? We create songs for those simchas too. Browse the celebration pages below for examples and package details.': 'Vous préparez une Bat Mitzvah, des fiançailles, un anniversaire de mariage ou un anniversaire ? Nous créons aussi des chansons pour ces simchas. Consultez les pages ci-dessous pour voir des exemples et les détails des forfaits.',
            'Songs for Every Simcha': 'Des chansons pour chaque simcha',
            'No matter the occasion, we\'ll create a custom song that captures your story.': 'Quelle que soit l’occasion, nous créons une chanson personnalisée qui raconte votre histoire.',
            'Weddings': 'Mariages',
            'Bar/Bat Mitzvahs': 'Bar/Bat Mitzvahs',
            'Anniversaries': 'Anniversaires',
            'Birthdays': 'Anniversaires de naissance',
            'Engagements': 'Fiançailles',
            'Henna Parties': 'Soirées henné',
            '4 Easy Steps': '4 étapes simples',
            'From your story to a finished simcha song in four simple steps. The song brief takes 5 minutes max.': 'De votre histoire à une chanson de simcha terminée en quatre étapes simples. Le brief prend 5 minutes maximum.',
            'Share Your Story': 'Partagez votre histoire',
            '5 minutes max': '5 minutes maximum',
            'Answer a few simple questions about the simcha, the people, the memories, and the moment you want to create.': 'Répondez à quelques questions simples sur la simcha, les personnes, les souvenirs et le moment que vous voulez créer.',
            'Choose Your Package': 'Choisissez votre forfait',
            'After the brief': 'Après le brief',
            'Pick Essential, Simcha Special, or L\'Dor V\'Dor once your celebration details are already captured.': 'Choisissez Essential, Simcha Special ou L’Dor V’Dor une fois les détails de votre célébration enregistrés.',
            'We Create the Song': 'Nous créons la chanson',
            'Custom lyrics and vocals': 'Paroles et voix personnalisées',
            'We turn your notes into a private song in the style and vocalist preference you selected.': 'Nous transformons vos notes en une chanson privée, dans le style et avec la voix que vous avez choisis.',
            'Receive Your Song': 'Recevez votre chanson',
            '48 hours or faster': '48 heures ou moins',
            'Your finished song arrives privately by email, with revisions included based on the package you choose.': 'Votre chanson terminée arrive en privé par e-mail, avec les révisions incluses selon le forfait choisi.',
            'Start My Song': 'Commencer ma chanson',
            'Takes 5 minutes max to complete': 'Prend 5 minutes maximum à compléter',
            'Every simcha deserves its own song. Start with the short song brief first, then choose the package that fits your celebration and timeline.': 'Chaque simcha mérite sa propre chanson. Commencez par le court brief, puis choisissez le forfait adapté à votre célébration et à votre délai.',
            'Essential': 'Essential',
            'Simple keepsake song': 'Chanson souvenir simple',
            '1 Custom Song': '1 chanson personnalisée',
            'MP3 Format': 'Format MP3',
            '1 Revision': '1 révision',
            '48-Hour Delivery': 'Livraison en 48 heures',
            'Email Support': 'Support par e-mail',
            'Start Your Brief': 'Commencer le brief',
            'Most Popular': 'Le plus populaire',
            'Simcha Special': 'Simcha Special',
            'Most popular for simchas': 'Le plus choisi pour les simchas',
            'MP3 + WAV Formats': 'Formats MP3 + WAV',
            '3 Revisions': '3 révisions',
            'Priority Support': 'Support prioritaire',
            'L\'Dor V\'Dor': 'L’Dor V’Dor',
            'Priority turnaround package': 'Forfait avec délai prioritaire',
            '5 Revisions': '5 révisions',
            '24-Hour Priority Delivery': 'Livraison prioritaire en 24 heures',
            'Dedicated Support': 'Support dédié',
            'Clear Next Step': 'Prochaine étape claire',
            'Start with the questionnaire so your story is captured before you choose the package and pay.': 'Commencez par le questionnaire afin que votre histoire soit capturée avant de choisir le forfait et de payer.',
            'Revisions Included': 'Révisions incluses',
            'Each package includes revisions, so you are not locked into the first draft if something needs adjusting.': 'Chaque forfait inclut des révisions, donc vous n’êtes pas limité au premier brouillon si quelque chose doit être ajusté.',
            'Your song and your story stay private. We do not reuse, resell, or publish customer songs.': 'Votre chanson et votre histoire restent privées. Nous ne réutilisons, revendons ni publions les chansons des clients.',
            'Everything you need to know about creating your custom song.': 'Tout ce qu’il faut savoir pour créer votre chanson personnalisée.',
            'How long does it take to receive my custom song?': 'Combien de temps faut-il pour recevoir ma chanson personnalisée ?',
            'Standard delivery is 48 hours for Essential and Simcha Special packages. Our L\'Dor V\'Dor package offers 24-hour priority delivery.': 'La livraison standard est de 48 heures pour les forfaits Essential et Simcha Special. Le forfait L’Dor V’Dor offre une livraison prioritaire en 24 heures.',
            'Can I choose the vocalist gender?': 'Puis-je choisir une voix masculine ou féminine ?',
            'Yes, you can select your preferred vocalist gender (male or female) to accommodate religious observances and personal preferences.': 'Oui, vous pouvez choisir une voix masculine ou féminine selon vos préférences et vos besoins religieux.',
            'Is my custom song private?': 'Ma chanson personnalisée est-elle privée ?',
            'Absolutely. Your song is created exclusively for you and is never shared, resold, or used anywhere else. Your privacy is always protected.': 'Absolument. Votre chanson est créée exclusivement pour vous et n’est jamais partagée, revendue ou utilisée ailleurs. Votre confidentialité est toujours protégée.',
            'What information do I need to provide?': 'Quelles informations dois-je fournir ?',
            'Share names, memories, inside jokes, and what makes your celebration special. The more details you provide, the more personalized your song will be.': 'Partagez les noms, souvenirs, anecdotes et ce qui rend votre célébration spéciale. Plus vous donnez de détails, plus la chanson sera personnelle.',
            'What music styles are available?': 'Quels styles de musique sont disponibles ?',
            'We create songs in many styles including pop, acoustic, oriental, folk, ballad, and more. Let us know your preference and we\'ll match your vision.': 'Nous créons des chansons dans de nombreux styles : pop, acoustique, oriental, folk, ballade et plus encore. Dites-nous votre préférence et nous suivrons votre vision.',
            'Can I request revisions?': 'Puis-je demander des révisions ?',
            'Yes! Essential includes 1 revision, Simcha Special includes 3 revisions, and L\'Dor V\'Dor includes 5 revisions to ensure your song is perfect.': 'Oui. Essential inclut 1 révision, Simcha Special en inclut 3, et L’Dor V’Dor en inclut 5 pour que votre chanson soit parfaite.',
            'Do I pay before or after the questionnaire?': 'Dois-je payer avant ou après le questionnaire ?',
            'You start with the questionnaire first so we can understand the simcha, timeline, style, names, and vocalist preference. After that, you choose your package and complete payment.': 'Vous commencez par le questionnaire afin que nous comprenions la simcha, le délai, le style, les noms et la voix souhaitée. Ensuite, vous choisissez votre forfait et finalisez le paiement.',
            'Will it sound cheesy or generic?': 'Est-ce que cela sonnera banal ou trop kitsch ?',
            'The best songs come from specific details, not generic lines. We use your real memories, family references, and celebration context so the song feels personal and polished.': 'Les meilleures chansons viennent de détails précis, pas de phrases génériques. Nous utilisons vos vrais souvenirs, références familiales et contexte de célébration pour créer une chanson personnelle et soignée.',
            'Can you handle Hebrew names and Jewish details?': 'Pouvez-vous gérer les noms hébreux et les détails juifs ?',
            'Yes. Share pronunciation notes, Hebrew names, family traditions, and any observance needs in the questionnaire so the song fits your celebration respectfully.': 'Oui. Ajoutez les notes de prononciation, noms hébreux, traditions familiales et besoins religieux dans le questionnaire afin que la chanson respecte votre célébration.',
            'Turning your stories into songs, one simcha at a time.': 'Nous transformons vos histoires en chansons, une simcha à la fois.',
            'Songs For': 'Chansons pour',
            'Your Privacy, Guaranteed': 'Votre confidentialité, garantie',
            'Your custom song is created exclusively for you. We never share, resell, or use your song or personal stories anywhere else. Your celebration, your music, your privacy—always protected.': 'Votre chanson personnalisée est créée exclusivement pour vous. Nous ne partageons, revendons ni utilisons votre chanson ou vos histoires personnelles ailleurs. Votre célébration, votre musique, votre confidentialité, toujours protégées.'
        },
        es: {
            "Still Planning Your Celebration Music?": "¿Sigues preparando la música de tu celebración?",
            "Find song ideas, listening links, and practical ways to make the music fit your celebration.": "Encuentra ideas de canciones, enlaces para escuchar y consejos para adaptar la música a tu celebración.",
            "Jewish Wedding First-Dance Songs": "Canciones para el primer baile de una boda judía",
            "Compare song ideas and prepare your first-dance handoff for the DJ.": "Compara ideas de canciones y prepara las indicaciones para tu DJ.",
            "Explore first-dance ideas →": "Explorar ideas para el primer baile →",
            "Bar & Bat Mitzvah Montage Songs": "Canciones para montajes de Bar y Bat Mitzvá",
            "Plan the music for family memories, friendships, and the final celebration.": "Planifica la música para los recuerdos familiares, las amistades y la celebración final.",
            "Plan your montage soundtrack →": "Planificar la banda sonora del montaje →",
            "Henna Party Song Ideas": "Ideas de canciones para una fiesta de henna",
            "Choose music for the entrance, ceremony, family moments, and dancing.": "Elige música para la entrada, la ceremonia, los momentos familiares y el baile.",
            "Explore henna music ideas →": "Explorar ideas de música para la henna →",
            'Listen': 'Escuchar',
            'How It Works': 'Cómo funciona',
            'Pricing': 'Paquetes',
            'Blog': 'Blog',
            'Contact': 'Contacto',
            'Start Your Song': 'Comenzar mi canción',
            'A Custom Song for the Simcha They\'ll Never Forget': 'Una canción personalizada para una simcha inolvidable',
            'Share the names, memories, Hebrew details, and family moments that matter. We turn them into a private, studio-quality song for your wedding, Bar/Bat Mitzvah, henna, or milestone celebration.': 'Comparte los nombres, recuerdos, detalles en hebreo y momentos familiares que importan. Los convertimos en una canción privada con calidad de estudio para tu boda, Bar/Bat Mitzvah, henna o celebración especial.',
            'Start My Simcha Song': 'Comenzar mi canción de simcha',
            'Studio-Quality': 'Calidad de estudio',
            'Professionally produced songs that feel celebration-ready.': 'Canciones producidas profesionalmente, listas para tu celebración.',
            '48-Hour Delivery': 'Entrega en 48 horas',
            'Fast turnaround, with a 24-hour priority option when timing is tight.': 'Entrega rápida, con opción prioritaria de 24 horas cuando el tiempo es limitado.',
            'Vocalist Choice': 'Elección de voz',
            'Choose a male or female vocalist to fit your family and observance.': 'Elige una voz masculina o femenina según tu familia y tus necesidades religiosas.',
            'Private by Default': 'Privado por defecto',
            'Your story and your song stay yours alone.': 'Tu historia y tu canción son solo tuyas.',
            'Listen by Celebration': 'Escucha por celebración',
            'Sample the range of moments we write for, from the chuppah to the party entrance. Each song is built around the family, the milestone, and the story behind it.': 'Escucha algunos de los momentos para los que escribimos, desde la jupá hasta la entrada a la fiesta. Cada canción se construye alrededor de la familia, el hito y la historia detrás.',
            'The Cohen Wedding Henna': 'La henna de boda de los Cohen',
            'Henna': 'Henna',
            '"A celebration of our Miami love story that had everyone at the henna dancing and singing along. It captured our spirits perfectly."': '“Una celebración de nuestra historia de amor en Miami que hizo que todos bailaran y cantaran en la henna. Capturó nuestra energía perfectamente.”',
            'Explore Henna Songs →': 'Explorar canciones de henna →',
            'Ashkenazi Wedding': 'Boda ashkenazí',
            'A lively Ashkenazi wedding track built for the hora, the dance floor, and the moment the whole room jumps in together.': 'Una canción alegre de boda ashkenazí creada para la hora, la pista de baile y ese momento en que todo el salón se une.',
            'Explore Wedding Songs →': 'Explorar canciones de boda →',
            'Chuppah': 'Jupá',
            'A softer chuppah song shaped for the ceremony itself, with a romantic feel that lets the moment breathe.': 'Una canción más suave para la jupá, creada para la ceremonia con un tono romántico que deja respirar el momento.',
            'Planning a Bat Mitzvah, engagement, anniversary, or birthday? We create songs for those simchas too. Browse the celebration pages below for examples and package details.': '¿Estás planeando una Bat Mitzvah, compromiso, aniversario o cumpleaños? También creamos canciones para esas simchas. Explora las páginas de celebración para ver ejemplos y detalles de los paquetes.',
            'Songs for Every Simcha': 'Canciones para cada simcha',
            'No matter the occasion, we\'ll create a custom song that captures your story.': 'Sea cual sea la ocasión, crearemos una canción personalizada que capture tu historia.',
            'Weddings': 'Bodas',
            'Bar/Bat Mitzvahs': 'Bar/Bat Mitzvahs',
            'Anniversaries': 'Aniversarios',
            'Birthdays': 'Cumpleaños',
            'Engagements': 'Compromisos',
            'Henna Parties': 'Fiestas de henna',
            '4 Easy Steps': '4 pasos sencillos',
            'From your story to a finished simcha song in four simple steps. The song brief takes 5 minutes max.': 'De tu historia a una canción terminada para tu simcha en cuatro pasos sencillos. El formulario toma 5 minutos como máximo.',
            'Share Your Story': 'Comparte tu historia',
            '5 minutes max': '5 minutos máximo',
            'Answer a few simple questions about the simcha, the people, the memories, and the moment you want to create.': 'Responde algunas preguntas sencillas sobre la simcha, las personas, los recuerdos y el momento que quieres crear.',
            'Choose Your Package': 'Elige tu paquete',
            'After the brief': 'Después del formulario',
            'Pick Essential, Simcha Special, or L\'Dor V\'Dor once your celebration details are already captured.': 'Elige Essential, Simcha Special o L’Dor V’Dor después de guardar los detalles de tu celebración.',
            'We Create the Song': 'Creamos la canción',
            'Custom lyrics and vocals': 'Letra y voces personalizadas',
            'We turn your notes into a private song in the style and vocalist preference you selected.': 'Convertimos tus notas en una canción privada con el estilo y la voz que elegiste.',
            'Receive Your Song': 'Recibe tu canción',
            '48 hours or faster': '48 horas o menos',
            'Your finished song arrives privately by email, with revisions included based on the package you choose.': 'Tu canción terminada llega de forma privada por email, con revisiones incluidas según el paquete que elijas.',
            'Start My Song': 'Comenzar mi canción',
            'Takes 5 minutes max to complete': 'Toma 5 minutos como máximo',
            'Every simcha deserves its own song. Start with the short song brief first, then choose the package that fits your celebration and timeline.': 'Cada simcha merece su propia canción. Empieza con el breve formulario y luego elige el paquete que mejor se ajuste a tu celebración y fecha.',
            'Essential': 'Essential',
            'Simple keepsake song': 'Canción recuerdo sencilla',
            '1 Custom Song': '1 canción personalizada',
            'MP3 Format': 'Formato MP3',
            '1 Revision': '1 revisión',
            '48-Hour Delivery': 'Entrega en 48 horas',
            'Email Support': 'Soporte por email',
            'Start Your Brief': 'Comenzar el formulario',
            'Most Popular': 'Más popular',
            'Simcha Special': 'Simcha Special',
            'Most popular for simchas': 'El más elegido para simchas',
            'MP3 + WAV Formats': 'Formatos MP3 + WAV',
            '3 Revisions': '3 revisiones',
            'Priority Support': 'Soporte prioritario',
            'L\'Dor V\'Dor': 'L’Dor V’Dor',
            'Priority turnaround package': 'Paquete con entrega prioritaria',
            '5 Revisions': '5 revisiones',
            '24-Hour Priority Delivery': 'Entrega prioritaria en 24 horas',
            'Dedicated Support': 'Soporte dedicado',
            'Clear Next Step': 'Siguiente paso claro',
            'Start with the questionnaire so your story is captured before you choose the package and pay.': 'Empieza con el cuestionario para que tu historia quede guardada antes de elegir el paquete y pagar.',
            'Revisions Included': 'Revisiones incluidas',
            'Each package includes revisions, so you are not locked into the first draft if something needs adjusting.': 'Cada paquete incluye revisiones, así que no quedas limitado al primer borrador si algo necesita ajustes.',
            'Your song and your story stay private. We do not reuse, resell, or publish customer songs.': 'Tu canción y tu historia se mantienen privadas. No reutilizamos, revendemos ni publicamos canciones de clientes.',
            'Everything you need to know about creating your custom song.': 'Todo lo que necesitas saber para crear tu canción personalizada.',
            'How long does it take to receive my custom song?': '¿Cuánto tarda recibir mi canción personalizada?',
            'Standard delivery is 48 hours for Essential and Simcha Special packages. Our L\'Dor V\'Dor package offers 24-hour priority delivery.': 'La entrega estándar es de 48 horas para Essential y Simcha Special. El paquete L’Dor V’Dor ofrece entrega prioritaria en 24 horas.',
            'Can I choose the vocalist gender?': '¿Puedo elegir voz masculina o femenina?',
            'Yes, you can select your preferred vocalist gender (male or female) to accommodate religious observances and personal preferences.': 'Sí, puedes elegir una voz masculina o femenina según tus preferencias y necesidades religiosas.',
            'Is my custom song private?': '¿Mi canción personalizada es privada?',
            'Absolutely. Your song is created exclusively for you and is never shared, resold, or used anywhere else. Your privacy is always protected.': 'Sí. Tu canción se crea exclusivamente para ti y nunca se comparte, revende ni usa en otro lugar. Tu privacidad siempre está protegida.',
            'What information do I need to provide?': '¿Qué información debo dar?',
            'Share names, memories, inside jokes, and what makes your celebration special. The more details you provide, the more personalized your song will be.': 'Comparte nombres, recuerdos, bromas familiares y lo que hace especial tu celebración. Cuantos más detalles des, más personalizada será la canción.',
            'What music styles are available?': '¿Qué estilos musicales están disponibles?',
            'We create songs in many styles including pop, acoustic, oriental, folk, ballad, and more. Let us know your preference and we\'ll match your vision.': 'Creamos canciones en muchos estilos, incluyendo pop, acústico, oriental, folk, balada y más. Cuéntanos tu preferencia y seguiremos tu visión.',
            'Can I request revisions?': '¿Puedo pedir revisiones?',
            'Yes! Essential includes 1 revision, Simcha Special includes 3 revisions, and L\'Dor V\'Dor includes 5 revisions to ensure your song is perfect.': 'Sí. Essential incluye 1 revisión, Simcha Special incluye 3 y L’Dor V’Dor incluye 5 para que tu canción quede perfecta.',
            'Do I pay before or after the questionnaire?': '¿Pago antes o después del cuestionario?',
            'You start with the questionnaire first so we can understand the simcha, timeline, style, names, and vocalist preference. After that, you choose your package and complete payment.': 'Primero completas el cuestionario para que entendamos la simcha, la fecha, el estilo, los nombres y la voz preferida. Después eliges tu paquete y completas el pago.',
            'Will it sound cheesy or generic?': '¿Sonará cursi o genérica?',
            'The best songs come from specific details, not generic lines. We use your real memories, family references, and celebration context so the song feels personal and polished.': 'Las mejores canciones nacen de detalles específicos, no de frases genéricas. Usamos tus recuerdos reales, referencias familiares y el contexto de la celebración para que la canción se sienta personal y pulida.',
            'Can you handle Hebrew names and Jewish details?': '¿Pueden manejar nombres hebreos y detalles judíos?',
            'Yes. Share pronunciation notes, Hebrew names, family traditions, and any observance needs in the questionnaire so the song fits your celebration respectfully.': 'Sí. Comparte notas de pronunciación, nombres hebreos, tradiciones familiares y cualquier necesidad religiosa en el cuestionario para que la canción se adapte con respeto a tu celebración.',
            'Turning your stories into songs, one simcha at a time.': 'Convertimos tus historias en canciones, una simcha a la vez.',
            'Songs For': 'Canciones para',
            'Your Privacy, Guaranteed': 'Tu privacidad, garantizada',
            'Your custom song is created exclusively for you. We never share, resell, or use your song or personal stories anywhere else. Your celebration, your music, your privacy—always protected.': 'Tu canción personalizada se crea exclusivamente para ti. Nunca compartimos, revendemos ni usamos tu canción o tus historias personales en otro lugar. Tu celebración, tu música y tu privacidad siempre están protegidas.'
        },
        he: {
            "Still Planning Your Celebration Music?": "עדיין מתכננים את המוזיקה לשמחה שלכם?",
            "Find song ideas, listening links, and practical ways to make the music fit your celebration.": "גלו רעיונות לשירים, קישורים להאזנה ועצות להתאמת המוזיקה לחגיגה שלכם.",
            "Jewish Wedding First-Dance Songs": "שירים לריקוד הראשון בחתונה יהודית",
            "Compare song ideas and prepare your first-dance handoff for the DJ.": "השוו רעיונות לשירים והכינו הנחיות לתקליטן לקראת הריקוד הראשון.",
            "Explore first-dance ideas →": "גלו רעיונות לריקוד הראשון ←",
            "Bar & Bat Mitzvah Montage Songs": "שירים למצגת בר ובת מצווה",
            "Plan the music for family memories, friendships, and the final celebration.": "תכננו את המוזיקה לזיכרונות משפחתיים, לחברויות ולחגיגה שבסיום.",
            "Plan your montage soundtrack →": "תכננו את פס הקול למצגת ←",
            "Henna Party Song Ideas": "רעיונות לשירים למסיבת חינה",
            "Choose music for the entrance, ceremony, family moments, and dancing.": "בחרו מוזיקה לכניסה, לטקס, לרגעים המשפחתיים ולריקודים.",
            "Explore henna music ideas →": "גלו רעיונות למוזיקה לחינה ←",
            'Listen': 'האזנה',
            'How It Works': 'איך זה עובד',
            'Pricing': 'חבילות',
            'Blog': 'בלוג',
            'Contact': 'יצירת קשר',
            'Start Your Song': 'התחילו את השיר',
            'A Custom Song for the Simcha They\'ll Never Forget': 'שיר אישי לשמחה שלא ישכחו',
            'Share the names, memories, Hebrew details, and family moments that matter. We turn them into a private, studio-quality song for your wedding, Bar/Bat Mitzvah, henna, or milestone celebration.': 'שתפו שמות, זיכרונות, פרטים בעברית ורגעים משפחתיים חשובים. אנחנו הופכים אותם לשיר פרטי באיכות אולפן לחתונה, בר/בת מצווה, חינה או כל שמחה משמעותית.',
            'Start My Simcha Song': 'התחילו את שיר השמחה שלי',
            'Studio-Quality': 'איכות אולפן',
            'Professionally produced songs that feel celebration-ready.': 'שירים בהפקה מקצועית שמוכנים לרגע החגיגה.',
            '48-Hour Delivery': 'משלוח תוך 48 שעות',
            'Fast turnaround, with a 24-hour priority option when timing is tight.': 'זמן הכנה מהיר, עם אפשרות עדיפות של 24 שעות כשיש לחץ זמן.',
            'Vocalist Choice': 'בחירת קול',
            'Choose a male or female vocalist to fit your family and observance.': 'בחרו קול גברי או נשי לפי המשפחה והצרכים ההלכתיים שלכם.',
            'Private by Default': 'פרטי כברירת מחדל',
            'Your story and your song stay yours alone.': 'הסיפור והשיר שלכם נשארים רק שלכם.',
            'Listen by Celebration': 'האזינו לפי סוג שמחה',
            'Sample the range of moments we write for, from the chuppah to the party entrance. Each song is built around the family, the milestone, and the story behind it.': 'האזינו למגוון הרגעים שאנחנו כותבים עבורם, מהחופה ועד כניסה לאולם. כל שיר נבנה סביב המשפחה, אבן הדרך והסיפור שמאחוריה.',
            'The Cohen Wedding Henna': 'חינת החתונה של משפחת כהן',
            'Henna': 'חינה',
            '"A celebration of our Miami love story that had everyone at the henna dancing and singing along. It captured our spirits perfectly."': '"חגיגה של סיפור האהבה שלנו במיאמי שגרמה לכולם בחינה לרקוד ולשיר יחד. זה תפס את האופי שלנו בצורה מושלמת."',
            'Explore Henna Songs →': 'לשירי חינה →',
            'Ashkenazi Wedding': 'חתונה אשכנזית',
            'A lively Ashkenazi wedding track built for the hora, the dance floor, and the moment the whole room jumps in together.': 'שיר חתונה אשכנזי קצבי שנבנה להורה, לרחבה ולרגע שבו כל האולם מצטרף יחד.',
            'Explore Wedding Songs →': 'לשירי חתונה →',
            'Chuppah': 'חופה',
            'A softer chuppah song shaped for the ceremony itself, with a romantic feel that lets the moment breathe.': 'שיר חופה עדין יותר, מותאם לטקס עצמו עם תחושה רומנטית שנותנת לרגע לנשום.',
            'Planning a Bat Mitzvah, engagement, anniversary, or birthday? We create songs for those simchas too. Browse the celebration pages below for examples and package details.': 'מתכננים בת מצווה, אירוסין, יום נישואין או יום הולדת? אנחנו יוצרים שירים גם לשמחות האלה. עברו לעמודי החגיגות למטה לדוגמאות ופרטי חבילות.',
            'Songs for Every Simcha': 'שירים לכל שמחה',
            'No matter the occasion, we\'ll create a custom song that captures your story.': 'לא משנה מה האירוע, ניצור שיר אישי שתופס את הסיפור שלכם.',
            'Weddings': 'חתונות',
            'Bar/Bat Mitzvahs': 'בר/בת מצווה',
            'Anniversaries': 'ימי נישואין',
            'Birthdays': 'ימי הולדת',
            'Engagements': 'אירוסין',
            'Henna Parties': 'חינות',
            '4 Easy Steps': '4 שלבים פשוטים',
            'From your story to a finished simcha song in four simple steps. The song brief takes 5 minutes max.': 'מהסיפור שלכם לשיר שמחה מוכן בארבעה שלבים פשוטים. מילוי הבריף לוקח עד 5 דקות.',
            'Share Your Story': 'שתפו את הסיפור',
            '5 minutes max': 'עד 5 דקות',
            'Answer a few simple questions about the simcha, the people, the memories, and the moment you want to create.': 'ענו על כמה שאלות פשוטות על השמחה, האנשים, הזיכרונות והרגע שתרצו ליצור.',
            'Choose Your Package': 'בחרו חבילה',
            'After the brief': 'אחרי הבריף',
            'Pick Essential, Simcha Special, or L\'Dor V\'Dor once your celebration details are already captured.': 'בחרו Essential, Simcha Special או L’Dor V’Dor אחרי שפרטי השמחה כבר נשמרו.',
            'We Create the Song': 'אנחנו יוצרים את השיר',
            'Custom lyrics and vocals': 'מילים וקול בהתאמה אישית',
            'We turn your notes into a private song in the style and vocalist preference you selected.': 'אנחנו הופכים את ההערות שלכם לשיר פרטי בסגנון ובקול שבחרתם.',
            'Receive Your Song': 'קבלו את השיר',
            '48 hours or faster': '48 שעות או פחות',
            'Your finished song arrives privately by email, with revisions included based on the package you choose.': 'השיר המוכן נשלח אליכם בפרטיות במייל, עם תיקונים כלולים לפי החבילה שתבחרו.',
            'Start My Song': 'התחילו את השיר שלי',
            'Takes 5 minutes max to complete': 'לוקח עד 5 דקות להשלים',
            'Every simcha deserves its own song. Start with the short song brief first, then choose the package that fits your celebration and timeline.': 'לכל שמחה מגיע שיר משלה. התחילו בבריף קצר, ואז בחרו את החבילה שמתאימה לחגיגה וללוח הזמנים שלכם.',
            'Essential': 'Essential',
            'Simple keepsake song': 'שיר מזכרת פשוט',
            '1 Custom Song': 'שיר אישי אחד',
            'MP3 Format': 'פורמט MP3',
            '1 Revision': 'תיקון אחד',
            '48-Hour Delivery': 'משלוח תוך 48 שעות',
            'Email Support': 'תמיכה במייל',
            'Start Your Brief': 'התחילו את הבריף',
            'Most Popular': 'הכי פופולרי',
            'Simcha Special': 'Simcha Special',
            'Most popular for simchas': 'הבחירה הפופולרית לשמחות',
            'MP3 + WAV Formats': 'פורמטים MP3 + WAV',
            '3 Revisions': '3 תיקונים',
            'Priority Support': 'תמיכה בעדיפות',
            'L\'Dor V\'Dor': 'L’Dor V’Dor',
            'Priority turnaround package': 'חבילת עדיפות מהירה',
            '5 Revisions': '5 תיקונים',
            '24-Hour Priority Delivery': 'משלוח עדיפות תוך 24 שעות',
            'Dedicated Support': 'תמיכה ייעודית',
            'Clear Next Step': 'השלב הבא ברור',
            'Start with the questionnaire so your story is captured before you choose the package and pay.': 'מתחילים בשאלון כדי שהסיפור שלכם יישמר לפני בחירת החבילה והתשלום.',
            'Revisions Included': 'תיקונים כלולים',
            'Each package includes revisions, so you are not locked into the first draft if something needs adjusting.': 'כל חבילה כוללת תיקונים, כך שאתם לא נשארים עם הטיוטה הראשונה אם צריך לשנות משהו.',
            'Your song and your story stay private. We do not reuse, resell, or publish customer songs.': 'השיר והסיפור שלכם נשארים פרטיים. אנחנו לא עושים שימוש חוזר, מוכרים או מפרסמים שירי לקוחות.',
            'Everything you need to know about creating your custom song.': 'כל מה שצריך לדעת על יצירת השיר האישי שלכם.',
            'How long does it take to receive my custom song?': 'כמה זמן לוקח לקבל את השיר האישי?',
            'Standard delivery is 48 hours for Essential and Simcha Special packages. Our L\'Dor V\'Dor package offers 24-hour priority delivery.': 'המשלוח הסטנדרטי הוא 48 שעות לחבילות Essential ו-Simcha Special. חבילת L’Dor V’Dor כוללת משלוח עדיפות תוך 24 שעות.',
            'Can I choose the vocalist gender?': 'אפשר לבחור קול גברי או נשי?',
            'Yes, you can select your preferred vocalist gender (male or female) to accommodate religious observances and personal preferences.': 'כן, אפשר לבחור קול גברי או נשי לפי העדפה אישית וצרכים דתיים.',
            'Is my custom song private?': 'האם השיר האישי שלי פרטי?',
            'Absolutely. Your song is created exclusively for you and is never shared, resold, or used anywhere else. Your privacy is always protected.': 'בהחלט. השיר נוצר במיוחד עבורכם בלבד ולא משותף, נמכר או משמש במקום אחר. הפרטיות שלכם תמיד מוגנת.',
            'What information do I need to provide?': 'איזה מידע צריך לספק?',
            'Share names, memories, inside jokes, and what makes your celebration special. The more details you provide, the more personalized your song will be.': 'שתפו שמות, זיכרונות, בדיחות משפחתיות ומה שהופך את השמחה למיוחדת. ככל שתתנו יותר פרטים, השיר יהיה אישי יותר.',
            'What music styles are available?': 'אילו סגנונות מוזיקה זמינים?',
            'We create songs in many styles including pop, acoustic, oriental, folk, ballad, and more. Let us know your preference and we\'ll match your vision.': 'אנחנו יוצרים שירים בסגנונות רבים, כולל פופ, אקוסטי, מזרחי, פולק, בלדה ועוד. ספרו לנו מה אתם מעדיפים ונתאים את השיר לחזון שלכם.',
            'Can I request revisions?': 'אפשר לבקש תיקונים?',
            'Yes! Essential includes 1 revision, Simcha Special includes 3 revisions, and L\'Dor V\'Dor includes 5 revisions to ensure your song is perfect.': 'כן. Essential כוללת תיקון אחד, Simcha Special כוללת 3 תיקונים, ו-L’Dor V’Dor כוללת 5 תיקונים כדי שהשיר יהיה מדויק.',
            'Do I pay before or after the questionnaire?': 'משלמים לפני או אחרי השאלון?',
            'You start with the questionnaire first so we can understand the simcha, timeline, style, names, and vocalist preference. After that, you choose your package and complete payment.': 'מתחילים קודם בשאלון כדי שנבין את השמחה, הדדליין, הסגנון, השמות והעדפת הקול. לאחר מכן בוחרים חבילה ומשלימים תשלום.',
            'Will it sound cheesy or generic?': 'זה יישמע קיטשי או גנרי?',
            'The best songs come from specific details, not generic lines. We use your real memories, family references, and celebration context so the song feels personal and polished.': 'השירים הטובים ביותר מגיעים מפרטים אמיתיים, לא ממשפטים גנריים. אנחנו משתמשים בזיכרונות, רמזים משפחתיים והקשר של השמחה כדי ליצור שיר אישי ומלוטש.',
            'Can you handle Hebrew names and Jewish details?': 'אפשר לשלב שמות עבריים ופרטים יהודיים?',
            'Yes. Share pronunciation notes, Hebrew names, family traditions, and any observance needs in the questionnaire so the song fits your celebration respectfully.': 'כן. שתפו הערות הגייה, שמות עבריים, מסורות משפחתיות וכל צורך דתי בשאלון כדי שהשיר יתאים לשמחה בכבוד.',
            'Turning your stories into songs, one simcha at a time.': 'הופכים סיפורים לשירים, שמחה אחת בכל פעם.',
            'Songs For': 'שירים עבור',
            'Your Privacy, Guaranteed': 'הפרטיות שלכם מובטחת',
            'Your custom song is created exclusively for you. We never share, resell, or use your song or personal stories anywhere else. Your celebration, your music, your privacy—always protected.': 'השיר האישי שלכם נוצר עבורכם בלבד. אנחנו לא משתפים, מוכרים או משתמשים בשיר או בסיפורים האישיים שלכם בשום מקום אחר. השמחה שלכם, המוזיקה שלכם והפרטיות שלכם תמיד מוגנות.'
        }
    };

    // New homepage copy; keep language changes out of English service pages.
    const updatedCopy = [
        ["Songs for Every", "Des chansons pour chaque", "Canciones para cada", "שירים לכל"],
        ["Simcha", "Simcha", "Simjá", "שמחה"],
        ["Choose a celebration to explore song ideas.", "Choisissez une fête pour trouver des idées de chansons.", "Elige una celebración para descubrir ideas de canciones.", "בחרו שמחה כדי לגלות רעיונות לשירים."],
        ["Wedding ceremony", "Cérémonie de mariage", "Ceremonia de boda", "טקס החופה"],
        ["Wedding reception", "Soirée de mariage", "Fiesta de boda", "מסיבת החתונה"],
        ["Mitzvah montage", "Montage de mitsva", "Montaje de mitzvá", "מצגת מצווה"],
        ["Mitzvah entrance", "Entrée de mitsva", "Entrada de mitzvá", "כניסת מצווה"],
        ["Shir HaShirim follows the slow walk to the chuppah, from the first step down the aisle to the moment the couple stands together.", "Pour leur marche vers la houppa, les mariés ont choisi le Cantique des Cantiques. Les dernières notes les réunissent.", "Shir HaShirim acompaña a la pareja desde el primer paso por el pasillo hasta el momento de reunirse bajo la jupá.", "שיר השירים מלווה את בני הזוג מהצעד הראשון בשביל ועד לרגע שבו הם עומדים יחד מתחת לחופה."],
        ["Mendi and Rivka’s song is for the hora, when the newlyweds take center stage and their friends pull one more person into the circle.", "La hora de Mendi et Rivka réunit les mariés au centre. Autour d’eux, les amis agrandissent le cercle, main dans la main.", "En la hora de Mendi y Rivka, los novios bailan en el centro y sus amigos abren el círculo para que entre uno más.", "בהורה של מנדי ורבקה הזוג רוקד במרכז, והחברים מפנים מקום לעוד יד במעגל."],
        ["The Cohens turned their Miami love story into a song for their henna. By the chorus, the whole family was singing along.", "Pour leur henné, les Cohen ont mis en chanson leur histoire d’amour à Miami. Au refrain, toute la famille chantait.", "Para su henna, los Cohen convirtieron su historia de amor en Miami en una canción que toda la familia cantó a coro.", "בני הזוג כהן הפכו את סיפור האהבה שלהם במיאמי לשיר לחינה. בפזמון כל המשפחה הצטרפה."],
        ["Ari forgets the tune of his Torah reading. Then Grandpa taps twice on the bench, just like he did at the kitchen table.", "Ari oublie la mélodie de sa paracha. Son grand-père tape deux fois sur le banc, comme à la table de la cuisine.", "Ari olvida la melodía de su lectura de la Torá. Su abuelo da dos golpecitos en el banco, como en la mesa de la cocina.", "ארי שוכח את המנגינה של הפרשה. סבא מקיש פעמיים על הספסל, בדיוק כמו ליד השולחן במטבח."],
        ["Sara kept her song in a blue notebook. At her bat mitzvah, her little sister sings the first line from the front row.", "Sara cachait sa chanson dans un cahier bleu. À sa bat mitsva, sa petite sœur chante la première phrase au premier rang.", "Sara guardaba su canción en un cuaderno azul. En su bat mitzvá, su hermanita canta el primer verso desde la primera fila.", "שרה שמרה את השיר במחברת כחולה. בבת המצווה שלה אחותה הקטנה שרה את השורה הראשונה מהקהל."],
        ["Yonel and Raquel met under a yellow umbrella in Haifa. On a sunny day at the beach, he opens it again. Inside is a ring.", "Yonel et Raquel se sont rencontrés sous un parapluie jaune à Haïfa. Un jour de soleil, il l’ouvre sur la plage. Une bague les attend.", "Yonel y Raquel se conocieron bajo un paraguas amarillo en Haifa. Un día de sol, él lo abre en la playa. Dentro hay un anillo.", "יונל ורקל הכירו מתחת למטרייה צהובה בחיפה. ביום שמש בחוף יונל פותח אותה שוב. בפנים מחכה טבעת."],
        ["Create a song like this", "Créer ma chanson", "Crear una canción así", "יצירת שיר כזה"],
        ["View lyrics", "Voir les paroles", "Ver letra", "מילות השיר"],
        ["Celebrations", "Célébrations", "Celebraciones", "שמחות"],
        ["All celebrations", "Toutes les fêtes", "Todas las celebraciones", "כל השמחות"],
        ["Chuppah songs", "Sous la houppa", "Para la jupá", "שירי חופה"],
        ["Wedding dance songs", "Danses de mariage", "Bailes de boda", "שירי ריקודים לחתונה"],
        ["Wedding dances", "Danses de mariage", "Bailes de boda", "ריקודי חתונה"],
        ["Henna songs", "Chansons de henné", "Para la henna", "שירים לחינה"],
        ["Bar Mitzvah songs", "Chansons de bar mitsva", "Para bar mitzvá", "שירי בר מצווה"],
        ["Bat Mitzvah songs", "Chansons de bat mitsva", "Para bat mitzvá", "שירי בת מצווה"],
        ["Engagement songs", "Chansons de fiançailles", "Para compromisos", "שירי אירוסין"],
        ["Close lyrics", "Fermer les paroles", "Cerrar letra", "סגירת המילים"],

        ["More occasions", "Autres occasions", "Más ocasiones", "אירועים נוספים"],
        ["Gifts and orders", "Cadeaux et commandes", "Regalos y pedidos", "מתנות והזמנות"],
        ["Give a song voucher", "Offrir un bon cadeau", "Regalar un vale para una canción", "שובר מתנה לשיר"],
        ["Find your order", "Retrouver votre commande", "Busca tu pedido", "איתור ההזמנה"],
        ["Compare song services", "Comparer les services", "Comparar servicios", "השוואת שירותים"],
        ["Your story,", "Votre histoire,", "Tu historia,", "הסיפור שלכם,"],
        ["Custom Jewish songs", "Chansons juives sur mesure", "Canciones judías a medida", "שירים יהודיים בהתאמה אישית"],
        ["A one-of-a-kind song for your Jewish wedding, Bar or Bat Mitzvah, or any simcha close to your heart.", "Une chanson unique pour votre mariage juif, une Bar ou Bat Mitsva ou toute autre sim’ha.", "Una canción única para tu boda judía, Bar o Bat Mitzvá o cualquier otra simjá.", "שיר ייחודי לחתונה, לבר או לבת מצווה או לכל שמחה שקרובה ללבכם."],
        ["Create my song", "Créer ma chanson", "Crear mi canción", "יצירת השיר שלי"],
        ["Hear samples", "Écouter", "Escuchar", "האזנה לדוגמאות"],
        ["The listening room", "Le salon d’écoute", "Sala de escucha", "חדר ההאזנה"],
        ["Full recordings ↓", "Titres complets ↓", "Temas completos ↓", "הקלטות מלאות ↓"],
        ["Scroll to explore", "Faire défiler", "Desliza para explorar", "גלילה להמשך"],
        ["Samples", "Extraits", "Muestras", "דוגמאות"],
        ["FAQ", "FAQ", "Preguntas", "שאלות"],
        ["Frequently Asked", "Questions", "Preguntas", "שאלות"],
        ["Questions", "fréquentes", "frecuentes", "נפוצות"],
        ["Still have a question?", "Encore une question ?", "¿Tienes otra pregunta?", "יש לכם עוד שאלה?"],
        ["Ask the studio", "Écrire au studio", "Escribe al estudio", "כתבו לנו"],
        ["Wedding dance", "Danse de mariage", "Baile de boda", "ריקוד חתונה"],
        ["Chuppah", "Houppa", "Jupá", "חופה"],
        ["Henna", "Henné", "Henna", "חינה"],
        ["Engagement", "Fiançailles", "Compromiso", "אירוסין"],
        ["Free 30-second sample", "Extrait gratuit de 30 secondes", "Muestra gratuita de 30 segundos", "דוגמה חינם של 30 שניות"],
        ["Studio policies", "Conditions du studio", "Políticas del estudio", "מדיניות הסטודיו"],
        ["Privacy policy", "Confidentialité", "Privacidad", "פרטיות"],
        ["Terms of service", "Conditions d’utilisation", "Condiciones de servicio", "תנאי שימוש"],
        ["Refunds and revisions", "Remboursements et retouches", "Reembolsos y revisiones", "החזרים ותיקונים"],
        ["Allow optional Google Analytics cookies", "Autoriser les cookies facultatifs de Google Analytics", "Permitir cookies opcionales de Google Analytics", "אישור עוגיות אופציונליות של Google Analytics"],
        ["Help us measure visits and sample plays. Change this choice here anytime.", "Aidez-nous à compter les visites et les écoutes. Vous pouvez modifier ce choix ici à tout moment.", "Ayúdanos a contar las visitas y reproducciones. Puedes cambiar esta opción aquí cuando quieras.", "עזרו לנו למדוד ביקורים והאזנות. אפשר לשנות את ההעדפה כאן בכל עת."],
        ["Approve lyrics and pronunciation before recording.","Validez les paroles et la prononciation avant l’enregistrement.","Aprueba la letra y la pronunciación antes de grabar.","אשרו את המילים וההגייה לפני ההקלטה."],
        ["14-day guarantee","Garantie de 14 jours","Garantía de 14 días","אחריות ל־14 יום"],
        ["Free 30-second sample","Extrait gratuit de 30 secondes","Muestra gratis de 30 segundos","דוגמה חינם באורך 30 שניות"],
        ["The homepage and song builder are translated. Guides and external forms are in English.","L’accueil et l’outil de création sont traduits. Les guides et les formulaires externes sont en anglais.","La página de inicio y el creador de canciones están traducidos. Las guías y los formularios externos están en inglés.","עמוד הבית וכלי יצירת השיר מתורגמים. המדריכים והטפסים החיצוניים באנגלית."],
        ["— Raquel, Wedding Henna","— Raquel, henné de mariage","— Raquel, henna de boda","— רקל, חינה"],
        ["10 free samples across all occasions","10 extraits offerts, toutes occasions confondues","10 muestras gratis en total para todas las ocasiones","10 דוגמאות חינם בסך הכול לכל סוגי האירועים"],
        ["What would your story sound like?","Et si votre histoire devenait une chanson ?","¿Cómo sonaría tu historia?","איך יישמע הסיפור שלכם?"],
        ["Share a first name, how to say it and a favorite memory. We’ll email you a private 30-second sample.","Indiquez un prénom, sa prononciation et un souvenir qui vous est cher. Vous recevrez un extrait privé de 30 secondes par e-mail.","Comparte un nombre, su pronunciación y un recuerdo especial. Recibirás una muestra privada de 30 segundos por correo electrónico.","שתפו שם פרטי, את ההגייה שלו וזיכרון אהוב. נשלח לכם במייל דוגמה פרטית באורך 30 שניות."],
        ["Chuppah ↗","Houppa ↗","Jupá ↗","חופה ↗"],
        ["Wedding dance ↗","Danse de mariage ↗","Baile de boda ↗","ריקוד חתונה ↗"],
        ["Henna ↗","Henné ↗","Henna ↗","חינה ↗"],
        ["Engagement ↗","Fiançailles ↗","Compromiso ↗","אירוסין ↗"],
        ["Hebrew demo · 2:00", "Démo en hébreu · 2:00", "Demo en hebreo · 2:00", "דוגמה בעברית · 2:00"],
        ["Read the Hebrew lyrics", "Lire les paroles en hébreu", "Leer la letra en hebreo", "מילות השיר בעברית"],
        ["Bar Mitzvah ↗","Bar Mitsva ↗","Bar Mitzvá ↗","בר מצווה ↗"],
        ["Bat Mitzvah ↗","Bat Mitsva ↗","Bat Mitzvá ↗","בת מצווה ↗"],
        ["Optional extras","Options à la carte","Extras opcionales","תוספות לבחירה"],
        ["Printable lyric PDF","Paroles en PDF à imprimer","Letra en PDF para imprimir","מילים להדפסה בקובץ PDF"],
        ["Instrumental track","Version instrumentale","Pista instrumental","גרסה אינסטרומנטלית"],
        ["Second vocal version","Seconde version chantée","Segunda versión vocal","גרסה קולית נוספת"],
        ["24-hour rush for Essential or Simcha Special","Express 24 h pour Essential ou Simcha Special","Entrega en 24 h para Essential o Simcha Special","מסירה תוך 24 שעות לחבילות Essential או Simcha Special"],
        ["Photo montage video","Montage vidéo de vos photos","Videomontaje de fotos","סרטון תמונות"],
        ["Our 14-day guarantee","Notre garantie de 14 jours","Nuestra garantía de 14 días","אחריות ל־14 יום"],
        ["Review the lyrics and name pronunciations before recording. We fix our mistakes free of charge, outside your revision count.","Validez les paroles et la prononciation des prénoms avant l’enregistrement. Nous corrigeons nos erreurs sans frais et sans déduire de retouche.","Revisa la letra y la pronunciación de los nombres antes de grabar. Corregimos nuestros errores gratis, sin descontar revisiones.","אשרו את המילים והגיית השמות לפני ההקלטה. נתקן טעויות שלנו בחינם ובלי לנצל סבב תיקונים."],
        ["Contact us within 14 days of delivery. We’ll revise the song first and give you a full refund if you’re still unhappy.","Contactez-nous dans les 14 jours suivant la livraison. Nous retravaillerons la chanson. Si elle ne vous convient toujours pas, nous vous rembourserons intégralement.","Escríbenos dentro de los 14 días posteriores a la entrega. Primero revisaremos la canción. Si aún no te convence, te devolveremos el importe completo.","פנו אלינו תוך 14 יום ממסירת השיר. נבצע קודם תיקון ואם עדיין לא תהיו מרוצים, תקבלו החזר מלא."],
        ["Read our refund policy","Consulter les conditions de remboursement","Consulta nuestra política de reembolso","למדיניות ההחזרים"],
        ["Pay securely through Stripe after the brief.","Paiement sécurisé via Stripe après le questionnaire.","Paga de forma segura con Stripe tras el formulario.","תשלום מאובטח דרך Stripe לאחר מילוי השאלון."],
        ["Payment options vary by device and availability at checkout.","Les modes de paiement varient selon votre appareil et leur disponibilité au moment du règlement.","Las opciones de pago varían según el dispositivo y la disponibilidad al pagar.","אפשרויות התשלום תלויות במכשיר ובזמינות בזמן התשלום."],
        ["Brit & baby naming","Brit Mila et prénom du bébé","Brit Milá y ceremonia del nombre","ברית וטקס מתן שם"],
        ["Jewish holidays","Fêtes juives","Fiestas judías","חגי ישראל"],
        ["Proposals","Demandes en mariage","Propuestas de matrimonio","הצעות נישואין"],
        ["Milestone birthdays","Anniversaires marquants","Cumpleaños especiales","ימי הולדת עגולים"],
        ["Memorial songs","Chansons du souvenir","Canciones en memoria","שירי זיכרון"],
        ["Just because","Pour le plaisir","Porque sí","סתם כך"],
        ["Review & Receive","Validez et recevez votre chanson","Revisa y recibe","אישור וקבלת השיר"],
        ["Approve the lyrics and pronunciation. We’ll email your recording privately.","Validez les paroles et la prononciation. Nous vous enverrons l’enregistrement en privé par e-mail.","Aprueba la letra y la pronunciación. Te enviaremos la grabación en privado por correo.","אשרו את המילים וההגייה. נשלח לכם את ההקלטה במייל פרטי."],
        ["A brit or baby naming","Une Brit Mila ou un prénom de bébé","Brit Milá o ceremonia del nombre","ברית או טקס מתן שם"],
        ["A holiday host","La personne qui reçoit pour la fête","Quien nos recibe en la fiesta","המארחים בחג"],
        ["My future spouse","Ma moitié","Mi futura pareja de vida","למי שאיתו או איתה אתחתן"],
        ["A milestone birthday","Un anniversaire marquant","Un cumpleaños especial","יום הולדת עגול"],
        ["Someone we remember","Une personne disparue","Alguien que recordamos","לזכר אדם אהוב"],
        ["Duet","Duo","Dúo","דואט"],
        ["Try a lyric for free","Essayez un couplet gratuit","Prueba una estrofa gratis","נסו בית לדוגמה בחינם"],
        ["Try a first name and a favorite place in a sample verse. This template stays in your browser. Your finished lyrics are written from your full story.","Essayez un prénom et un lieu favori dans un couplet. Cet exemple reste dans votre navigateur. Les paroles finales s’inspireront de toute votre histoire.","Prueba un nombre y un lugar especial en una estrofa. Este ejemplo se queda en tu navegador. La letra definitiva nace de tu historia completa.","נסו שם פרטי ומקום אהוב בבית לדוגמה. הדוגמה נשארת בדפדפן שלכם. את השיר המלא נכתוב לפי הסיפור שלכם."],
        ["First name","Prénom","Nombre","שם פרטי"],
        ["A special place","Un lieu qui vous est cher","Un lugar especial","מקום מיוחד"],
        ["Preview lyrics","Voir le couplet","Ver la letra","הצגת המילים"],
        ["Maya","Maya","Maya","מאיה"],
        ["the beach in Miami","la plage de Miami","la playa de Miami","חוף הים במיאמי"],
        ["How does the free sample work?","Comment recevoir l’extrait gratuit ?","¿Cómo funciona la muestra gratis?","איך מקבלים את הדוגמה בחינם?"],
        ["An adult can request one private 30-second sample per email. We’re accepting ten requests in total across all occasions. A sample does not place an order or reserve a date.","Un adulte peut demander un extrait privé de 30 secondes par adresse e-mail. Nous acceptons dix demandes au total, toutes occasions confondues. Cela ne vaut ni commande ni réservation de date.","Un adulto puede solicitar una muestra privada de 30 segundos por dirección de correo. Aceptamos diez solicitudes en total para todas las ocasiones. La muestra no implica un pedido ni reserva una fecha.","מבוגר יכול לבקש דוגמה פרטית אחת של 30 שניות לכל כתובת מייל. נקבל בסך הכול עשר בקשות לכל סוגי האירועים. בקשה לדוגמה אינה הזמנה ואינה שומרת תאריך."],
        ["Plan for 48 hours from payment and a complete brief, or 24 hours for priority delivery. Delayed approval and revisions can add time. Contact us before ordering if your date is close.","Prévoyez 48 h après paiement et questionnaire complet, ou 24 h en priorité. Une validation tardive ou des retouches peuvent prolonger ce délai. Contactez-nous avant de commander si la date est proche.","Calcula 48 h desde el pago y el formulario completo, o 24 h para la entrega prioritaria. Las revisiones o una aprobación tardía pueden alargar el plazo. Si queda poco tiempo, escríbenos antes de pedir.","זמן המסירה הוא 48 שעות מרגע התשלום ומילוי השאלון, או 24 שעות במסלול המהיר. עיכוב באישור ותיקונים עשויים להאריך את הזמן. אם המועד קרוב, פנו אלינו לפני ההזמנה."],
        ["Send one list of changes per round. We correct our mistakes for free without using a revision. Ask about a new style or rewrite before ordering.","Envoyez une liste de changements par tour. Nous corrigeons nos erreurs gratuitement, sans déduire de retouche. Pour un nouveau style ou une réécriture, consultez-nous avant de commander.","Envía una lista de cambios por ronda. Corregimos nuestros errores gratis sin descontar una revisión. Consulta antes de pedir si quieres otro estilo o una nueva letra.","שלחו רשימה אחת של שינויים לכל סבב. נתקן טעויות שלנו בחינם בלי לנצל סבב. לגבי סגנון חדש או כתיבה מחדש, פנו אלינו לפני ההזמנה."],
        ["You can play the song at your celebration and send it to your DJ. Contact us within 14 days of delivery for a revision and a full refund if you’re still unhappy. For other uses, email","Vous pouvez passer la chanson pendant votre fête et l’envoyer au DJ. Contactez-nous dans les 14 jours suivant la livraison pour une retouche et un remboursement intégral si elle ne vous convient toujours pas. Pour d’autres usages, écrivez à","Puedes poner la canción en tu fiesta y enviársela al DJ. Escríbenos en los 14 días posteriores a la entrega para una revisión y el reembolso completo si aún no te convence. Para otros usos, escribe a","אפשר להשמיע את השיר באירוע ולשלוח לתקליטן. פנו אלינו תוך 14 יום מהמסירה לתיקון ולהחזר מלא אם עדיין לא תהיו מרוצים. לשימושים אחרים כתבו אל"],
        ["For DJs and planners","Pour les DJ et les organisateurs","Para DJ y organizadores","לתקליטנים ומפיקי אירועים"],
        ["Planning a simcha? Share our samples with the family. For a venue-ready WAV, choose Simcha Special or L’Dor V’Dor.","Vous préparez une simcha ? Partagez nos extraits avec la famille. Pour un fichier WAV à diffuser en salle, choisissez Simcha Special ou L’Dor V’Dor.","¿Organizas una simjá? Comparte las muestras con la familia. Para un archivo WAV listo para el evento, elige Simcha Special o L’Dor V’Dor.","מתכננים שמחה? שתפו את הדוגמאות עם המשפחה. לקובץ WAV מוכן להשמעה באולם, בחרו בחבילת Simcha Special או L’Dor V’Dor."],
        ["Get a referral link","Obtenir un lien de parrainage","Obtener un enlace de recomendación","לקבלת קישור להפניה"],
        ["Share samples on WhatsApp","Partager les extraits sur WhatsApp","Compartir muestras por WhatsApp","שיתוף דוגמאות בוואטסאפ"],
        ["Choose language","Choisir la langue","Elegir idioma","בחירת שפה"],
        ["Open navigation menu","Ouvrir le menu","Abrir menú de navegación","פתיחת תפריט"],
        ["Illustration of newlyweds laughing together under a chuppah","Illustration de jeunes mariés riant sous la houppa","Ilustración de novios riendo bajo la jupá","איור של זוג טרי צוחק מתחת לחופה"],
        ["Shir HaShirim excerpt","Extrait de Shir HaShirim","Fragmento de Shir HaShirim","קטע משיר השירים"],
        ["Choose celebration type","Choisissez le type de fête","Elige el tipo de celebración","בחירת סוג האירוע"],
        ["Song timing","Moment de diffusion","Momento de la canción","מועד השמעת השיר"],
        ["Choose vocalist preference","Choisissez la voix","Elige el tipo de voz","בחירת סוג קול"],
        ["Follow us on Facebook","Suivez-nous sur Facebook","Síguenos en Facebook","עקבו אחרינו בפייסבוק"],
        ["© 2026 L'Chaim Lyrics. All rights reserved.","© 2026 L'Chaim Lyrics. Tous droits réservés.","© 2026 L'Chaim Lyrics. Todos los derechos reservados.","© 2026 L'Chaim Lyrics. כל הזכויות שמורות."],
        ["Brit & baby naming →","Brit Mila et prénom du bébé →","Brit Milá y ceremonia del nombre →","ברית וטקס מתן שם →"],
        ["Jewish holidays →","Fêtes juives →","Fiestas judías →","חגי ישראל →"],
        ["Proposals →","Demandes en mariage →","Propuestas de matrimonio →","הצעות נישואין →"],
        ["Milestone birthdays →","Anniversaires marquants →","Cumpleaños especiales →","ימי הולדת עגולים →"],
        ["Memorial songs →","Chansons du souvenir →","Canciones en memoria →","שירי זיכרון →"],
        ["Just because →","Pour le plaisir →","Porque sí →","סתם כך →"],
        ["Full song · 4:03","Chanson complète · 4:03","Canción completa · 4:03","שיר מלא · 4:03"],
        ["Full song · 3:17","Chanson complète · 3:17","Canción completa · 3:17","שיר מלא · 3:17"],
        ["Full song · 3:40","Chanson complète · 3:40","Canción completa · 3:40","שיר מלא · 3:40"],
        ["Start My Song, Essential","Créer ma chanson, Essential","Crear mi canción, Essential","יצירת השיר שלי, Essential"],
        ["Start My Song, Simcha Special","Créer ma chanson, Simcha Special","Crear mi canción, Simcha Special","יצירת השיר שלי, Simcha Special"],
        ["Start My Song, L’Dor V’Dor","Créer ma chanson, L’Dor V’Dor","Crear mi canción, L’Dor V’Dor","יצירת השיר שלי, L’Dor V’Dor"],
        ["Request a free sample", "Demander un extrait gratuit", "Pedir una muestra gratis", "בקשת דוגמה בחינם"],
        ["One per email while available. No card needed.", "Un extrait par e-mail selon les disponibilités. Sans carte bancaire.", "Una por correo según disponibilidad. Sin tarjeta.", "דוגמה אחת לכתובת מייל, בכפוף לזמינות. ללא כרטיס אשראי."],
        ["Example request", "Exemple de demande", "Ejemplo de petición", "בקשה לדוגמה"],
        ["“When I was little, Dad would let me stand on his shoes and dance around the kitchen. Can you write a song for our dance at my wedding?”", "« Petite, je montais sur les chaussures de papa pour danser avec lui dans la cuisine. Pourriez-vous écrire une chanson pour notre danse à mon mariage ? »", "«De pequeña, papá me dejaba subirme a sus zapatos para bailar juntos en la cocina. ¿Podrían escribir una canción para nuestro baile en mi boda?»", "״כשהייתי קטנה, אבא היה נותן לי לעמוד על הנעליים שלו ולרקוד איתו במטבח. תוכלו לכתוב שיר לריקוד שלנו בחתונה שלי?״"],
        ["Lyrics we’d write", "Les paroles qu’on écrirait", "La letra que escribiríamos", "המילים שהיינו כותבים"],
        ["Dad, my first dance was with you,", "Papa, ma première danse, c’était avec toi,", "Papá, mi primer baile fue contigo,", "אבא, את הריקוד הראשון שלי רקדתי איתך,"],
        ["In our kitchen, on your shoes.", "Dans la cuisine, debout sur tes souliers.", "fue en la cocina, sobre tus zapatos.", "במטבח שלנו, על הנעליים שלך."],
        ["5–10 minute brief. Pay once before recording.", "Questionnaire de 5 à 10 minutes. Paiement unique avant l’enregistrement.", "Formulario de 5 a 10 minutos. Un solo pago antes de grabar.", "שאלון של 5–10 דקות. תשלום חד־פעמי לפני ההקלטה."],
        ["Who’s the song for?", "À qui s’adresse la chanson ?", "¿Para quién es la canción?", "למי מיועד השיר?"],
        ["Choose a recipient", "Choisissez la personne", "Elige a la persona", "בחרו למי השיר מיועד"],
        ["The wedding couple", "Les mariés", "Los novios", "הזוג שמתחתן"],
        ["A Bar Mitzvah boy", "Un garçon pour sa Bar Mitsva", "Un niño en su Bar Mitzvá", "חתן בר מצווה"],
        ["A Bat Mitzvah girl", "Une fille pour sa Bat Mitsva", "Una niña en su Bat Mitzvá", "כלת בת מצווה"],
        ["The henna couple", "Le couple du henné", "La pareja de la henna", "הזוג בחינה"],
        ["The newly engaged", "Les fiancés", "Los prometidos", "הזוג שהתארס"],
        ["An anniversary couple", "Un couple qui fête son anniversaire", "Una pareja de aniversario", "זוג שחוגג יום נישואין"],
        ["A birthday celebrant", "La personne qui fête son anniversaire", "Alguien que cumple años", "מי שחוגג יום הולדת"],
        ["When will you play it?", "Quand la passerez-vous ?", "¿Cuándo sonará?", "מתי תשמיעו את השיר?"],
        ["Entrance", "Entrée", "Entrada", "כניסה"],
        ["Montage", "Diaporama", "Montaje", "מצגת"],
        ["Chuppah", "Houppa", "Jupá", "חופה"],
        ["First dance", "Première danse", "Primer baile", "ריקוד ראשון"],
        ["Family tribute", "Hommage familial", "Homenaje familiar", "מחווה משפחתית"],
        ["Private gift", "Cadeau privé", "Regalo privado", "מתנה אישית"],
        ["Vocalist preference", "Préférence vocale", "Preferencia de voz", "העדפת קול"],
        ["Continue to my brief", "Passer au questionnaire", "Continuar al formulario", "המשך לשאלון"],
        ["Check a deadline before ordering", "Vérifier une date avant de commander", "Consulta la fecha antes de pagar", "בדיקת מועד לפני הזמנה"],

        ["Custom Jewish celebration songs", "Chansons pour vos fêtes juives", "Canciones para celebraciones judías", "שירים אישיים לשמחות יהודיות"],
        ["Your family’s story,", "L’histoire de votre famille,", "La historia de tu familia,", "הסיפור המשפחתי שלכם,"],
        ["set to music.", "en musique.", "hecha canción.", "במנגינה."],
        ["A song for your wedding, Bar or Bat Mitzvah, or family simcha. Made from your memories, Hebrew names and the little details only you know.", "Une chanson pour votre mariage, Bar ou Bat Mitzvah ou fête de famille. Vos souvenirs et vos prénoms hébreux en font une création unique.", "Una canción para tu boda, Bar o Bat Mitzvá o fiesta familiar. Con tus recuerdos, nombres hebreos y detalles que solo tú conoces.", "שיר לחתונה, לבר או לבת המצווה או לשמחה משפחתית, עם הזיכרונות, השמות בעברית והפרטים שרק אתם מכירים."],
        ["From", "À partir de", "Desde", "החל מ־"],
        ["· 48-hour delivery", "· Livraison en 48 h", "· Entrega en 48 h", "· מסירה תוך 48 שעות"],
        ["Compare packages", "Comparer les offres", "Comparar paquetes", "השוואת חבילות"],
        ["Share your story in 5–10 minutes. Pay after.", "Racontez votre histoire en 5 à 10 minutes, puis payez.", "Comparte tu historia en 5–10 minutos. Paga después.", "שתפו את הסיפור ב־5 עד 10 דקות. שלמו אחר כך."],
        ["Chuppah · 20 sec", "Houppa · 20 s", "Jupá · 20 s", "חופה · 20 שניות"],
        ["Try lyrics", "Essai de paroles", "Probar letra", "דוגמת מילים"],
        ["Start My Song", "Créer ma chanson", "Crear mi canción", "יצירת השיר שלי"],
        ["The first three songs are shared with permission. The Hebrew demos below tell fictional family stories.", "Les trois premières chansons sont partagées avec autorisation. Les démos en hébreu racontent des histoires de famille imaginaires.", "Las tres primeras canciones se comparten con permiso. Las demos en hebreo cuentan historias familiares ficticias.", "שלושת השירים הראשונים פורסמו באישור. שירי ההדגמה בעברית מבוססים על סיפורים משפחתיים דמיוניים."],
        ["One custom song, delivered privately by email. Prices in USD before applicable tax.", "Une chanson personnalisée envoyée par e-mail. Prix en dollars US hors taxes.", "Una canción personalizada por correo electrónico. Precios en USD antes de impuestos.", "שיר אישי שנשלח בדוא״ל. המחירים בדולר ארה״ב לפני מס."],
        ["Personal keepsake", "Souvenir personnel", "Recuerdo personal", "מזכרת אישית"],
        ["DJ-ready", "Pour le DJ", "Para el DJ", "מוכן לתקליטן"],
        ["Priority delivery", "Livraison prioritaire", "Entrega prioritaria", "מסירה מהירה"],
        ["Choose Your", "Choisissez votre", "Elige tu", "בחרו"],
        ["Package", "forfait", "paquete", "חבילה"],
        ["1 revision", "1 retouche", "1 revisión", "תיקון אחד"],
        ["3 revisions", "3 retouches", "3 revisiones", "3 תיקונים"],
        ["5 revisions", "5 retouches", "5 revisiones", "5 תיקונים"],
        ["48 hours", "48 h", "48 horas", "48 שעות"],
        ["24 hours", "24 h", "24 horas", "24 שעות"],
        ["Email support", "Assistance par e-mail", "Ayuda por correo", "תמיכה בדוא״ל"],
        ["Priority support", "Assistance prioritaire", "Atención prioritaria", "תמיכה בעדיפות"],
        ["Dedicated support", "Suivi personnalisé", "Atención personalizada", "תמיכה אישית"],
        ["Choose your package at the end of the brief.", "Choisissez votre offre à la fin du questionnaire.", "Elige el paquete al terminar el formulario.", "בחרו חבילה בסוף השאלון."],
        ["Questions before you order?", "Des questions avant de commander ?", "¿Preguntas antes de pedir?", "שאלות לפני ההזמנה?"],
        ["Optional preferences. Confirm your choices in the questionnaire before payment.", "Préférences facultatives. Confirmez-les dans le questionnaire avant de payer.", "Preferencias opcionales. Confírmalas en el formulario antes de pagar.", "העדפות לבחירתכם. אשרו אותן בשאלון לפני התשלום."],
        ["Tell us who the song is for, how to say their name and one favorite memory.", "Indiquez le destinataire, la prononciation de son prénom et un bon souvenir.", "Dinos para quién es, cómo pronunciar su nombre y un recuerdo especial.", "ספרו למי השיר, איך הוגים את השם ועל זיכרון אהוב."],
        ["Pick a voice, music style and delivery time. Pay securely through Stripe.", "Choisissez la voix, le style et le délai. Payez via Stripe.", "Elige voz, estilo y plazo. Paga mediante Stripe.", "בחרו קול, סגנון וזמן מסירה ושלמו דרך Stripe."],
        ["Listen to your private recording and send us your revision notes.", "Écoutez votre chanson et envoyez-nous vos corrections.", "Escucha tu canción y envíanos tus cambios.", "האזינו לשיר ושלחו לנו הערות לתיקון."],
        ["Ask us about your celebration", "Parlez-nous de votre fête", "Cuéntanos sobre tu fiesta", "דברו איתנו על השמחה שלכם"],
        ["How long will my song be?", "Quelle sera la durée du morceau ?", "¿Cuánto durará mi canción?", "מה יהיה אורך השיר?"],
        ["Our full wedding and henna examples run about three to four minutes. If your montage or entrance needs an exact length, include the timing in your brief.", "Nos exemples de mariage et de henné durent environ trois à quatre minutes. Précisez la durée souhaitée pour votre montage ou votre entrée.", "Los ejemplos de boda y henna duran de tres a cuatro minutos. Indica el tiempo exacto si lo necesitas para tu montaje o entrada.", "דוגמאות החתונה והחינה נמשכות כשלוש עד ארבע דקות. ציינו בשאלון את התזמון הדרוש לכניסה או למצגת."],
        ["When does the delivery time start?", "Quand commence le délai ?", "¿Cuándo empieza el plazo?", "מתי מתחיל זמן המסירה?"],
        ["What counts as one revision?", "Que comprend une retouche ?", "¿Qué incluye una revisión?", "מה נחשב סבב תיקונים?"],
        ["How do I request vocals and Hebrew pronunciation?", "Comment choisir la voix et la prononciation ?", "¿Cómo elijo la voz y la pronunciación?", "איך בוחרים קול והגייה בעברית?"],
        ["Choose your preferred voice in the brief. Spell each name as it sounds and mark the stressed syllable, for example, ri-VKA. Tell us about any observance or vocal production requirements before you pay.", "Choisissez la voix et écrivez chaque prénom phonétiquement en précisant l’accent, par exemple ri-VKA. Indiquez vos contraintes avant de payer.", "Elige la voz y escribe cada nombre como suena, con la sílaba tónica en mayúsculas, por ejemplo ri-VKA. Indica requisitos religiosos o vocales antes de pagar.", "בחרו קול בשאלון. ציינו הגייה והטעמה לכל שם, למשל ri-VKA. פרטו דרישות דתיות או קוליות לפני התשלום."],
        ["Can I share my song or request a refund?", "Puis-je partager ma chanson ou demander un remboursement ?", "¿Puedo compartir la canción o solicitar un reembolso?", "האם אפשר לשתף את השיר או לבקש החזר?"],
        ["before ordering.", "avant de commander.", "antes de pedir.", "לפני ההזמנה."],
        ['Skip to content', 'Aller au contenu', 'Saltar al contenido', 'דילוג לתוכן'],
        ['A personal song for your Jewish wedding, Bar or Bat Mitzvah, or family celebration. Made from your story, Hebrew names, and favorite memories.', 'Une chanson personnelle pour votre mariage juif, Bar ou Bat Mitzvah, ou fête de famille. Créée à partir de votre histoire, des noms hébreux et de vos souvenirs préférés.', 'Una canción personal para tu boda judía, Bar o Bat Mitzvah o celebración familiar. Creada con tu historia, nombres hebreos y recuerdos favoritos.', 'שיר אישי לחתונה היהודית שלכם, לבר או בת מצווה או לחגיגה משפחתית. מבוסס על הסיפור שלכם, השמות בעברית והזיכרונות האהובים.'],
        ['Hear Customer Songs', 'Écouter les chansons des clients', 'Escuchar canciones de clientes', 'האזינו לשירי לקוחות'],
        ['Packages from $199 USD. Share your story first; pay after the brief.', 'Forfaits à partir de 199 USD. Racontez votre histoire, puis payez après le questionnaire.', 'Paquetes desde 199 USD. Comparte tu historia primero; paga después del cuestionario.', 'חבילות החל מ־199 דולר ארה״ב. קודם משתפים את הסיפור; משלמים אחרי השאלון.'],
        ["— a customer's chuppah song", '— une chanson de houppa créée pour un client', '— una canción de jupá de un cliente', '— שיר חופה שנוצר ללקוח'],
        ['Real customer songs, shared with permission. Hear the range from the chuppah to the dance floor. Your song will be built around your own family and story.', 'De vraies chansons de clients, partagées avec leur accord. De la houppa à la piste de danse, découvrez les possibilités. Votre chanson racontera votre famille et votre histoire.', 'Canciones reales de clientes, compartidas con permiso. Escucha desde la jupá hasta la pista de baile. Tu canción se creará alrededor de tu propia familia e historia.', 'שירים אמיתיים של לקוחות, המשותפים ברשותם. האזינו למגוון מהחופה ועד רחבת הריקודים. השיר שלכם ייבנה סביב המשפחה והסיפור שלכם.'],
        ['Bar Mitzvahs', 'Bar Mitzvahs', 'Bar Mitzvahs', 'בר מצווה'],
        ['Bat Mitzvahs', 'Bat Mitzvahs', 'Bat Mitzvahs', 'בת מצווה'],
        ['From your story to a finished simcha song in four simple steps. The song brief takes 5–10 minutes.', 'De votre histoire à une chanson de simcha en quatre étapes simples. Le questionnaire prend 5 à 10 minutes.', 'De tu historia a una canción de simcha en cuatro pasos sencillos. El cuestionario toma entre 5 y 10 minutos.', 'מהסיפור שלכם לשיר מוגמר לשמחה בארבעה צעדים פשוטים. מילוי השאלון אורך 5–10 דקות.'],
        ['5–10 minutes', '5 à 10 minutes', '5–10 minutos', '5–10 דקות'],
        ['Allow 5–10 minutes to complete', 'Prévoyez 5 à 10 minutes', 'Reserva entre 5 y 10 minutos', 'כדאי להקדיש 5–10 דקות למילוי'],
        ['USD · one-time', 'USD · paiement unique', 'USD · pago único', 'דולר ארה״ב · תשלום חד־פעמי'],
        ['Review the prices here, then share your story. Choose your package and pay securely after the brief.', 'Consultez les prix ici, puis racontez votre histoire. Choisissez votre forfait et payez en toute sécurité après le questionnaire.', 'Consulta los precios aquí y comparte tu historia. Elige tu paquete y paga de forma segura después del cuestionario.', 'בדקו את המחירים כאן ואז שתפו את הסיפור שלכם. בחרו חבילה ושלמו באופן מאובטח אחרי השאלון.'],
        ['Your song and your story stay private. Customer examples are shared only with permission.', 'Votre chanson et votre histoire restent privées. Les exemples de clients sont partagés uniquement avec leur accord.', 'Tu canción y tu historia permanecen privadas. Los ejemplos de clientes se comparten solo con permiso.', 'השיר והסיפור שלכם נשארים פרטיים. דוגמאות של לקוחות משותפות רק ברשותם.'],
        ['Your song is created for you and delivered privately. We do not publish your song or personal story without your permission.', 'Votre chanson est créée pour vous et livrée en privé. Nous ne publions ni votre chanson ni votre histoire personnelle sans votre accord.', 'Tu canción se crea para ti y se entrega de forma privada. No publicamos tu canción ni tu historia personal sin tu permiso.', 'השיר נוצר עבורכם ונשלח אליכם באופן פרטי. לא נפרסם את השיר או את הסיפור האישי שלכם ללא רשותכם.'],
        ['Your custom song is created for you and delivered privately. We do not publish your song or personal story without your permission. Your celebration, your music, your privacy—always protected.', 'Votre chanson personnalisée est créée pour vous et livrée en privé. Nous ne publions ni votre chanson ni votre histoire sans votre accord. Votre célébration, votre musique, votre vie privée : toujours respectées.', 'Tu canción personalizada se crea para ti y se entrega de forma privada. No publicamos tu canción ni tu historia sin tu permiso. Tu celebración, tu música y tu privacidad: siempre protegidas.', 'השיר האישי נוצר עבורכם ונשלח באופן פרטי. לא נפרסם את השיר או את הסיפור שלכם ללא רשותכם. החגיגה שלכם, המוזיקה שלכם והפרטיות שלכם — תמיד מוגנות.'],
        ['About', 'À propos', 'Sobre nosotros', 'אודות'],
        ['Sample Preview', 'Extrait audio', 'Vista previa', 'דוגמת האזנה'],
        ['Start Your Simcha Brief', 'Préparez votre brief de simcha', 'Prepara el brief de tu simcha', 'התחילו את בריף השמחה שלכם'],
        ['Pick your celebration and vocalist preference to pre-fill your song brief. You pay only after sharing your story.', 'Choisissez votre célébration et la voix souhaitée pour pré-remplir votre brief. Vous ne payez qu’après avoir partagé votre histoire.', 'Elige tu celebración y preferencia de voz para preparar tu formulario. Solo pagas después de compartir tu historia.', 'בחרו את סוג השמחה והעדפת הקול כדי להכין את השאלון. משלמים רק אחרי שמשתפים את הסיפור.'],
        ['1. What are you celebrating?', '1. Que célébrez-vous ?', '1. ¿Qué estás celebrando?', '1. מה אתם חוגגים?'],
        ['2. Vocalist preference', '2. Préférence de voix', '2. Preferencia de voz', '2. העדפת קול'],
        ['Decide in brief', 'Décider dans le brief', 'Decidir en el formulario', 'אחליט בשאלון'],
        ['Male Vocalist', 'Voix masculine', 'Voz masculina', 'קול גברי'],
        ['Female Vocalist', 'Voix féminine', 'Voz femenina', 'קול נשי'],
        ['Start My Wedding Song', 'Commencer ma chanson de mariage', 'Comenzar mi canción de boda', 'התחילו את שיר החתונה שלי'],
        ['Start My Bar Mitzvah Song', 'Commencer ma chanson de Bar Mitzvah', 'Comenzar mi canción de Bar Mitzvah', 'התחילו את שיר הבר מצווה שלי'],
        ['Start My Bat Mitzvah Song', 'Commencer ma chanson de Bat Mitzvah', 'Comenzar mi canción de Bat Mitzvah', 'התחילו את שיר הבת מצווה שלי'],
        ['Start My Henna Song', 'Commencer ma chanson de henné', 'Comenzar mi canción de henna', 'התחילו את שיר החינה שלי'],
        ['Start My Engagement Song', 'Commencer ma chanson de fiançailles', 'Comenzar mi canción de compromiso', 'התחילו את שיר האירוסין שלי'],
        ['Start My Anniversary Song', 'Commencer ma chanson d’anniversaire de mariage', 'Comenzar mi canción de aniversario', 'התחילו את שיר יום הנישואין שלי'],
        ['Start My Birthday Song', 'Commencer ma chanson d’anniversaire', 'Comenzar mi canción de cumpleaños', 'התחילו את שיר יום ההולדת שלי'],
        ['Explore Bar Mitzvah Songs →', 'Explorer les chansons de Bar Mitzvah →', 'Explorar canciones de Bar Mitzvah →', 'לשירי בר מצווה ←'],
        ['Explore Bat Mitzvah Songs →', 'Explorer les chansons de Bat Mitzvah →', 'Explorar canciones de Bat Mitzvah →', 'לשירי בת מצווה ←'],
        ['Explore Engagement Songs →', 'Explorer les chansons de fiançailles →', 'Explorar canciones de compromiso →', 'לשירי אירוסין ←'],
        ['Explore Anniversary Songs →', 'Explorer les chansons d’anniversaire →', 'Explorar canciones de aniversario →', 'לשירי יום נישואין ←'],
        ['Explore Birthday Songs →', 'Explorer les chansons d’anniversaire →', 'Explorar canciones de cumpleaños →', 'לשירי יום הולדת ←'],
        ['MP3 + Venue/DJ-Ready WAV', 'MP3 + WAV prêt pour DJ et salle', 'MP3 + WAV listo para DJ y salón', 'MP3 + WAV מוכן לדיג׳יי ולאולם']
    ];
    ['fr', 'es', 'he'].forEach((lang, index) => {
        updatedCopy.forEach(row => { translations[lang][row[0]] = row[index + 1]; });
    });

    const normalizeLanguage = lang => {
        if (!lang) return 'en';
        const normalized = lang.toLowerCase();
        if (normalized === 'iw') return 'he';
        return languageMeta[normalized] ? normalized : 'en';
    };

    const getActiveLanguage = () => {
        const currentUrl = new URL(window.location.href);
        const urlLanguage = currentUrl.searchParams.get('lang')
            || currentUrl.searchParams.get('tl')
            || currentUrl.searchParams.get('_x_tr_tl');

        if (urlLanguage) {
            return normalizeLanguage(urlLanguage);
        }

        const translateCookie = document.cookie
            .split('; ')
            .find(cookie => cookie.startsWith('googtrans='));

        if (translateCookie) {
            const cookieLanguage = decodeURIComponent(translateCookie.split('=').pop()).split('/').pop();
            return normalizeLanguage(cookieLanguage);
        }

        try {
            return normalizeLanguage(window.localStorage.getItem(storageKey));
        } catch (error) {
            return 'en';
        }
    };

    const setSwitcherLanguage = (switcher, lang) => {
        const meta = languageMeta[normalizeLanguage(lang)];
        const currentFlag = switcher.querySelector('.language-current');
        const currentCode = switcher.querySelector('.language-code');
        const options = switcher.querySelectorAll('[data-language-option]');

        if (currentFlag) currentFlag.textContent = meta.flag;
        if (currentCode) currentCode.textContent = meta.code;

        options.forEach(option => {
            const isCurrent = normalizeLanguage(option.dataset.languageOption) === normalizeLanguage(lang);
            option.toggleAttribute('aria-current', isCurrent);
        });
    };

    const closeAll = () => {
        switchers.forEach(switcher => {
            const toggle = switcher.querySelector('.language-toggle');
            const menu = switcher.querySelector('.language-menu');
            switcher.classList.remove('is-open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
            if (menu) menu.hidden = true;
        });
    };

    const getCleanSiteUrl = lang => {
        const currentUrl = new URL(window.location.href);
        const translatedUrl = currentUrl.searchParams.get('u');
        const cleanUrl = translatedUrl ? new URL(translatedUrl) : new URL(currentUrl.href);

        if (currentUrl.hostname.endsWith('.translate.goog')) {
            const originalHost = currentUrl.hostname
                .replace(/\.translate\.goog$/, '')
                .replace(/-/g, '.');
            cleanUrl.protocol = 'https:';
            cleanUrl.hostname = originalHost;
            cleanUrl.pathname = currentUrl.pathname;
            cleanUrl.search = '';

            currentUrl.searchParams.forEach((value, key) => {
                if (!key.startsWith('_x_tr_')) {
                    cleanUrl.searchParams.set(key, value);
                }
            });
        }

        cleanUrl.searchParams.delete('tl');
        cleanUrl.searchParams.delete('sl');
        cleanUrl.searchParams.delete('u');
        cleanUrl.searchParams.delete('_x_tr_sl');
        cleanUrl.searchParams.delete('_x_tr_tl');
        cleanUrl.searchParams.delete('_x_tr_hl');
        cleanUrl.searchParams.delete('_x_tr_pto');

        if (normalizeLanguage(lang) === 'en') {
            cleanUrl.searchParams.delete('lang');
        } else {
            cleanUrl.searchParams.set('lang', normalizeLanguage(lang));
        }

        return cleanUrl.toString();
    };

    const rememberLanguage = lang => {
        try {
            if (lang === 'en') {
                window.localStorage.removeItem(storageKey);
            } else {
                window.localStorage.setItem(storageKey, lang);
            }
        } catch (error) {
            // localStorage can be unavailable in private or locked-down browsers.
        }
    };

    const translateTextNodes = (lang, dictionary) => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                if (parent.closest('script, style, noscript, [translate="no"]')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(node => {
            const original = originalTextNodes.get(node) || node.nodeValue;
            originalTextNodes.set(node, original);

            if (lang === 'en') {
                node.nodeValue = original;
                return;
            }

            const trimmedOriginal = original.trim();
            const translated = dictionary[trimmedOriginal];
            if (!translated) {
                node.nodeValue = original;
                return;
            }

            node.nodeValue = original.replace(trimmedOriginal, translated);
        });
    };

    const translateAttributes = (lang, dictionary) => {
        const attributes = ['alt', 'aria-label', 'title', 'placeholder'];
        document.querySelectorAll(attributes.map(attribute => `[${attribute}]`).join(',')).forEach(element => {
            if (element.closest('[translate="no"]')) return;

            attributes.forEach(attribute => {
                if (!element.hasAttribute(attribute)) return;

                const storedAttributes = originalAttributes.get(element) || {};
                if (!storedAttributes[attribute]) {
                    storedAttributes[attribute] = element.getAttribute(attribute);
                    originalAttributes.set(element, storedAttributes);
                }

                const original = storedAttributes[attribute];
                element.setAttribute(attribute, lang === 'en' ? original : dictionary[original] || original);
            });
        });
    };

    const updateUrlLanguage = lang => {
        if (!window.history || !window.history.replaceState) return;

        const nextUrl = new URL(window.location.href);
        if (lang === 'en') {
            nextUrl.searchParams.delete('lang');
        } else {
            nextUrl.searchParams.set('lang', lang);
        }
        window.history.replaceState({}, '', nextUrl.toString());
    };

    window.refreshHomepageLinks = () => {
        const lang = document.documentElement.lang;
        const page = document.querySelector('[data-starter-page-link]');
        if (page?.dataset.pageLabel) {
            const label = page.dataset.pageLabel;
            page.textContent = translations[lang]?.[label] || label;
        }
        document.querySelectorAll('a[data-builder-link]').forEach(link => {
            const url = new URL(link.href);
            if (lang === 'en') url.searchParams.delete('lang');
            else url.searchParams.set('lang', lang);
            link.href = url.href;
        });
    };

    const applyLanguage = lang => {
        const normalizedLang = normalizeLanguage(lang);
        const dictionary = translations[normalizedLang] || {};
        const scopeNote = document.querySelector("[data-language-note]");
        if (scopeNote) scopeNote.hidden = normalizedLang === "en";
        const descriptionMeta = document.querySelector('meta[name="description"]');

        document.documentElement.lang = normalizedLang;
        document.documentElement.dir = normalizedLang === 'he' ? 'rtl' : 'ltr';
        document.body.classList.toggle('is-rtl', normalizedLang === 'he');
        document.title = originalTitle;

        if (descriptionMeta) {
            descriptionMeta.setAttribute(
                'content',
                originalMetaDescription
            );
        }

        translateTextNodes(normalizedLang, dictionary);
        translateAttributes(normalizedLang, dictionary);
        window.refreshHomepageLinks();
        document.dispatchEvent(new Event('homepage-language'));
        switchers.forEach(switcher => setSwitcherLanguage(switcher, normalizedLang));
    };

    const activeLanguage = getActiveLanguage();

    if (window.location.hostname.endsWith('.translate.goog')) {
        window.location.replace(getCleanSiteUrl(activeLanguage));
        return;
    }

    switchers.forEach(switcher => {
        const toggle = switcher.querySelector('.language-toggle');
        const menu = switcher.querySelector('.language-menu');
        const options = switcher.querySelectorAll('[data-language-option]');

        if (!toggle) return;

        if (menu) menu.hidden = true;
        setSwitcherLanguage(switcher, activeLanguage);

        toggle.addEventListener('click', event => {
            event.stopPropagation();
            const willOpen = !switcher.classList.contains('is-open');
            closeAll();
            if (menu) menu.hidden = !willOpen;
            switcher.classList.toggle('is-open', willOpen);
            toggle.setAttribute('aria-expanded', String(willOpen));
        });

        options.forEach(option => {
            option.addEventListener('click', () => {
                const lang = normalizeLanguage(option.dataset.languageOption);
                closeAll();
                rememberLanguage(lang);
                applyLanguage(lang);
                updateUrlLanguage(lang);
            });
        });
    });

    applyLanguage(activeLanguage);

    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeAll();
    });
}
