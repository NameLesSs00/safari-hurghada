import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { locales, type AppLocale } from "@/src/i18n/routing";

const POLICY_CONTENT = {
  en: {
    title: "Cookie Policy",
    intro:
      "This policy explains how Safari Hurghada uses browser storage and analytics tools.",
    sections: [
      ["Essential storage", "We use browser storage for essential website functions such as keeping an admin sign-in active and remembering items you place in the shopping cart."],
      ["Analytics and advertising", "With your consent, Google Tag Manager may use analytics or advertising storage to measure website use and improve marketing. We set analytics and advertising consent to denied until you choose to accept."],
      ["Essential-only choice", "Choosing Essential only keeps analytics and advertising denied. Essential website functions will continue to work."],
      ["Consent duration", "Your consent choice is saved for up to 180 days. After that, the website asks for your choice again."],
      ["Change your choice", "Use Cookie settings in the footer at any time to accept all optional cookies or switch back to Essential only."],
    ],
  },
  de: {
    title: "Cookie-Richtlinie",
    intro:
      "Diese Richtlinie erklärt, wie Safari Hurghada Browser-Speicher und Analysewerkzeuge verwendet.",
    sections: [
      ["Essentieller Speicher", "Wir verwenden Browser-Speicher für wesentliche Funktionen, zum Beispiel zur aktiven Admin-Anmeldung und zum Merken von Warenkorb-Artikeln."],
      ["Analyse und Werbung", "Mit Ihrer Zustimmung kann Google Tag Manager Analyse- oder Werbespeicher zur Messung und Verbesserung des Angebots verwenden. Bis zur Zustimmung bleiben beide Funktionen verweigert."],
      ["Nur essenzielle", "Die Auswahl Nur essenzielle hält Analyse und Werbung weiterhin verweigert. Wesentliche Website-Funktionen bleiben verfügbar."],
      ["Speicherdauer", "Ihre Auswahl wird bis zu 180 Tage gespeichert. Danach fragt die Website erneut nach Ihrer Zustimmung."],
      ["Auswahl ändern", "Verwenden Sie jederzeit Cookie-Einstellungen in der Fußzeile, um alle optionalen Cookies zu akzeptieren oder auf Nur essenzielle zu wechseln."],
    ],
  },
  fr: {
    title: "Politique relative aux cookies",
    intro:
      "Cette politique explique comment Safari Hurghada utilise le stockage du navigateur et les outils d'analyse.",
    sections: [
      ["Stockage essentiel", "Nous utilisons le stockage du navigateur pour les fonctions essentielles, notamment maintenir une connexion administrateur active et mémoriser les éléments du panier."],
      ["Analyse et publicité", "Avec votre accord, Google Tag Manager peut utiliser le stockage analytique ou publicitaire pour mesurer l'utilisation du site et améliorer le marketing. Ces usages restent refusés jusqu'à votre acceptation."],
      ["Essentiels uniquement", "L'option Essentiels uniquement maintient l'analyse et la publicité refusées. Les fonctions essentielles restent disponibles."],
      ["Durée du consentement", "Votre choix est enregistré jusqu'à 180 jours. Le site demandera ensuite à nouveau votre accord."],
      ["Modifier votre choix", "Utilisez Paramètres des cookies dans le pied de page pour accepter tous les cookies facultatifs ou revenir aux essentiels uniquement."],
    ],
  },
  pl: {
    title: "Polityka cookies",
    intro:
      "Ta polityka wyjaśnia, jak Safari Hurghada korzysta z pamięci przeglądarki i narzędzi analitycznych.",
    sections: [
      ["Pamięć niezbędna", "Używamy pamięci przeglądarki do niezbędnych funkcji, takich jak utrzymanie logowania administratora i zapamiętanie produktów w koszyku."],
      ["Analityka i reklamy", "Za zgodą Google Tag Manager może korzystać z pamięci analitycznej lub reklamowej do pomiaru i ulepszania serwisu. Do czasu zgody pozostają one ustawione jako odmowa."],
      ["Tylko niezbędne", "Wybór Tylko niezbędne utrzymuje odmowę dla analityki i reklam. Niezbędne funkcje serwisu nadal działają."],
      ["Okres zgody", "Twój wybór jest zapisywany maksymalnie przez 180 dni. Następnie serwis ponownie poprosi o wybór."],
      ["Zmiana wyboru", "W każdej chwili użyj opcji Ustawienia cookies w stopce, aby zaakceptować wszystkie opcjonalne pliki cookie lub wrócić do opcji Tylko niezbędne."],
    ],
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as AppLocale)) return {};
  const content = POLICY_CONTENT[locale as keyof typeof POLICY_CONTENT];
  return { title: content.title };
}

export default async function CookiePolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as AppLocale)) notFound();
  const content = POLICY_CONTENT[locale as keyof typeof POLICY_CONTENT];

  return (
    <main className="mx-auto min-h-[60vh] max-w-3xl px-5 py-16 sm:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">{content.title}</h1>
      <p className="mt-4 leading-7 text-slate-600">{content.intro}</p>
      <div className="mt-8 space-y-6">
        {content.sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-lg font-bold text-slate-900">{heading}</h2>
            <p className="mt-2 leading-7 text-slate-600">{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
