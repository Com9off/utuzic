import type { Beat, Comment, Review, ConversationSummary, Creator, CreditRole, Message, Notification, Post } from "./types";

/**
 * Données d'exemple affichées tant que Supabase n'est pas branché.
 * Les noms, les prix et les sons sont fictifs (instrus générées pour la démo).
 */
type DemoWork = {
  kind: Creator["works"][number]["kind"];
  title: string;
  genre: string | null;
  file?: string;
  caption?: string;
  at: string;
  likes: number;
  /** Lectures ; par défaut environ 9 par j'aime. */
  views?: number;
  credits?: [CreditRole, string][];
  comments?: [string, string][];
  /** Son libre de droits utilisé dans la démo, avec son crédit. */
  source?: [string, string];
};

type DemoInput = Omit<Creator, "services" | "works" | "avatarUrl" | "coverUrl" | "hasPayments" | "profile"> & {
  services: [string, number, string | null, boolean][];
  works: DemoWork[];
  /** Photo dans /demo/avatars/<handle>.jpg ; sinon initiales. */
  avatar: boolean;
  /** Photo de couverture dans /demo/. */
  cover?: string;
  banner: [string, string];
  since: string;
  resp: string;
  jobs: number;
  rating: [number, number] | null;
  tags: string[];
  /** [auteur, note, avis, prestation, date] */
  reviews: [string, number, string, string, string][];
};

const IA = "https://archive.org/details/";
const raw: DemoInput[] = [
  {
    id: "d-tiago", handle: "tiago", displayName: "Tiago", category: "artiste", city: "Guéret", remote: true, followersCount: 87, isPro: false,
    bio: "Rappeur de la Creuse 🌲 19 ans. J'écris depuis le collège, je cherche une prod et un studio pour mon premier EP. Ouvert aux feats.",
    avatar: true, banner: ["#3a0d6b", "#0e0a1f"], since: "2026-11", resp: "~3 h", jobs: 2, rating: [5, 2], tags: ["Rap", "Kickeur", "Écriture"],
    reviews: [["nyla-k", 5, "Topline propre, rendu en 48 h. Il a capté direct l'ambiance du morceau.", "Topline / écriture", "2026-12-14"]],
    services: [["Topline / écriture", 8000, "par titre", true]],
    works: [
      { kind: "video", title: "Freestyle dans la cuisine", genre: "Rap", file: "/demo/freestyle.mp4", at: "2026-12-20T09:30:00+01:00", likes: 486, views: 4100,
        caption: "Premier freestyle filmé direct dans l'appli 🎙️ prod de @dlx-beats, dites-moi ce que vous en pensez", credits: [["prod", "dlx-beats"]],
        source: ["Voix : « Bass In Your Face » de Donnie Ozone · CC BY 3.0", IA + "BassInYourFaceAcapellaTrapStyle140BPMCCBY"],
        comments: [["nyla-k", "Le flow sur la 2e partie !!"], ["dlx-beats", "Ça tue, on fait le son en entier ?"], ["yanis-bzh", "Guéret représente 🔥"], ["roxane-lmb", "Les rimes en -ure à la fin, propre"]] },
      { kind: "audio", title: "Go On and Get It (extrait)", genre: "Rap", file: "/demo/go-on-and-get-it.mp3", at: "2026-12-18T20:00:00+01:00", likes: 63,
        source: ["Son : « Go On and Get It » de MC J-Me, arrangé par Digi Hartatak · CC BY 3.0", IA + "go_on_and_get_it"],
        caption: "Le son qui m'a donné envie de rapper. Je le kicke en boucle en ce moment.",
        comments: [["studio-sud-side", "Quand tu veux pour poser tes propres textes, la cabine t'attend."]] },
    ],
  },
  {
    id: "d-nyla", handle: "nyla-k", displayName: "Nyla K", category: "artiste", city: "Clermont-Ferrand", remote: false, followersCount: 312, isPro: false,
    bio: "Chanteuse R&B / soul. 3 singles sortis, le 4e arrive en février. Featurings, chœurs, toplines.",
    avatar: true, banner: ["#6b1d3a", "#1a0b14"], since: "2026-10", resp: "~1 h", jobs: 9, rating: [4.9, 7], tags: ["R&B", "Soul", "Chœurs"],
    reviews: [
      ["tiago", 5, "Elle a posé un refrain sur mon son en une prise. Voix de dingue.", "Featuring", "2026-12-08"],
      ["lenny-mix", 5, "Pistes de chœurs super bien enregistrées, rien à corriger au mix.", "Chœurs en studio", "2026-11-26"],
      ["beatsbymilo", 4.5, "Très pro et à l'écoute. Un jour de retard mais ça valait le coup.", "Featuring", "2026-11-12"],
    ],
    services: [["Featuring", 12000, "par titre", false], ["Chœurs en studio", 6000, "la séance", false], ["Topline R&B", 9000, "par titre", true]],
    works: [
      { kind: "audio", title: "Pluie d'été", genre: "R&B", file: "/demo/pluie-d-ete.mp3", at: "2026-12-19T18:00:00+01:00", likes: 128,
        caption: "Démo du 4e single. Mix en cours chez @studio-sud-side 💜",
        credits: [["studio", "studio-sud-side"], ["mix", "studio-sud-side"]], comments: [["tiago", "En boucle depuis hier."], ["sana-972", "Ta voix sur le pont 😭"]] },
      { kind: "video", title: "Pluie d'été (live session)", genre: "Pop urbaine", file: "/demo/pluie-live.mp4", at: "2026-12-12T18:00:00+01:00", likes: 96,
        caption: "Session live filmée par @oeil-noir-films à Lyon.", credits: [["clip", "oeil-noir-films"]],
        comments: [["kenza-visuals", "La lumière est trop belle"]] },
    ],
  },
  {
    id: "d-kayo", handle: "kayo-prod", displayName: "Kayo Prod", category: "beatmaker", city: "Brest", remote: true, followersCount: 205, isPro: false,
    bio: "Beatmaker breton 🌊 boom bap, R&B, un peu d'afro. Je vends mes instrus ici et je fais des séances de prod en visio.",
    avatar: true, banner: ["#0d3b5c", "#07121c"], since: "2026-11", resp: "~5 h", jobs: 6, rating: [4.8, 5], tags: ["Boom bap", "R&B", "Afro"],
    reviews: [
      ["yanis-bzh", 5, "Séance en visio au top, on a fini une instru ensemble en 2 h.", "Séance de prod à distance", "2026-12-10"],
      ["roxane-lmb", 4.5, "Instru en location parfaite pour mon slam, fichiers bien rangés.", "Instru en location", "2026-11-30"],
    ],
    services: [["Séance de prod à distance", 6000, "2 h", true], ["Instru sur mesure", 15000, null, true]],
    works: [
      { kind: "audio", title: "Vinyle (extrait)", genre: "Rap", file: "/demo/beat-vinyle.mp3", at: "2026-12-19T11:00:00+01:00", likes: 22,
        caption: "Nouvelle instru dispo dans ma boutique, location ou exclu. Samples maison, rien à déclarer 😉",
        comments: [["tiago", "Celle-là elle est pour moi"]] },
      { kind: "audio", title: "Soleil de Brest (extrait)", genre: "Afro", file: "/demo/beat-soleil.mp3", at: "2026-12-11T11:00:00+01:00", likes: 31,
        caption: "Oui il fait beau à Brest parfois." , comments: [["sana-972", "Je veux poser dessus !!"]] },
    ],
  },
  {
    id: "d-mara", handle: "mara-graph", displayName: "Mara Graph", category: "graphiste", city: "Rennes", remote: true, followersCount: 540, isPro: false,
    bio: "Covers de singles, visuels réseaux et petites animations pour artistes indé. Tout se fait à distance, 2 allers-retours inclus.",
    avatar: true, banner: ["#1b4d8f", "#0a1430"], since: "2026-10", resp: "~2 h", jobs: 14, rating: [4.9, 11], tags: ["Covers", "Typo", "Motion"],
    reviews: [
      ["tiago", 5, "Elle a compris l'ambiance de la Creuse mieux que moi.", "Cover de single", "2026-12-17"],
      ["sana-972", 5, "Pack complet livré en 4 jours, stories comprises.", "Pack cover + visuels réseaux", "2026-12-02"],
      ["nyla-k", 4.5, "Super travail, juste un aller-retour de plus sur la typo.", "Cover de single", "2026-11-18"],
    ],
    services: [["Cover de single", 6000, null, true], ["Pack cover + visuels réseaux", 11000, null, true], ["Cover animée (Spotify Canvas)", 9000, null, true]],
    works: [
      { kind: "image", title: "Cover « Creuse la nuit »", genre: null, file: "/demo/cover-creuse.jpg", at: "2026-12-17T12:00:00+01:00", likes: 34,
        caption: "La cover du prochain son de @tiago, sortie en janvier.", comments: [["tiago", "Merci Mara 🙏"]] },
      { kind: "image", title: "Cover « Sud »", genre: null, file: "/demo/cover-sud.jpg", at: "2026-12-10T12:00:00+01:00", likes: 18 },
    ],
  },
  {
    id: "d-sud", handle: "studio-sud-side", displayName: "Studio Sud Side", category: "studio", city: "Marseille", remote: true, followersCount: 960, isPro: true,
    bio: "Studio indépendant depuis 2019 à la Belle de Mai. Cabine traitée, Neumann U87, ingé son sur place. Mix et master possibles à distance.",
    avatar: true, banner: ["#8a3b0e", "#1a0d05"], since: "2026-09", resp: "~30 min", jobs: 48, rating: [4.8, 36], tags: ["Enregistrement", "Mix", "Master"],
    reviews: [
      ["nyla-k", 5, "Ambiance familiale et matos au top. Mon single sonne enfin comme je voulais.", "Mix", "2026-12-15"],
      ["sana-972", 4.5, "Mix envoyé à distance depuis Fort-de-France, aucun souci.", "Mix + master à distance", "2026-12-04"],
      ["yanis-bzh", 5, "Ils m'ont mis à l'aise pour ma première séance studio.", "Enregistrement", "2026-11-22"],
    ],
    services: [["Enregistrement", 3500, "l'heure", false], ["Mix", 9000, "par titre", true], ["Mix + master à distance", 12000, "par titre", true]],
    works: [{ kind: "audio", title: "Showreel mix", genre: null, file: "/demo/showreel-mix.mp3", at: "2026-12-05T12:00:00+01:00", likes: 57,
      caption: "Quelques mix sortis du studio cette année. Créneaux de janvier ouverts." }],
  },
  {
    id: "d-b2b", handle: "bloc-2-booking", displayName: "Bloc 2 Booking", category: "manager", city: "Lille", remote: true, followersCount: 1200, isPro: true,
    bio: "Management et booking de jeunes artistes depuis 2021. 40 dates bookées cette année dans les Hauts-de-France et en Belgique.",
    avatar: true, banner: ["#e0164f", "#14060b"], since: "2026-09", resp: "~1 j", jobs: 21, rating: [4.7, 15], tags: ["Booking", "Management", "Stratégie"],
    reviews: [["roxane-lmb", 5, "Une heure de visio qui m'a fait gagner six mois.", "Rendez-vous conseil carrière", "2026-12-06"]],
    services: [["Rendez-vous conseil carrière", 4000, "45 min", true], ["Préparer un dossier de booking", 15000, null, true]],
    works: [{ kind: "video", title: "On signe qui en 2027 ?", genre: null, file: "/demo/presentation.mp4", at: "2026-11-30T12:00:00+01:00", likes: 40,
      caption: "On ouvre 3 places en management pour 2027. Envoyez vos sons en message.",
      source: ["Son : « Knowledge Is Painful » de Deadman & Digi Hartatak feat. MC J-Me · CC BY 3.0", IA + "knowledge_is_painful"] }],
  },
  {
    id: "d-dlx", handle: "dlx-beats", displayName: "DLX Beats", category: "beatmaker", city: "Paris 19e", remote: true, followersCount: 1840, isPro: true,
    bio: "Beatmaker drill et trap. Placements sur 2 projets indé en 2026. Instrus en location ou exclu, séances de prod dans mon home studio.",
    avatar: false, banner: ["#1c2a8a", "#070b24"], since: "2026-09", resp: "~1 h", jobs: 63, rating: [4.9, 41], tags: ["Drill", "Trap", "Exclus"],
    reviews: [
      ["tiago", 5, "Instru en exclu livrée avec les pistes séparées. Rien à redire.", "Instru en exclusif", "2026-12-13"],
      ["kenza-visuals", 5, "Il m'a fait une prod pour un clip de marque en 3 jours.", "Instru sur mesure", "2026-11-28"],
    ],
    services: [["Séance de prod avec moi", 4000, "l'heure", false], ["Instru sur mesure", 25000, null, true]],
    works: [
      { kind: "audio", title: "Nuit blanche", genre: "Drill", file: "/demo/nuit-blanche.mp3", at: "2026-12-16T22:00:00+01:00", likes: 211,
        caption: "Exclu vendue, merci à l'acheteur 🙏 il en reste d'autres dans la boutique." },
      { kind: "audio", title: "Périph", genre: "Trap", file: "/demo/periph.mp3", at: "2026-12-08T22:00:00+01:00", likes: 174 },
    ],
  },
  {
    id: "d-oeil", handle: "oeil-noir-films", displayName: "Œil Noir Films", category: "clippeur", city: "Lyon", remote: false, followersCount: 2310, isPro: true,
    bio: "Clips, visualizers et live sessions. Équipe de 3. Je me déplace partout en France, frais de route en plus.",
    avatar: true, banner: ["#2b2b2b", "#060606"], since: "2026-09", resp: "~4 h", jobs: 37, rating: [4.9, 29], tags: ["Clips", "Live sessions", "Étalonnage"],
    reviews: [["nyla-k", 5, "La live session a fait 10 fois plus de vues que mes clips d'avant.", "Live session", "2026-12-12"]],
    services: [["Clip, 1 jour de tournage", 45000, null, false], ["Live session", 25000, null, false], ["Visualizer", 15000, null, true]],
    works: [{ kind: "video", title: "Showreel 2026", genre: null, file: "/demo/showreel-clips.mp4", at: "2026-12-01T12:00:00+01:00", likes: 302,
      caption: "Une année de tournages. Planning de février ouvert.",
      source: ["Son : « Get Back » de MC J-Me · CC BY 3.0", IA + "Jaime"] }],
  },
  {
    id: "d-sana", handle: "sana-972", displayName: "Sana", category: "artiste", city: "Fort-de-France", remote: true, followersCount: 640, isPro: false,
    bio: "Dancehall, afro, shatta 🇲🇶 Je bosse à distance avec des beatmakers de l'Hexagone. Premier EP « Doubout » le 9 janvier.",
    cover: "cover-sana.jpg", avatar: false, banner: ["#ff8c3c", "#5a0f3c"], since: "2026-10", resp: "~6 h", jobs: 4, rating: [5, 3], tags: ["Dancehall", "Afro", "Shatta"],
    reviews: [["kayo-prod", 5, "Refrain posé en une journée, énergie folle.", "Featuring", "2026-12-09"]],
    services: [["Featuring", 10000, "par titre", true], ["Refrain / hook", 7000, "par titre", true]],
    works: [
      { kind: "image", title: "Doubout, mon premier EP", genre: "Dancehall", file: "/demo/cover-sana.jpg", at: "2026-12-20T19:00:00+01:00", likes: 87,
        caption: "Cover dévoilée 🌴 sortie le 9 janvier. Merci @mara-graph", credits: [["cover", "mara-graph"]],
        comments: [["nyla-k", "Trop hâte !!"], ["mara-graph", "Fière de ce projet 💛"], ["bloc-2-booking", "On en parle en message ?"]] },
    ],
  },
  {
    id: "d-lenny", handle: "lenny-mix", displayName: "Lenny Mix", category: "studio", city: "Toulouse", remote: true, followersCount: 418, isPro: true,
    bio: "Ingé son mix & master, 10 ans d'expérience. 100 % à distance : tu m'envoies tes pistes, je te renvoie un son prêt pour les plateformes.",
    avatar: false, banner: ["#0f5c4a", "#04140f"], since: "2026-10", resp: "~2 h", jobs: 27, rating: [4.9, 19], tags: ["Mix", "Master", "À distance"],
    reviews: [
      ["roxane-lmb", 5, "Il a sauvé une prise de voix enregistrée dans ma chambre.", "Mix + master", "2026-12-11"],
      ["sana-972", 5, "Rendu en 3 jours, 2 retouches gratuites comme prévu.", "Mix + master", "2026-11-25"],
    ],
    services: [["Mix + master", 8000, "par titre", true], ["Master seul", 3000, "par titre", true]],
    works: [
      { kind: "audio", title: "Avant / après mix", genre: null, file: "/demo/avant-apres-mix.mp3", at: "2026-12-19T13:00:00+01:00", likes: 74,
        caption: "16 s de prise brute, puis le même passage mixé. Écoutez au casque 🎧",
        source: ["Son : « Get Back » de MC J-Me · CC BY 3.0", IA + "Jaime"],
        comments: [["tiago", "La différence c'est la nuit et le jour"], ["kayo-prod", "Le bas du spectre 👌"]] },
    ],
  },
  {
    id: "d-hangar", handle: "le-hangar-studio", displayName: "Le Hangar", category: "studio", city: "Nantes", remote: false, followersCount: 1530, isPro: true,
    bio: "Studio d'enregistrement dans un ancien hangar de l'île de Nantes. 2 cabines, une grande pièce pour les groupes, parking gratuit.",
    cover: "photo-hangar.jpg", avatar: true, banner: ["#5c3a14", "#120b04"], since: "2026-09", resp: "~1 h", jobs: 92, rating: [4.7, 58], tags: ["Enregistrement", "Groupes", "Résidences"],
    reviews: [["yanis-bzh", 4.5, "Grand espace, bon accueil. Un peu loin du tram le soir.", "Enregistrement", "2026-12-03"]],
    services: [["Enregistrement avec ingé", 4500, "l'heure", false], ["Journée studio", 30000, "la journée", false]],
    works: [
      { kind: "image", title: "Nouvelle console", genre: null, file: "/demo/photo-hangar.jpg", at: "2026-12-18T10:00:00+01:00", likes: 119,
        caption: "La nouvelle console est posée. Premières séances dessus la semaine prochaine, il reste des créneaux.",
        comments: [["lenny-mix", "Belle bête !"], ["studio-sud-side", "Félicitations l'équipe 👏"]] },
    ],
  },
  {
    id: "d-yanis", handle: "yanis-bzh", displayName: "Yanis", category: "artiste", city: "Lannion", remote: true, followersCount: 34, isPro: false,
    bio: "17 ans, rap depuis 2 ans. Première vraie séance studio faite en novembre. Je cherche des gens motivés en Bretagne.",
    cover: "cover-maree.jpg", avatar: false, banner: ["#0a4650", "#030f12"], since: "2026-11", resp: "~1 j", jobs: 0, rating: null, tags: ["Rap", "Boom bap"],
    reviews: [],
    services: [],
    works: [
      { kind: "video", title: "Freestyle au port", genre: "Rap", file: "/demo/freestyle-yanis.mp4", at: "2026-12-20T22:10:00+01:00", likes: 12,
        caption: "Premier post ici. Soyez indulgents 🙏 prod boom bap maison",
        source: ["Voix : « Bass In Your Face » de Donnie Ozone · CC BY 3.0", IA + "BassInYourFaceAcapellaTrapStyle140BPMCCBY"],
        comments: [["kayo-prod", "Bienvenue ! Si tu veux on fait une séance ensemble"], ["tiago", "Force à toi frérot"]] },
      { kind: "image", title: "Marée basse (projet)", genre: "Drill", file: "/demo/cover-maree.jpg", at: "2026-12-14T17:00:00+01:00", likes: 9,
        caption: "Mon projet pour 2027. 6 titres, il me manque 2 prods.", credits: [["cover", "noir-ivoire"], ["feat", "tiago"]] },
    ],
  },
  {
    id: "d-kenza", handle: "kenza-visuals", displayName: "Kenza", category: "clippeur", city: "Strasbourg", remote: false, followersCount: 276, isPro: false,
    bio: "Vidéaste freelance. Clips à petit budget, tournés au gimbal et au drone. Je me déplace dans tout le Grand Est.",
    avatar: false, banner: ["#7a3a0a", "#180a02"], since: "2026-11", resp: "~3 h", jobs: 5, rating: [4.6, 4], tags: ["Clips", "Drone", "Petit budget"],
    reviews: [["roxane-lmb", 4.5, "Clip tourné en une demi-journée, rendu propre pour le prix.", "Clip petit budget", "2026-12-07"]],
    services: [["Clip petit budget", 25000, "demi-journée", false], ["Plans drone", 9000, null, false]],
    works: [
      { kind: "video", title: "Extrait de clip", genre: null, file: "/demo/clip-kenza.mp4", at: "2026-12-17T21:00:00+01:00", likes: 58,
        caption: "Tourné en 4 h avec un budget de 250 €. Tout est possible.",
        source: ["Son : « Go On and Get It » de MC J-Me, arrangé par Digi Hartatak · CC BY 3.0", IA + "go_on_and_get_it"],
        comments: [["oeil-noir-films", "Joli travail sur les transitions"], ["nyla-k", "On doit bosser ensemble"]] },
    ],
  },
  {
    id: "d-milo", handle: "beatsbymilo", displayName: "beatsbymilo", category: "beatmaker", city: "Bordeaux", remote: true, followersCount: 735, isPro: false,
    bio: "19 ans, FL Studio depuis la 4e. Trap mélodique et R&B. Instrus en location pas chères pour les artistes qui débutent.",
    cover: "cover-beattape.jpg", avatar: false, banner: ["#3d1a6b", "#0b0614"], since: "2026-10", resp: "~2 h", jobs: 18, rating: [4.7, 12], tags: ["Trap mélodique", "R&B", "Petits prix"],
    reviews: [["yanis-bzh", 5, "Location à 15 € pour mon premier son, merci frère.", "Instru en location", "2026-12-01"]],
    services: [["Instru sur mesure", 8000, null, true]],
    works: [
      { kind: "image", title: "Beat tape vol. 1", genre: "Trap", file: "/demo/cover-beattape.jpg", at: "2026-12-16T18:00:00+01:00", likes: 66,
        caption: "12 instrus dispo dans la boutique, location à partir de 15 €.", comments: [["sana-972", "Orage 🔥"]] },
      { kind: "audio", title: "Orage (extrait)", genre: "Trap", file: "/demo/beat-orage.mp3", at: "2026-12-09T18:00:00+01:00", likes: 48 },
    ],
  },
  {
    id: "d-roxane", handle: "roxane-lmb", displayName: "Roxane", category: "artiste", city: "Limoges", remote: true, followersCount: 158, isPro: false,
    bio: "Slam et rap à texte. Scènes ouvertes un peu partout en Nouvelle-Aquitaine. J'écris aussi pour les autres.",
    avatar: false, banner: ["#6b0f2a", "#14030a"], since: "2026-11", resp: "~4 h", jobs: 3, rating: [5, 2], tags: ["Slam", "Rap à texte", "Écriture"],
    reviews: [["tiago", 5, "Elle m'a aidé à finir un couplet bloqué depuis des semaines.", "Atelier d'écriture", "2026-12-15"]],
    services: [["Atelier d'écriture en visio", 3000, "l'heure", true], ["Texte sur mesure", 7000, "par titre", true]],
    works: [
      { kind: "image", title: "Porcelaine", genre: "Autre", file: "/demo/texte-roxane.jpg", at: "2026-12-19T09:00:00+01:00", likes: 44,
        caption: "Un extrait du texte que je joue samedi à la scène ouverte du Bistrot.",
        comments: [["nyla-k", "Frissons"], ["yanis-bzh", "Trop fort la dernière ligne"]] },
    ],
  },
  {
    id: "d-noir", handle: "noir-ivoire", displayName: "Noir Ivoire", category: "graphiste", city: "Montpellier", remote: true, followersCount: 890, isPro: true,
    bio: "Studio de design pour la musique : pochettes, identités d'artistes, merch. Photo argentique sur demande.",
    avatar: true, banner: ["#3a3a36", "#0c0c0b"], since: "2026-09", resp: "~1 j", jobs: 31, rating: [4.8, 22], tags: ["Pochettes", "Identité", "Merch"],
    reviews: [["bloc-2-booking", 5, "Identité complète pour un de nos artistes, du logo au merch.", "Identité d'artiste", "2026-11-20"]],
    services: [["Pochette d'EP / album", 25000, null, true], ["Identité d'artiste", 60000, null, true]],
    works: [
      { kind: "image", title: "Écho — EP", genre: null, file: "/demo/cover-echo.jpg", at: "2026-12-13T12:00:00+01:00", likes: 81,
        caption: "Pochette pour un projet électro-rap montpelliérain. Sérigraphie à venir." },
      { kind: "image", title: "Marée basse", genre: null, file: "/demo/cover-maree.jpg", at: "2026-12-06T12:00:00+01:00", likes: 52,
        caption: "Proposition pour le projet de @yanis-bzh 🌊" },
    ],
  },
];

const nameOf = (handle: string) => raw.find((r) => r.handle === handle)?.displayName ?? handle;

export const DEMO_CREATORS: Creator[] = raw.map(({ avatar, cover, banner, since, resp, jobs, rating, tags, reviews, ...c }) => ({
  ...c,
  avatarUrl: avatar ? `/demo/avatars/${c.handle}.jpg` : null,
  coverUrl: cover ? `/demo/${cover}` : null,
  profile: {
    banner, memberSince: since, responseTime: resp, completedJobs: jobs, tags,
    rating: rating ? { average: rating[0], count: rating[1] } : null,
    reviews: reviews.map(([handle, stars, text, service, at]): Review => ({
      authorHandle: handle, authorName: nameOf(handle), rating: stars, text, service, createdAt: at,
    })),
  },
  hasPayments: true,
  services: c.services.map(([title, priceCents, unit, remoteOk], i) => ({
    id: `${c.id}-s${i}`, creatorId: c.id, title, priceCents, unit, remoteOk,
  })),
  works: c.works.map((w, i) => ({
    id: `${c.id}-w${i}`,
    kind: w.kind,
    title: w.title,
    genre: w.genre,
    caption: w.caption ?? null,
    createdAt: w.at,
    fileUrl: w.file ?? null,
    likeCount: w.likes,
    viewCount: w.views ?? w.likes * 9 + 40,
    source: w.source ? { label: w.source[0], url: w.source[1] } : null,
    repostCount: Math.round(w.likes / 6),
    credits: (w.credits ?? []).map(([role, handle]) => ({ role, handle, name: nameOf(handle) })),
    comments: (w.comments ?? []).map(([handle, body], j): Comment => ({
      id: `${c.id}-w${i}-c${j}`, authorHandle: handle, authorName: nameOf(handle), body, createdAt: w.at,
    })),
  })),
}));

/** Toutes les publications de démo, les plus récentes d'abord. */
export const DEMO_POSTS: Post[] = DEMO_CREATORS.flatMap(({ services: _s, works, ...author }) =>
  works.map((w) => ({ ...w, author })),
).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

/** Republications de démo : les plus gros comptes poussent les pépites. */
export const DEMO_REPOSTS: Record<string, string[]> = {
  "dlx-beats": ["d-tiago-w0", "d-nyla-w0"],
  "studio-sud-side": ["d-tiago-w1"],
  "oeil-noir-films": ["d-nyla-w1", "d-kenza-w0"],
  "le-hangar-studio": ["d-yanis-w0"],
  "lenny-mix": ["d-roxane-w0"],
  "bloc-2-booking": ["d-sana-w0"],
};

/** Boutique d'instrus de démo. Les extraits portent un petit carillon en filigrane. */
const beat = (
  id: string, handle: string, title: string, genre: string, bpm: number, musicalKey: string, file: string,
  lease: number, exclusive: number, at: string, sold = false,
): Beat => {
  const c = raw.find((r) => r.handle === handle)!;
  return {
    id, creatorId: c.id, creatorHandle: handle, creatorName: c.displayName, title, genre, bpm, musicalKey,
    previewUrl: `/demo/${file}`, leaseCents: lease, exclusiveCents: exclusive, exclusiveSold: sold, createdAt: at,
  };
};

export const DEMO_BEATS: Beat[] = [
  beat("b-banlieue", "dlx-beats", "Banlieue grise", "Drill", 144, "Si bémol mineur", "beat-banlieue.mp3", 3000, 18000, "2026-12-19T20:00:00+01:00"),
  beat("b-brume", "dlx-beats", "Brume", "Trap", 130, "Fa dièse mineur", "beat-brume.mp3", 2500, 15000, "2026-12-14T20:00:00+01:00"),
  beat("b-nuit", "dlx-beats", "Nuit blanche", "Drill", 142, "Fa mineur", "nuit-blanche.mp3", 3000, 20000, "2026-12-10T20:00:00+01:00", true),
  beat("b-vinyle", "kayo-prod", "Vinyle", "Boom bap", 88, "Sol mineur", "beat-vinyle.mp3", 2000, 12000, "2026-12-19T11:00:00+01:00"),
  beat("b-ocean", "kayo-prod", "Océan", "R&B", 78, "Ré majeur", "beat-ocean.mp3", 2500, 14000, "2026-12-16T11:00:00+01:00"),
  beat("b-orage", "beatsbymilo", "Orage", "Trap", 150, "Mi mineur", "beat-orage.mp3", 1500, 9000, "2026-12-16T18:00:00+01:00"),
  beat("b-velours", "beatsbymilo", "Velours", "R&B", 88, "La bémol majeur", "beat-velours.mp3", 1500, 8000, "2026-12-12T18:00:00+01:00"),
  beat("b-soleil", "kayo-prod", "Soleil de Brest", "Afro", 106, "La majeur", "beat-soleil.mp3", 2000, 12000, "2026-12-11T11:00:00+01:00"),
];

/** Notifications d'exemple, comme si tu étais Tiago. */
export const DEMO_NOTIFICATIONS: Notification[] = ([
  { id: "n1", kind: "like", who: { handle: "nyla-k", name: "Nyla K" }, text: "et 48 autres personnes aiment « Freestyle dans la cuisine »", href: "/c/tiago#post-d-tiago-w0", at: "2026-12-20T22:40:00+01:00" },
  { id: "n2", kind: "comment", who: { handle: "dlx-beats", name: "DLX Beats" }, text: "a commenté : « Ça tue, on fait le son en entier ? »", href: "/c/tiago#post-d-tiago-w0", at: "2026-12-20T21:15:00+01:00" },
  { id: "n3", kind: "follow", who: { handle: "le-hangar-studio", name: "Le Hangar" }, text: "s'est abonné à toi", href: "/c/le-hangar-studio", at: "2026-12-20T18:02:00+01:00" },
  { id: "n4", kind: "credit", who: { handle: "yanis-bzh", name: "Yanis" }, text: "t'a crédité en feat sur « Marée basse (projet) »", href: "/c/yanis-bzh", at: "2026-12-20T12:30:00+01:00" },
  { id: "n5", kind: "booking", who: { handle: "lenny-mix", name: "Lenny Mix" }, text: "a accepté ta réservation : mix d'un titre, samedi", href: "/profil/reservations", at: "2026-12-19T19:45:00+01:00" },
  { id: "n6", kind: "follow", who: { handle: "roxane-lmb", name: "Roxane" }, text: "s'est abonnée à toi", href: "/c/roxane-lmb", at: "2026-12-19T10:10:00+01:00" },
] as Notification[]).map((n) => ({
  ...n,
  who: { ...n.who, avatarUrl: DEMO_CREATORS.find((c) => c.handle === n.who.handle)?.avatarUrl ?? null },
}));

export const DEMO_CONVERSATIONS: ConversationSummary[] = [
  { id: "demo-dlx", otherName: "DLX Beats", otherHandle: "dlx-beats", lastMessage: "Je t'envoie le pack d'instrus ce soir.", lastAt: "2026-12-20T09:12:00+01:00" },
  { id: "demo-sud", otherName: "Studio Sud Side", otherHandle: "studio-sud-side", lastMessage: "Tu peux passer jeudi pour la prise de voix ?", lastAt: "2026-12-19T18:40:00+01:00" },
  { id: "demo-mara", otherName: "Mara Graph", otherHandle: "mara-graph", lastMessage: "Voici 3 pistes pour ta cover.", lastAt: "2026-12-15T14:05:00+01:00" },
];

export const DEMO_MESSAGES: Record<string, Message[]> = {
  "demo-dlx": [
    { id: "1", mine: true, body: "Salut, j'ai écouté Nuit blanche, t'as d'autres instrus dans ce style ?", createdAt: "2026-12-20T08:50:00+01:00" },
    { id: "2", mine: false, body: "Yes, j'en ai 4 ou 5. Je t'envoie le pack d'instrus ce soir.", createdAt: "2026-12-20T09:12:00+01:00" },
  ],
  "demo-sud": [{ id: "1", mine: false, body: "Tu peux passer jeudi pour la prise de voix ?", createdAt: "2026-12-19T18:40:00+01:00" }],
  "demo-mara": [{ id: "1", mine: false, body: "Voici 3 pistes pour ta cover.", createdAt: "2026-12-15T14:05:00+01:00" }],
};
