import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conditions générales d'utilisation" };

export default function Cgu() {
  return (
    <>
      <h1>Conditions générales d&apos;utilisation</h1>
      <p>Brouillon du 21 décembre 2026.</p>

      <h2>1. UTUZIC en deux mots</h2>
      <p>
        UTUZIC est un réseau social 100 % musique, édité par [nom de la société] (voir les{" "}
        <a href="/mentions-legales">mentions légales</a>). Les <strong>créateurs</strong> (artistes, beatmakers,
        studios, clippeurs, ingés son, graphistes, managers) y publient leur travail et proposent des prestations.
        Les <strong>découvreurs</strong> écoutent, suivent et soutiennent les pépites. En créant un compte, tu acceptes ces conditions.
      </p>

      <h2>2. Ton compte</h2>
      <ul>
        <li>Il faut avoir au moins 15 ans. Avant 18 ans, réserver ou vendre une prestation demande l&apos;accord d&apos;un parent.</li>
        <li>Un compte par personne, avec des informations vraies. Ne te fais pas passer pour quelqu&apos;un d&apos;autre.</li>
        <li>La connexion se fait par lien envoyé par e-mail : garde l&apos;accès à ta boîte mail pour toi.</li>
        <li>Tu peux supprimer ton compte quand tu veux en nous écrivant.</li>
      </ul>

      <h2>3. Pro vérifié ou particulier</h2>
      <p>
        Le badge « Pro vérifié » veut dire qu&apos;on a contrôlé le numéro SIRET du créateur. Les autres créateurs sont
        affichés « Particulier ». Quand tu achètes une prestation à un particulier, les règles du droit de la
        consommation (comme le droit de rétractation) ne s&apos;appliquent pas : c&apos;est rappelé au moment de réserver.
      </p>

      <h2>4. Ce que tu publies</h2>
      <ul>
        <li>Tu restes propriétaire de tes sons, vidéos, images et textes.</li>
        <li>
          Tu nous donnes le droit, gratuit et mondial, de les héberger, les afficher et les diffuser dans UTUZIC (et dans
          nos contenus de promotion, en te créditant) tant qu&apos;ils sont en ligne. Ce droit s&apos;arrête quand tu les supprimes.
        </li>
        <li>
          Tu ne publies que ce que tu as le droit de publier : ton propre travail, des samples et instrus dont tu as la
          licence, et tu crédites tes collaborateurs. Une prod utilisée sans accord du beatmaker est retirée.
        </li>
        <li>
          Interdit : contenus violents ou haineux, harcèlement, contenus sexuels, arnaques, spam, données personnelles
          d&apos;autrui, et tout ce qui est illégal.
        </li>
      </ul>

      <h2>5. Modération</h2>
      <p>
        Chacun peut signaler une publication, un commentaire ou un profil avec le bouton drapeau. L&apos;équipe relit
        chaque signalement, en général sous 24 h. On peut masquer ou supprimer un contenu, et suspendre un compte en cas
        d&apos;abus grave ou répété. On t&apos;explique pourquoi, et tu peux contester en écrivant à [adresse e-mail de contact].
      </p>

      <h2>6. Réservations et achats</h2>
      <ul>
        <li>
          Le contrat de prestation (enregistrement, mix, clip, cover, location ou achat d&apos;instru…) est conclu
          entre le client et le créateur. UTUZIC met en relation, encaisse le paiement et le reverse au créateur.
        </li>
        <li>
          Le client paie le prix fixé par le créateur, plus des frais de service UTUZIC, affichés avant de payer : 8 % pendant l&apos;offre de lancement (jusqu&apos;aux [1 000] premières réservations sur UTUZIC), puis 12 %.
          Le créateur reçoit son prix en entier.
        </li>
        <li>
          L&apos;argent est gardé jusqu&apos;à ce que le créateur marque la prestation « terminée », puis il lui est viré.
          Les paiements passent par Stripe : [conditions à compléter à l&apos;activation des paiements].
        </li>
        <li>
          Annulation : [règles à fixer, par exemple remboursement intégral jusqu&apos;à 48 h avant un créneau studio].
          Face à un créateur pro, le client particulier a 14 jours pour se rétracter, sauf si la prestation a été
          entièrement exécutée avec son accord avant la fin de ce délai.
        </li>
        <li>
          En cas de litige, écris-nous à [adresse e-mail de contact] : on bloque le virement le temps de trouver une
          solution. Tu peux aussi saisir gratuitement le médiateur de la consommation [nom à compléter].
        </li>
      </ul>

      <h2>7. Classement et mise en avant</h2>
      <p>
        Le fil « Découvrir » met en avant les créateurs de moins de 1 000 abonnés, des plus récents aux plus anciens.
        La recherche trie par pertinence du texte, catégorie, ville et statut pro. Les mises en avant payantes, quand
        elles existeront, seront signalées comme telles.
      </p>

      <h2>8. Programme Parrains</h2>
      <p>
        Les récompenses des parrains se calculent sur les inscrits vérifiés amenés avec leur code. Les inscriptions
        fausses ou en double ne comptent pas et peuvent faire perdre les récompenses.
      </p>

      <h2>9. Responsabilité</h2>
      <p>
        UTUZIC héberge les contenus de ses membres sans les relire avant publication : chacun est responsable de ce
        qu&apos;il publie. On retire rapidement tout contenu illicite qui nous est signalé. On fait de notre mieux pour
        que le service marche sans coupure, sans pouvoir le garantir.
      </p>

      <h2>10. Changements et droit applicable</h2>
      <p>
        Si ces conditions changent, on te prévient dans l&apos;application au moins 15 jours avant. Elles sont soumises
        au droit français.
      </p>
    </>
  );
}
