import { NavBar } from "@/components/nav-bar";
import { getProfile } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const profile = await getProfile();
  return (
    <>
      <NavBar name={profile.shortName} />
      <main id="main">{children}</main>
      <footer className="container-page pt-24 pb-8">
        <p className="small dp-secondary border-t border-line pt-6">{[profile.name, profile.location].filter(Boolean).join(", ")}</p>
      </footer>
    </>
  );
}
