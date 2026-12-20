import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <>
      <h1>Mentions légales</h1>
      <p>Brouillon du 21 décembre 2026.</p>

      <h2>Éditeur du site et de l&apos;application</h2>
      <ul>
        <li>Raison sociale : [nom de la société, forme juridique]</li>
        <li>Capital social : [montant] €</li>
        <li>Siège social : [adresse]</li>
        <li>SIREN / RCS : [numéro, ville du greffe]</li>
        <li>N° de TVA intracommunautaire : [numéro, ou « TVA non applicable, art. 293 B du CGI »]</li>
        <li>Directeur de la publication : Clement Eriaud</li>
        <li>Contact : [adresse e-mail de contact]</li>
      </ul>

      <h2>Hébergement</h2>
      <ul>
        <li>Site et application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).</li>
        <li>Base de données et fichiers : Supabase Inc., serveurs situés à Paris (région eu-west-3, Amazon Web Services).</li>
      </ul>

      <h2>Propriété intellectuelle</h2>
      <p>
        La marque UTUZIC, le logo REC et l&apos;interface de l&apos;application appartiennent à l&apos;éditeur.
        Les sons, vidéos, images et textes publiés par les membres restent leur propriété : voir les{" "}
        <a href="/cgu">conditions générales d&apos;utilisation</a>.
      </p>

      <h2>Signaler un contenu</h2>
      <p>
        Chaque publication et chaque profil a un bouton « Signaler » (le petit drapeau). Tu peux aussi écrire à
        [adresse e-mail de contact] en indiquant le lien du contenu et la raison du signalement.
      </p>
    </>
  );
}
