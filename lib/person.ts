type Facts = { name: string; title: string; location: string | null; githubUrl: string | null; linkedinUrl: string | null; languages: string[] };

/** Tells search engines whose site this is. It repeats only what the page already shows. */
export function personData({ name, title, location, githubUrl, linkedinUrl, languages }: Facts, siteUrl: string) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: title,
    url: siteUrl,
    address: location ?? undefined,
    knowsLanguage: languages,
    sameAs: [githubUrl, linkedinUrl].filter(Boolean),
  };
  // "<" is written as a code, so no text from the dashboard can close the script.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
