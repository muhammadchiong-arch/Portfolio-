import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Code, Database, FileText, LayoutDashboard, Mail, MapPin, Wrench } from "lucide-react";
import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { ContactForm } from "@/components/contact-form";
import { CopyEmail } from "@/components/copy-email";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { KeyWords, Typed } from "@/components/hero-text";
import { LedBoard } from "@/components/led-board";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { StatusBadge } from "@/components/status";
import { categoryIcons, ToolIcon } from "@/components/tool-icon";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { getCertificates, getProfile, getProjects, getServices, getSkills, getTimeline } from "@/lib/content";
import { env } from "@/lib/env";
import { experienceTypeLabel, formatIssued, formatPeriod, skillGroups } from "@/lib/format";
import { personData } from "@/lib/person";
import { bentoSpans } from "@/lib/project";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;
const serviceIcons = { "layout-dashboard": LayoutDashboard, code: Code, database: Database, wrench: Wrench };
/** Where an item comes in the entrance. The buttons use a shorter one, so they are ready within half a second. */
const order = (n: number) => ({ "--reveal-order": n }) as CSSProperties;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [profile, projects, skills, services, { experience, education }, certificates] = await Promise.all([
    getProfile(), getProjects(), getSkills(), getServices(), getTimeline(), getCertificates(),
  ]);

  const groups = skillGroups
    .map((group) => ({ ...group, tools: skills.filter((skill) => skill.category === group.category) }))
    .filter((group) => group.tools.length);
  const spans = bentoSpans(groups.length);

  return (
    <ViewTransition enter="page" exit="page" default="none">
    <div className="container-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personData(profile, env.SITE_URL) }} />
      <section aria-labelledby="name" data-hero className="grid gap-4 pt-4 md:grid-cols-[3fr_2fr] md:pt-6">
        <div className="dp-tile dp-hero md:min-h-[30rem] md:p-8">
          <HeroBackdrop />
          <div className="grid gap-4">
            {profile.isAvailable === null ? null : <p className="dp-enter" style={order(0)}><StatusBadge status={profile.isAvailable ? "available" : "unavailable"} /></p>}
            <p className="body-lg dp-secondary dp-enter" style={order(0)}>Hi, I am</p>
            <h1 id="name" className="display hero-title">
              {profile.name.split(" ").flatMap((word, i) => [i ? " " : "", <span key={i} className="dp-word"><span style={order(1 + i)}>{word}</span></span>])}
            </h1>
            <p className="title-3 text-accent"><Typed>{profile.title}</Typed></p>
            <p className="body-lg max-w-[34rem] dp-enter" style={order(2)}><KeyWords>{profile.intro}</KeyWords></p>
          </div>
          <div className="dp-enter dp-enter--quick mt-auto flex flex-wrap items-center gap-3 pt-6" style={order(3)}>
            <ButtonLink href="#projects">
              <span>View projects</span><ArrowRight {...icon} />
            </ButtonLink>
            {profile.resumeUrl ? (
              <ButtonLink variant="secondary" href={profile.resumeUrl} prefetch={false} target="_blank" rel="noopener">
                <FileText {...icon} /><span>View resume</span>
              </ButtonLink>
            ) : null}
            <div className="flex">
              {profile.githubUrl ? <ButtonLink variant="quiet" iconOnly href={profile.githubUrl} aria-label="GitHub"><GithubIcon /></ButtonLink> : null}
              {profile.linkedinUrl ? <ButtonLink variant="quiet" iconOnly href={profile.linkedinUrl} aria-label="LinkedIn"><LinkedinIcon /></ButtonLink> : null}
            </div>
          </div>
        </div>
        {profile.photoUrl ? (
          <div className="dp-portrait relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-photo md:aspect-auto">
            <HeroBackdrop photo />
            <div className="dp-photo"><Image src={profile.photoUrl} alt={profile.photoAlt ?? ""} fill preload sizes="(min-width: 768px) 460px, 100vw" className="object-cover object-[50%_20%]" /></div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="projects" className="section">
        <SectionTitle id="projects" intro="Systems I have worked on, and what each one is for.">Projects</SectionTitle>
        <Reveal className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </Reveal>
      </section>

      {groups.length ? (
        <section aria-labelledby="tools" className="section">
          <SectionTitle id="tools" intro="What I use to design, build and run my projects.">Tools &amp; Technologies</SectionTitle>
          <Reveal className="dp-toolbox">
            {groups.map(({ category, title, tools }, i) => {
              const Icon = categoryIcons[category];
              return (
                <div key={category} className="dp-tile dp-skill" data-span={spans[i]}>
                  <h3 className="title-3"><Icon {...icon} size={20} />{title}</h3>
                  <ul className="dp-tools">
                    {tools.map((tool) => (
                      <li key={tool.id} className="dp-tool">
                        <ToolIcon tool={tool} />
                        <div>
                          <p className="control">{tool.name}</p>
                          {tool.purpose ? <p className="small dp-secondary">{tool.purpose}</p> : null}
                          {tool.level ? <p className="label dp-secondary">{tool.level}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </Reveal>
        </section>
      ) : null}

      <section aria-labelledby="about" className="section">
        <SectionTitle id="about">About me</SectionTitle>
        <div className="dp-about">
          <div className="grid max-w-[65ch] content-start gap-4">
            {profile.about.map((text) => <p key={text} className="body-lg">{text}</p>)}
          </div>
          {profile.languages.length ? (
            <aside aria-labelledby="languages" className="dp-about-side">
              <h3 id="languages" className="title-3">I speak {profile.languages.length === 1 ? "one language" : `${profile.languages.length} languages`}</h3>
              <LedBoard languages={profile.languages} />
              {profile.location ? <p className="small dp-secondary flex gap-2 border-t border-line pt-4"><MapPin {...icon} />{profile.location}</p> : null}
            </aside>
          ) : null}
          <div className="dp-about-time">
            <h3 className="title-2">Experience and education</h3>
            <ol className="dp-timeline mt-2">
              {[
                ...experience.map((item) => ({ id: item.id, when: formatPeriod(item), kind: experienceTypeLabel[item.type], title: item.title, place: item.place, text: item.description })),
                ...education.map((item) => ({ id: item.id, when: item.periodLabel, kind: "Education", title: item.program, place: item.school, text: item.department ? [item.department] : [] })),
              ].map(({ id, when, kind, title, place, text }) => (
                <li key={id} className="dp-time">
                  <p className="label dp-secondary">{when}</p>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h4 className="title-3">{title}</h4><span className="dp-tag label">{kind}</span></div>
                    <p className="control dp-secondary">{place}</p>
                    {text.map((line) => <p key={line} className="small dp-secondary">{line}</p>)}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {certificates.length ? (
        <section aria-labelledby="certifications" className="section">
          <SectionTitle id="certifications">Certifications</SectionTitle>
          <Reveal className="grid gap-4 md:grid-cols-2">
            {certificates.map((item) => (
              <article key={item.id} className="dp-card dp-certificate">
                {item.imageUrl ? (
                  <a href={item.imageUrl} target="_blank" rel="noopener" className="dp-certificate-picture" aria-label={`Open the picture of ${item.title}`}>
                    <Image src={item.imageUrl} alt="" fill sizes="(min-width: 768px) 200px, 100vw" className="object-contain" />
                  </a>
                ) : null}
                <div className="grid content-start gap-2">
                  <h3 className="title-3">{item.title}</h3>
                  <p className="control dp-secondary">{item.issuer}</p>
                  <p className="label dp-secondary">{formatIssued(item)}</p>
                  {item.description ? <p className="small dp-secondary">{item.description}</p> : null}
                  {item.credentialId ? <p className="small dp-secondary wrap-anywhere">Certificate number {item.credentialId}</p> : null}
                  {item.credentialUrl ? <a className="dp-link control" href={item.credentialUrl} target="_blank" rel="noopener" aria-label={`Verify ${item.title}, opens in a new tab`}>Verify<ArrowUpRight {...icon} /></a> : null}
                </div>
              </article>
            ))}
          </Reveal>
        </section>
      ) : null}

      {services.length ? (
        <section aria-labelledby="services" className="section">
          <SectionTitle id="services">Services</SectionTitle>
          <Reveal className="grid gap-4 md:grid-cols-2">
            {services.map((service) => {
              const Icon = serviceIcons[service.icon as keyof typeof serviceIcons] ?? Code;
              return (
                <article key={service.id} className="dp-card dp-service">
                  <Icon {...icon} size={24} />
                  <h3 className="title-3">{service.title}</h3>
                  <p className="small dp-secondary">{service.description}</p>
                  {service.available ? (
                    <a className="dp-link control" href="#contact" aria-label={`Ask about ${service.title}`}>Ask about this<ArrowRight {...icon} /></a>
                  ) : <StatusBadge status="unavailable" />}
                </article>
              );
            })}
          </Reveal>
        </section>
      ) : null}

      <section aria-labelledby="contact" className="section">
        <div className="grid gap-8 rounded-2xl bg-(--accent-subtle) p-6 md:grid-cols-[2fr_3fr] md:p-8">
          <div className="grid content-start gap-3">
            <h2 id="contact" className="title-1">Contact</h2>
            <p className="body-lg">Hiring, or have a system in mind? Tell me what you need.</p>
            {profile.email ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a className="dp-link control" href={`mailto:${profile.email}`}><Mail {...icon} />{profile.email}</a>
                <CopyEmail email={profile.email} />
              </div>
            ) : null}
          </div>
          <ContactForm services={services.filter((s) => s.available).map(({ id, title }) => ({ id, title }))} />
        </div>
      </section>
    </div>
    </ViewTransition>
  );
}
