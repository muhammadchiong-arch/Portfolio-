import { ArrowRight, Code, Database, Download, LayoutDashboard, Mail, Server, Wrench } from "lucide-react";
import Image from "next/image";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { ContactForm } from "@/components/contact-form";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { StatusBadge } from "@/components/status";
import { ButtonLink, SectionTitle, Tags } from "@/components/ui";
import { getProfile, getProjects, getServices, getSkills, getTimeline } from "@/lib/content";
import { experienceTypeLabel, formatPeriod, skillGroups } from "@/lib/format";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;
const serviceIcons = { "layout-dashboard": LayoutDashboard, code: Code, database: Database, wrench: Wrench };
const skillIcons = { LANGUAGE: Code, FRONTEND: LayoutDashboard, BACKEND: Server, DATABASE: Database, TOOL: Wrench };

export default async function HomePage() {
  const [profile, projects, skills, services, { experience, education }] = await Promise.all([
    getProfile(), getProjects(), getSkills(), getServices(), getTimeline(),
  ]);

  return (
    <div className="container-page">
      <section aria-labelledby="name" className="grid gap-4 pt-4 md:grid-cols-[3fr_2fr] md:pt-6">
        <div className="dp-tile md:min-h-[30rem] md:p-8">
          <div className="dp-reveal-load grid gap-4">
            <h1 id="name" className="display hero-title">{profile.name}</h1>
            <p className="title-3 text-accent">{profile.title}</p>
            <p className="body-lg max-w-[34rem]">{profile.intro}</p>
            {profile.isAvailable === null ? null : <p><StatusBadge status={profile.isAvailable ? "available" : "unavailable"} /></p>}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <ButtonLink href="#projects">
              <span>View projects</span><ArrowRight {...icon} />
            </ButtonLink>
            {profile.resumeUrl ? (
              <ButtonLink variant="secondary" href={profile.resumeUrl} prefetch={false}>
                <Download {...icon} /><span>Download resume</span>
              </ButtonLink>
            ) : null}
            <div className="flex">
              {profile.githubUrl ? <ButtonLink variant="quiet" iconOnly href={profile.githubUrl} aria-label="GitHub"><GithubIcon /></ButtonLink> : null}
              {profile.linkedinUrl ? <ButtonLink variant="quiet" iconOnly href={profile.linkedinUrl} aria-label="LinkedIn"><LinkedinIcon /></ButtonLink> : null}
            </div>
          </div>
        </div>
        {profile.photoUrl ? (
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-photo md:aspect-auto">
            <Image src={profile.photoUrl} alt={profile.photoAlt ?? ""} fill preload sizes="(min-width: 768px) 460px, 100vw" className="object-cover object-[50%_20%]" />
          </div>
        ) : null}
      </section>

      <section aria-labelledby="projects" className="section">
        <SectionTitle id="projects" intro="Systems I have worked on, and what each one is for.">Projects</SectionTitle>
        <Reveal className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </Reveal>
      </section>

      <section aria-labelledby="skills" className="section">
        <SectionTitle id="skills">Skills</SectionTitle>
        <Reveal className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map(({ category, title }) => {
            const items = skills.filter((skill) => skill.category === category).map((skill) => skill.name);
            const Icon = skillIcons[category];
            return items.length ? (
              <div key={category} className="dp-skill">
                <h3 className="title-3"><Icon {...icon} size={20} />{title}</h3>
                <Tags items={items} label={title} />
              </div>
            ) : null;
          })}
        </Reveal>
      </section>

      <section aria-labelledby="about" className="section">
        <SectionTitle id="about">About me</SectionTitle>
        <div className="grid max-w-[65ch] gap-4">
          {profile.about.map((text) => <p key={text} className="body-lg">{text}</p>)}
          <p className="body dp-secondary">I speak {new Intl.ListFormat("en").format(profile.languages)}.</p>
        </div>
        <div className="mt-12">
          <h3 className="title-2">Education and experience</h3>
          <ol className="mt-2">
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

      {services.length ? (
        <section aria-labelledby="services" className="section">
          <SectionTitle id="services">Services</SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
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
          </div>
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
  );
}
