import { getLocale, getTranslations } from "next-intl/server";

export default async function NotFound() {
	const t = await getTranslations("notFound");
	const locale = await getLocale();

	return (
		<main id="main-content" tabIndex={-1} className="shell recovery-page">
			<h1 className="lost" aria-label="404">
				<b>4</b>
				<b>0</b>
				<b>4</b>
			</h1>
			<h2>{t("title")}</h2>
			<p>{t("description")}</p>
			<a className="pill mint" href={`/${locale}`}>
				{t("backHome")}
			</a>
		</main>
	);
}
