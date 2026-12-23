import { getTranslations } from "next-intl/server";
import { featuredProjects } from "../data/projects";
import type { ExperienceItem } from "../schemas/locale";
import { DeviceScene } from "./DeviceScene";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ContactForm, Controls, Menu, Progress } from "./PortfolioControls";

const services = [
	["android-app", "Android", "Kotlin", "project-adb"],
	["backend", "Backend", ".NET", "project-api"],
	["web-app", "Web", "React", "project-web"],
] as const;

export async function Portfolio({
	locale,
	experience,
}: {
	locale: string;
	experience: ExperienceItem[];
}) {
	const t = await getTranslations("portfolio");
	const s = await getTranslations("portfolio.story");
	const nav = await getTranslations("nav");
	const [library, android, portfolio] = featuredProjects;
	const projects = [android, library, portfolio].map((project, index) => ({
		...project,
		anchor: services[index][3],
	}));
	const career = t("nav.experience"),
		contact = t("nav.contact");
	const sections = [
		["top", s("home")],
		...services.map(([id, label]) => [id, label]),
		...projects.map((p) => [p.anchor, p.name]),
		["experience", career],
		["contact", contact],
	];
	const cv = (
		<a
			className="link"
			href={`/cv-${locale}.pdf`}
			download={`Alejandro-Nieto-${locale}.pdf`}
		>
			{s("cv")} ↓
		</a>
	);
	const talk = (
		<a className="link" href="#contact">
			{contact} ↗
		</a>
	);
	return (
		<>
			<DeviceScene />
			<header className="site-header">
				<a
					className="brand"
					href="#top"
					aria-label="aleexnl. — Alejandro Nieto Luque"
				>
					aleexnl<i>.</i>
				</a>
				<Menu
					preferences={
						<Controls
							locale={locale}
							language={nav("languageSwitcher")}
							motion={s("motion")}
							theme={s("theme")}
						/>
					}
					label={t("nav.primary")}
					menu={t("nav.menu")}
					close={t("nav.close")}
				>
					{services.map(([id, label]) => (
						<a href={`#${id}`} key={id}>
							{label}
						</a>
					))}
					<a href="#work">{t("nav.work")}</a>
					<a href="#experience">{career}</a>
					<a href="#contact">{contact}</a>
				</Menu>

				<noscript>
					<LocaleSwitcher locale={locale} />
				</noscript>
			</header>
			<main id="main-content" tabIndex={-1}>
				<article tabIndex={-1} id="top">
					<div>
						<div className="over">Alejandro Nieto Luque</div>
						<h1>
							<span className="sr-only">Alejandro Nieto Luque. </span>
							{s("headline")}
						</h1>
						<p className="hero-intro">{s("intro")}</p>
						<div className="links hero-actions">
							<a className="pill mint button" href="#android-app">
								{s("explore")} ↓
							</a>
							{cv}
						</div>
						<div className="slot" />
					</div>
				</article>
				{services.map(([id, label, tech, project]) => (
					<article key={id} id={id} tabIndex={-1}>
						<div>
							<div className="over">
								{label} · {tech}
							</div>
							<h2>{s(`services.${id}.heading`)}</h2>
							<p>{s(`services.${id}.description`)}</p>
							<p className="exp">{s(`services.${id}.experience`)}</p>
							<div className="links">
								<a className="pill mint" href={`#${project}`}>
									{s("project")} ↓
								</a>
								{talk}
							</div>
							<div className="slot" />
						</div>
					</article>
				))}
				<section id="work" aria-label={t("nav.work")} tabIndex={-1}>
					{projects.map(({ anchor, id, name, repository, technologies }, i) => (
						<article className="project" key={id} id={anchor} tabIndex={-1}>
							<div>
								<div className="over">{t(`work.${id}.category`)}</div>
								<h2>{name}</h2>
								<span className="tag">{technologies.join(" · ")}</span>
								<p>{t(`work.${id}.description`)}</p>
								<details>
									<summary>{s("decisions")}</summary>
									<p>{t(`work.${id}.decision`)}</p>
								</details>
								<div className="links">
									<a
										className="link"
										href={`https://github.com/aleexnl/${repository}`}
									>
										{t("work.source")} ↗
									</a>
									<a
										className="link"
										href={`#${projects[i + 1]?.anchor ?? "experience"}`}
									>
										{i === 0
											? "Library API"
											: (projects[i + 1]?.name ?? career)}{" "}
										↓
									</a>
								</div>
								<div className="slot" />
							</div>
						</article>
					))}
				</section>
				<article id="experience" tabIndex={-1}>
					<div>
						<div className="over" id="about">
							{t("nav.about")}
						</div>
						<h2>{career}</h2>
						<p>{t("career.intro")}</p>
						{experience.map((job, index) => (
							<details key={job.company} open={index === 0}>
								<summary>
									{job.company.split(",")[0]} · {job.title}
									<small>{job.period}</small>
								</summary>
								<ul>
									{job.responsibilities.map((text) => (
										<li key={text}>{text}</li>
									))}
								</ul>
							</details>
						))}
						<div className="links">
							{cv}
							{talk}
						</div>
						<div className="slot" />
					</div>
				</article>
				<article id="contact" tabIndex={-1}>
					<div className="introContact">
						<div className="over">Alejandro Nieto Luque</div>
						<h2>{s("contact")}</h2>
						<p>{s("invite")}</p>
						<p>
							<a href="mailto:alex.nieto0027@gmail.com">
								alex.nieto0027@gmail.com
							</a>
						</p>
						<div className="social">
							<a href="https://github.com/aleexnl">GitHub ↗</a>
							<a href="https://www.linkedin.com/in/alejandro-nieto-luque/">
								LinkedIn ↗
							</a>
						</div>
					</div>
					<div className="sheet">
						<ContactForm
							email={s("email")}
							message={s("message")}
							draft={s("draft")}
							note={s("note")}
						/>
					</div>
				</article>
			</main>
			<Progress sections={sections} previous={s("previous")} next={s("next")} />
		</>
	);
}
