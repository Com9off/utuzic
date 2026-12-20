import type { Metadata } from "next";

export const metadata: Metadata = { title: "Confidentialité" };

export default function Confidentialite() {
  return (
    <>
      <h1>Politique de confidentialité</h1>
      <p>Brouillon du 21 décembre 2026. On a écrit ce texte simplement : si un point n&apos;est pas clair, écris-nous.</p>

      <h2>Qui est responsable de tes données</h2>
      <p>[Nom de la société], [adresse], joignable à [adresse e-mail de contact].</p>

      <h2>Ce qu&apos;on collecte, et pourquoi</h2>
      <ul>
        <li><strong>Ton compte</strong> : adresse e-mail, pseudo, nom affiché, ville, photo, bio. Pour te connecter et afficher ton profil.</li>
        <li><strong>Ce que tu publies</strong> : sons, vidéos, images, textes, commentaires, crédits. Pour les montrer aux autres membres, comme tu le demandes.</li>
        <li><strong>Ton activité</strong> : abonnements, j&apos;aime, republications, enregistrements, messages. Pour faire marcher le réseau.</li>
        <li><strong>Réservations et achats</strong> : prestations, dates, montants. Pour exécuter le contrat entre toi et le créateur, et pour nos obligations comptables.</li>
        <li><strong>Statut pro</strong> : numéro SIRET que tu nous donnes. Pour vérifier ton statut ; il n&apos;est jamais affiché.</li>
        <li><strong>Parrainage</strong> : le code parrain qui t&apos;a amené. Pour attribuer les récompenses du programme Parrains.</li>
        <li><strong>Signalements</strong> : ce que tu signales et pourquoi. Pour modérer ; la personne signalée ne sait pas que c&apos;est toi.</li>
      </ul>
      <p>
        On ne vend pas tes données et on ne fait pas de publicité ciblée. Les paiements par carte sont traités par
        Stripe : UTUZIC ne voit jamais ton numéro de carte.
      </p>

      <h2>Bases légales</h2>
      <p>
        L&apos;exécution du contrat (les CGU) pour le compte, les publications et les réservations ; nos obligations
        légales pour la facturation et la modération ; notre intérêt légitime pour la sécurité et la lutte contre les abus.
      </p>

      <h2>Qui reçoit tes données</h2>
      <ul>
        <li>Supabase (base de données et fichiers, serveurs à Paris).</li>
        <li>Vercel (hébergement du site, États-Unis : transfert encadré par les clauses contractuelles types de la Commission européenne et le Data Privacy Framework).</li>
        <li>Stripe (paiements et virements aux créateurs) : [à compléter à l&apos;activation des paiements].</li>
      </ul>

      <h2>Combien de temps</h2>
      <ul>
        <li>Compte et publications : tant que ton compte existe. Si tu le supprimes, tout part sous 30 jours.</li>
        <li>Factures et réservations : 10 ans (obligation comptable).</li>
        <li>Signalements : 1 an après leur traitement.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        On utilise seulement des cookies nécessaires : ta session de connexion et le code parrain d&apos;un lien
        d&apos;invitation (30 jours). Pas de cookie publicitaire ni de mesure d&apos;audience tierce, donc pas de bandeau à accepter.
      </p>

      <h2>Âge minimum</h2>
      <p>Il faut avoir au moins 15 ans pour créer un compte. Avant 18 ans, l&apos;accord d&apos;un parent est nécessaire pour réserver ou vendre une prestation.</p>

      <h2>Tes droits</h2>
      <p>
        Tu peux consulter, corriger, exporter ou supprimer tes données, et t&apos;opposer à un traitement, en écrivant à
        [adresse e-mail de contact]. On répond sous un mois. Si ça ne te suffit pas, tu peux saisir la CNIL (cnil.fr).
      </p>
    </>
  );
}
