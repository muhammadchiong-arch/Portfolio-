import { ArrowRight, ArrowUpRight, Code, Database, FileText, LayoutDashboard, Mail, Wrench } from "lucide-react";
import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { ContactForm } from "@/components/contact-form";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { KeyWords, Typed } from "@/components/hero-text";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { StatusBadge } from "@/components/status";
import { categoryIcons, ToolIcon } from "@/components/tool-icon";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { getCertificates, getProfile, getProjects, getServices, getSkills, getTimeline } from "@/lib/content";
import { experienceTypeLabel, formatIssued, formatPeriod, skillGroups } from "@/lib/format";
import { bentoSpans } from "@/lib/project";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;
const serviceIcons = { "layout-dashboard": LayoutDashboard, code: Code, database: Database, wrench: Wrench };
/** Where an item comes in the entrance. The buttons use a shorter one, so they are ready within half a second. */
const order = (n: number) => ({ "--reveal-order": n }) as CSSProperties;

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
        <div className="grid max-w-[65ch] gap-4">
          {profile.about.map((text) => <p key={text} className="body-lg">{text}</p>)}
          <p className="body dp-secondary">I speak {new Intl.ListFormat("en").format(profile.languages)}.</p>
        </div>
        <div className="mt-12">
          <h3 className="title-2">Education and experience</h3>
          <ol className="dp-timeline mt-2">
            {education.map((item) => (
              <li key={item.id} className="dp-time">
                <p className="label dp-secondary">{item.periodLabel}</p>
                <div>
                  <h4 className="title-3">{item.program}</h4>
                  <p className="control dp-secondary">{item.school}<span className="dp-kind">Education</span></p>
                  {item.department ? <p className="small dp-secondary">{item.department}</p> : null}
                </div>
              </li>
            ))}
            {experience.map((item) => (
              <li key={item.id} className="dp-time">
                <p className="label dp-secondary">{formatPeriod(item)}</p>
                <div>
                  <h4 className="title-3">{item.title}</h4>
                  <p className="control dp-secondary">{item.place}<span className="dp-kind">{experienceTypeLabel[item.type]}</span></p>
                  {item.description.map((text) => <p key={text} className="small dp-secondary">{text}</p>)}
                </div>
              </li>
            ))}
          </ol>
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
              <a className="dp-link control" href={`mailto:${profile.email}`}><Mail {...icon} />{profile.email}</a>
            ) : null}
          </div>
          <ContactForm services={services.filter((s) => s.available).map(({ id, title }) => ({ id, title }))} />
        </div>
      </section>
    </div>
    </ViewTransition>
  );
}
