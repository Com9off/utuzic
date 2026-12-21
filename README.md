# UTUZIC

Le réseau social 100 % musique : les créateurs (artistes, beatmakers, studios, clippeurs, graphistes, managers) y montrent leur travail et se font réserver, les découvreurs y dénichent les pépites avant tout le monde.

## Ce que fait la V1

- Accueil avec choix du compte : « Je crée » ou « Je découvre ».
- **Découvrir** : le fil des dernières publications des pépites (moins de 1 000 abonnés), avec vidéos, sons et bouton Suivre.
- **Réagir** : j'aime, commentaires, republier, partager et enregistrer. Les publications republiées apparaissent dans « Republié » sur le profil.
- Une seule écoute à la fois : lancer un son ou une vidéo arrête celle d'avant.
- **Publier avec REC** : filmer un freestyle directement depuis le téléphone (3 minutes maximum, arrêt automatique), ou ajouter un son, un clip ou une image, et **créditer les collaborateurs** (prod, studio, mix, clip, cover, feat). Chacun à sa place : la publication apparaît aussi dans « Crédité sur » sur le profil du beatmaker, du studio, etc.
- **Badge « découvert à X abonnés »** : enregistré au moment où l'on suit un créateur.
- **Rechercher** : par nom ou ville, par catégorie, et filtre « à distance ».
- **Profil créateur** : présentation, abonnés, services avec tarifs, publications et crédits.
- **Boutique d'instrus** : les beatmakers vendent leurs instrus en location ou en exclusif ; l'acheteur écoute un extrait, paie, puis télécharge le fichier complet (lien sécurisé). Le beatmaker est payé tout de suite.
- **Réservation** : choix du jour et du créneau (les créneaux déjà pris sont barrés), nombre d'heures pour les séances studio, à distance ou sur place, frais de service payés par le client : 8 % en offre de lancement, puis 12 % automatiquement après 1 000 réservations (taux et seuil dans `src/lib/config.ts`), paiement Stripe.
- Côté créateur : modifier son profil, ajouter ses services, accepter, refuser (remboursement) ou terminer une réservation (l'argent est alors versé au créateur).
- **Commandes (prestations à distance ou sur place)** : chaque réservation a son espace (`/profil/reservations/[id]`) avec le brief, les échanges et les fichiers par lien (Drive, WeTransfer, Dropbox : rien n'est stocké chez UTUZIC). Le créateur accepte sous 48 h (sinon remboursement), livre, le client valide ou demande une retouche (2 incluses) ; le créateur est payé à la validation ou 72 h après la livraison sans réponse. Litige : l'argent reste bloqué, un admin tranche dans Modération. Tâche planifiée Vercel `/api/cron/commandes` (variable `CRON_SECRET`). En démo, une commande d'exemple (mix chez Lenny Mix) se joue des deux côtés.
- **Ma playlist** : bouton « Playlist » sur chaque son ou freestyle, onglet Playlist dans le profil, lecture à la suite avec un mini-lecteur au-dessus des onglets. Les freestyles sont lus par leur piste son, et les commandes de l'écran verrouillé passent par la Media Session (fiable dans Safari ; une appli ajoutée à l'écran d'accueil iOS peut couper le son au verrouillage).
- **Pro ou particulier** : un badge « Pro » (SIRET vérifié par UTUZIC) ou « Particulier » sur chaque créateur, et un filtre « Seulement les pros vérifiés » dans la recherche. Pour valider un pro, voir `supabase/migrations/0006_pros.sql`.
- **Signalements et modération** : un drapeau sur chaque publication et chaque profil, et une page `/admin/signalements` pour masquer un contenu ou classer le signalement. Pour devenir admin : `update profiles set is_admin = true where handle = 'ton-pseudo';` dans le SQL Editor.
- **Navigation façon TikTok** : 5 onglets (Accueil, Découvrir, REC, Messages, Profil). Accueil (`/accueil`) est un fil vertical plein écran avec « Abonnements », « Pour toi » et « En feu », lecture automatique (muette jusqu'au premier toucher) et boutons à droite de la vidéo. Découvrir regroupe la recherche, les métiers, les styles et les classements. Messages regroupe messages, notifications et réservations.
- **En feu** : en haut de Découvrir et sur `/en-feu`, les publications des 7 derniers jours qui font le plus réagir (j'aime, commentaires ×2, republications ×3) par rapport à leurs lectures, tous comptes confondus, avec filtres métier et ville, et le badge « Pépite n°1 de la semaine ». Calcul dans `src/lib/trending.ts`.
- **Styles** : UTUZIC reste centré sur les musiques urbaines. Chaque publication peut porter un style (liste dans `src/lib/styles.ts`), filtrable dans Découvrir, En feu et la recherche.
- **Pages légales (brouillons)** : `/cgu`, `/mentions-legales`, `/confidentialite`. Les champs entre crochets sont à compléter après l'immatriculation de la société.
- **Mes réservations et achats** : les séances réservées et les instrus achetées, avec téléchargement.
- **Programme Parrains** (30 pros sur invitation) : code parrain et lien d'invitation, compteur d'inscrits vérifiés, paliers 50 / 200 / 500 / 1 000 et leurs récompenses. Pour nommer un parrain, voir `supabase/migrations/0003_parrains.sql`.
- **Messagerie** entre membres.
- Connexion sans mot de passe, par lien envoyé par e-mail.
- Site installable sur le téléphone comme une appli.

Pas dans la V1 : lives et battles, abonnement Pro, boosts, appli native sur les stores.

### Sons de la démo

Les instrus de la démo sont fabriquées pour l'occasion. Les morceaux de rap sont des sons libres de droits sous licence Creative Commons BY 3.0, crédités sur chaque publication :

- « Go On and Get It » de MC J-Me, arrangé par Digi Hartatak : https://archive.org/details/go_on_and_get_it
- « Knowledge Is Painful » de Deadman & Digi Hartatak feat. MC J-Me : https://archive.org/details/knowledge_is_painful
- « Get Back » de MC J-Me : https://archive.org/details/Jaime
- Voix « Bass In Your Face » de Donnie Ozone, posée sur une instru maison : https://archive.org/details/BassInYourFaceAcapellaTrapStyle140BPMCCBY

## Lancer le site en local

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000. Sans configuration, le site tourne en **mode démo** avec des créateurs et des prix d'exemple : tout se visite, les abonnements, j'aime, commentaires, réservations et achats sont gardés dans le navigateur, aucun paiement n'est fait. L'envoi d'une publication est désactivé en démo (le REC fonctionne quand même pour essayer).

## Brancher les vrais comptes (Supabase, gratuit)

1. Crée un projet sur [supabase.com](https://supabase.com) (offre gratuite).
2. Dans **SQL Editor**, colle et exécute `supabase/migrations/0001_init.sql`, puis `supabase/migrations/0002_reactions_beats.sql` (j'aime, commentaires, instrus, créneaux) `supabase/migrations/0003_parrains.sql` (programme Parrains) , `supabase/migrations/0004_reposts.sql` (republier) , `supabase/migrations/0005_securite.sql` `supabase/migrations/0006_pros.sql` `supabase/migrations/0007_moderation.sql` (signalements) `supabase/migrations/0008_en_feu.sql` (lectures), `0009_couverture.sql` (photo de couverture) `0010_decouvertes.sql` (badge découvreur permanent) `0011_playlist.sql` (Ma playlist) `0012_frais_lancement.sql` (compteur de réservations pour l'offre de lancement) et `0013_commandes.sql` (livraison, retouches, litiges). Ils créent les tables, les règles d'accès et le stockage des fichiers.
3. Dans **Authentication > URL Configuration**, ajoute `http://localhost:3000/auth/callback` (et l'adresse du site en ligne plus tard) aux Redirect URLs.
4. Copie `.env.example` en `.env.local` et remplis les trois variables Supabase (Project Settings > API).
5. Relance `npm run dev`.

## Brancher les paiements (Stripe)

Stripe ne coûte rien tant qu'il n'y a pas de paiement (commission par transaction seulement).

1. Crée un compte Stripe et active **Connect** (comptes Express).
2. Mets `STRIPE_SECRET_KEY` dans `.env.local` (clé de test d'abord).
3. Crée un webhook vers `https://ton-site/api/stripe/webhook` avec l'événement `checkout.session.completed`, et mets son secret dans `STRIPE_WEBHOOK_SECRET`. En local : `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Parcours d'argent : le client paie prestation + frais de service (8 % puis 12 %) sur le compte UTUZIC. Quand le créateur marque la prestation terminée, la part du créateur lui est virée sur son compte Stripe ; les frais restent à UTUZIC. S'il refuse, le client est remboursé.

Sans Stripe configuré, les réservations sont enregistrées comme simples demandes, sans paiement.

## Mettre en ligne

Le plus simple : [Vercel](https://vercel.com), en important ce dépôt et en recopiant les variables de `.env.local`. L'offre gratuite suffit pour tester ; elle est réservée aux projets non commerciaux, donc passer à l'offre Pro (environ 20 $/mois) au lancement public.

## Organisation du code

- `src/app` : les pages (Next.js, App Router). `src/app/(app)` contient les écrans avec la barre de navigation.
- `src/app/actions.ts` : toutes les actions (connexion, suivre, réserver, messages, paiements).
- `src/lib/data.ts` : lecture des données, depuis Supabase ou les données de démo.
- `src/lib/demo-data.ts` : créateurs d'exemple.
- `supabase/migrations` : schéma de la base.
- DA : noir nuit, pourpre néon, dégradés bleu et rouge, logo REC (couleurs dans `src/app/globals.css`).
