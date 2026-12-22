import Image from "next/image";
import { getTranslations } from "next-intl/server";
export async function DeviceScene() {
	const t = await getTranslations("portfolio.story");
	return (
		<div id="art" aria-hidden="true" inert>
			<div id="stage">
				<section className="scene" id="android">
					<div className="device" id="phone">
						<div className="screen">
							<div className="status">
								9:41 <i className="lens"></i>
								<span>▴▴ 98%</span>
							</div>
							<div className="h3">{t("library")}</div>
							<div className="search">
								⌕　<span id="query">{t("search")}</span>
							</div>
							<div className="reading soft" id="read">
								<div className="ring">
									<b>76%</b>
								</div>
								<div>
									<b>{t("reading")}</b>
									<small>La isla del tesoro</small>
								</div>
							</div>
							<b id="shelf" data-results={t("results")}>
								{t("collection")}
							</b>
							<div className="row">
								<i className="book"></i>
								<div>
									<b>Dune</b>
									<small>Frank Herbert</small>
								</div>
							</div>
							<div className="row" id="row2">
								<i className="book"></i>
								<div>
									<b>Solaris</b>
									<small>Stanisław Lem</small>
								</div>
							</div>
							<div className="tabs">
								<b>▥</b>
								<b>♡</b>
								<b>☰</b>
							</div>
						</div>
						<div className="soft" id="chip">
							<i>✓</i> {t("saved")}
						</div>
					</div>
				</section>
				<section className="scene" id="servers">
					<div className="rack left">
						<strong>API</strong>
					</div>
					<div className="rack right">
						<strong>{t("catalog")}</strong>
					</div>
					<div className="wire">
						<i id="dot"></i>
						<div id="call" className="soft"></div>
						<small
							id="result"
							data-request={t("request")}
							data-available={t("available")}
						></small>
					</div>
				</section>
				<section className="scene" id="web">
					<div className="device" id="pc">
						<div className="base">
							<div className="keyboard">
								{[14, 13, 13, 12, 7].map((count, row) => (
									<div key={row.toString()}>
										{Array.from({ length: count }, (_, i) => (
											<i
												key={i.toString()}
												style={{
													flex:
														row === 4 && i === 3
															? 6
															: row > 0 && (i === 0 || i === count - 1)
																? 1.6
																: 1,
												}}
											/>
										))}
									</div>
								))}
							</div>
							<div className="pad"></div>
						</div>
						<div className="lid" id="lid">
							<div className="back">aleexnl.</div>
							<div className="face">
								<div className="panel" id="display">
									<div>
										<div className="over">{t("library")}</div>
										<div className="h2">Dune</div>
										<p>Frank Herbert · 1965</p>
										<span className="pill mint">✓ {t("available")}</span>
									</div>
									<div hidden style={{ height: "100%", width: "100%" }}>
										<Image
											unoptimized
											width={1200}
											height={850}
											alt=""
											src="/android-autoclicker.png"
										/>
									</div>
									<div hidden>
										<div className="api">HTTP · REST</div>↓
										<div className="api">ISBN · C#</div>↓
										<div className="api">EF Core · SQLite</div>
									</div>
									<div hidden>
										<div className="over">aleexnl.com</div>
										<div className="h2">Hola. Hello.</div>
										<p>ES　 CA　 EN</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>
				<div className="scene" id="bits" aria-hidden="true">
					<div id="assembly"></div>
				</div>
				<div id="careerArt">
					<div>
						<i />
						<span>2022</span> Vueling
					</div>
					<div>
						<i />
						<span>2020</span> tradEAsy
					</div>
					<div>
						<i />
						<span>2018</span> Okatent
					</div>
				</div>
			</div>
		</div>
	);
}
