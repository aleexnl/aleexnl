import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Portfolio } from "../../components/Portfolio";
import { routing } from "../../i18n/routing";
import { LocaleDataSchema } from "../../schemas/locale";

export const revalidate = 86400;

export default async function Home({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!hasLocale(routing.locales, locale)) notFound();
	setRequestLocale(locale);
	const [t, messages] = await Promise.all([
		getTranslations("portfolio"),

		import(`../../../messages/${locale}.json`).then((m) => m.default),
	]);
	const data = LocaleDataSchema.parse(messages);
	const url =
		locale === "en" ? "https://aleexnl.com/" : `https://aleexnl.com/${locale}`;
	const jsonLd = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Person",
				"@id": "https://aleexnl.com/#person",
				name: "Alejandro Nieto Luque",
				jobTitle: t("hero.discipline"),
				url,
				sameAs: [
					"https://github.com/aleexnl",
					"https://www.linkedin.com/in/alejandro-nieto-luque/",
				],
				knowsLanguage: ["Spanish", "Catalan", "English"],
				alumniOf: data.education.items.map((edu) => ({
					"@type": "EducationalOrganization",
					name: edu.institution,
				})),
			},
			{
				"@type": "WebSite",
				"@id": "https://aleexnl.com/#website",
				url,
				name: "Alejandro Nieto Luque",
				inLanguage: locale,
				author: { "@id": "https://aleexnl.com/#person" },
			},
		],
	};
	return (
		<>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: static validated content, escaped for HTML
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
				}}
			/>
			<Portfolio locale={locale} experience={data.experience.items} />{" "}
		</>
	);
}
