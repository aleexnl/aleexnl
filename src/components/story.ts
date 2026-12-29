const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value));
// Phone, servers and laptop keyframes. Project screens share the open lid.
const frames = [0, 0.18, 0.487, 0.84, 0.84, 0.84, 0.84, 0.84, 0.84];

// Each phone fragment carries a slice of the screen, a rack face and a lid panel.
function makeParts(assembly: HTMLElement, phone: HTMLElement) {
	return Array.from({ length: 6 }, (_, i) => {
		const piece = document.createElement("div"),
			c = i % 2,
			r = Math.floor(i / 2);
		piece.className = `piece${!r ? " top" : ""}`;
		const unit = document.createElement("div"),
			slice = document.createElement("div"),
			plate = document.createElement("div");
		unit.className = "unit";
		slice.className = "slice";
		plate.className = "plate";
		unit.append(
			document.createElement("i"),
			document.createElement("i"),
			document.createElement("em"),
		);
		const clone = phone.cloneNode(true) as HTMLElement;
		clone.querySelector("#chip")?.remove();
		const query = clone.querySelector("#query"),
			second = clone.querySelector<HTMLElement>("#row2"),
			shelf = clone.querySelector<HTMLElement>("#shelf");
		if (query) query.textContent = "Dune";
		if (second) second.style.opacity = "0";
		if (shelf) shelf.textContent = shelf.dataset.results ?? "";
		for (const node of clone.querySelectorAll("[id]"))
			node.removeAttribute("id");
		clone.removeAttribute("id");
		clone.classList.add("replica");
		clone.style.cssText = `left:${-c * 147.5}px;top:${(-r * 568) / 3}px;box-shadow:none`;
		slice.append(clone);
		plate.style.backgroundPosition = `${c * 100}% ${r * 50}%`;
		piece.append(unit, slice, plate);
		assembly.append(piece);
		return piece;
	});
}

export function mountStory(onSection: (index: number) => void) {
	const root = document.documentElement;
	const cache = new Map<string, HTMLElement>();
	function get(selector: string) {
		const node =
			cache.get(selector) ?? document.querySelector<HTMLElement>(selector);
		if (!node) throw Error(`Missing story element ${selector}`);
		cache.set(selector, node);
		return node;
	}
	const tr = (selector: string, value: string) => {
		get(selector).style.transform = value;
	};
	const show = (selector: string, value: number) => {
		const el = get(selector);
		el.style.opacity = String(value);
		el.style.visibility = value < 0.01 ? "hidden" : "visible";
	};
	const articles = Array.from(
		document.querySelectorAll<HTMLElement>("main article"),
	);
	const nav = document.querySelectorAll<HTMLAnchorElement>(".primary-nav a");
	const parts = makeParts(get("#assembly"), get("#phone"));
	const pages = document.querySelectorAll<HTMLElement>("#display>div");
	const search = get("#query").textContent,
		collection = get("#shelf").textContent;
	let positions: number[] = [],
		last = -1,
		frame = 0;
	function draw() {
		frame = 0;
		const short = innerWidth <= 980,
			still = root.classList.contains("still");
		const y = scrollY + innerHeight / 2;
		let idx = positions.findIndex((p) => p >= y);
		if (idx < 0) idx = positions.length - 1;
		const raw =
			idx === 0
				? 0
				: idx -
					1 +
					clamp(
						(y - positions[idx - 1]) / (positions[idx] - positions[idx - 1]),
					);
		const n = Math.round(raw);
		if (n !== last) {
			last = n;
			onSection(n);
			for (const link of nav) {
				if (link.hash === `#${n >= 4 && n <= 6 ? "work" : articles[n].id}`)
					link.setAttribute("aria-current", "location");
				else link.removeAttribute("aria-current");
			}
		}
		get("#progress").style.width = `${raw * 12.5}%`;

		if (short) return;
		const scale =
			Math.min(
				(innerWidth * 0.47) / 950,
				Math.max(160, innerHeight - 158) / 680,
			) * (n <= 1 ? 1 + 0.15 * (1 - ease((still ? n : raw) - 1)) : 1);
		tr(
			"#stage",
			`translate(-50%,-50%) translateX(${innerWidth * 0.235}px) scale(${scale})`,
		);
		renderStage(still ? n : raw);
	}
	function renderStage(p: number) {
		const base = Math.floor(p);

		let t =
			frames[base] +
			((frames[base + 1] ?? frames[base]) - frames[base]) * (p - base);
		if (p > 1 && p < 2) t = 0.18 + 0.307 * ease((p - 1.11) / 0.82);
		if (p > 2 && p < 3) t = 0.487 + 0.353 * ease((p - 2.02) / 0.92);
		const f = (a: number, b: number) => clamp((t - a) / (b - a)),
			s = (a: number, b: number) => ease(f(a, b));

		// Keep the hinge and the six moving pieces in the same perspective.
		const a = s(0.02, 0.17),
			center = s(0.18, 0.25),
			fold = s(0.69, 0.75),
			open = s(0.75, 0.835),
			back = t > 0.505;
		const pcSize = 0.855,
			pcY = 18,
			hingeY = pcY + 160 * pcSize,
			angle = 75 + 105 * open;
		const shift = s(0.251, 0.389),
			unite = s(0.6, 0.733);
		const imageScale = 1 - 0.16 * shift + 0.04 * unite;
		const sceneY = -23 * shift * (1 - unite);
		for (const q of ["#bits", "#servers", "#web"])
			tr(q, `translateY(${sceneY}px) scale(${imageScale})`);
		show("#android", 1 - s(0.243, 0.25));
		show("#chip", 1 - s(0.01, 0.12));
		tr(
			"#phone",
			"rotateY(" +
				-23 * (1 - a) +
				"deg) rotateX(" +
				10 * (1 - a) +
				"deg) rotateZ(" +
				8 * (1 - a) +
				"deg) scale(" +
				(1 + 0.05 * a * (1 - center)) +
				")",
		);
		tr("#read", `translateZ(${38 * (1 - a)}px)`);
		get("#query").textContent =
			t < 0.09 ? search : "Dune".slice(0, Math.ceil(f(0.09, 0.16) * 4));
		get("#row2").style.opacity = String(1 - a);
		get("#shelf").textContent =
			a > 0.8 ? (get("#shelf").dataset.results ?? "") : collection;
		show("#servers", s(0.35, 0.405) * (1 - s(0.59, 0.64)));
		show("#bits", s(0.243, 0.25) * (1 - s(0.763, 0.778)));
		const scale = 1 + (pcSize - 1) * fold;
		tr(
			"#assembly",
			"translateY(" +
				(hingeY - 100 * (1 - open)) * fold +
				"px) scale(" +
				scale +
				") rotateX(" +
				angle * fold +
				"deg) translateY(" +
				211.5 * fold +
				"px)",
		);
		if (t > 0.242 && t < 0.779)
			parts.forEach((piece, i) => {
				const r = Math.floor(i / 2),
					c = i % 2,
					side = c ? 1 : -1,
					k = r - 1;
				const u = s(0.25 + 0.008 * r, 0.388 + 0.008 * r),
					v = s(0.595 + 0.009 * (2 - r), 0.715 + 0.009 * (2 - r)),
					burst = Math.sin(u * Math.PI),
					merge = Math.sin(v * Math.PI);
				const mix = (p: number, q: number, z: number) => p + (q - p) * z;
				const sx = side * 375,
					sy = 41 + k * 94;
				const x =
					mix(mix(side * 73.75, sx, u), side * 200, v) +
					side * (70 * burst + 38 * merge);
				const y =
					mix(mix((k * 568) / 3, sy, u), k * 141, v) +
					k * (64 * burst + 52 * merge);
				const z = burst * (42 - 45 * k) + merge * (29 + 40 * k);
				const w = mix(mix(147.5, 250, u), 400, v),
					h = mix(mix(568 / 3, 75, u), 141, v);
				const shape = [!c && !r, c && !r, c && r === 2, !c && r === 2]
					.map(
						(corner) =>
							`${mix(mix(corner ? 48 : 0, 17, u), corner ? 24 : 1, v)}px`,
					)
					.join(" ");
				piece.style.cssText =
					"width:" +
					w +
					"px;height:" +
					h +
					"px;border-radius:" +
					shape +
					";--top:" +
					s(0.33, 0.397) * (1 - s(0.595, 0.645)) +
					";transform:translate3d(" +
					(x - w / 2) +
					"px," +
					(y - h / 2) +
					"px," +
					z +
					"px) rotateY(" +
					side * (30 * burst - 26 * merge) +
					"deg) rotateX(" +
					(k * 15 * burst - 18 * merge) +
					"deg) rotateZ(" +
					side * k * 8 * (burst + merge) +
					"deg)";
				const plate = s(0.615, 0.715);
				(piece.children[0] as HTMLElement).style.opacity = String(
					(1 - s(0.69, 0.736)) * s(0.25, 0.29),
				);
				(piece.children[1] as HTMLElement).style.opacity = String(
					1 - Math.min(1, u * 2.7),
				);
				(piece.children[2] as HTMLElement).style.opacity = String(plate);
			});

		get("#call").textContent = back ? "200 OK" : "GET /books?q=Dune";
		const result = get("#result");
		result.textContent = back
			? `Dune · ${result.dataset.available}`
			: (result.dataset.request ?? "");
		get("#dot").style.left =
			`${100 * (back ? 1 - s(0.505, 0.59) : s(0.405, 0.505))}%`;
		tr(
			"#pc",
			"translateY(" +
				(pcY - 33 - 100 * (1 - open)) +
				"px) scale(" +
				pcSize +
				")",
		);
		tr("#lid", `rotateX(${angle - 180}deg)`);
		const career = ease((p - 6.25) / 0.55) * (1 - ease((p - 7.35) / 0.48));
		show("#careerArt", ease((career - 0.58) / 0.42));
		show("#web", s(0.694, 0.748) * (1 - ease((p - 6.25) / 0.29)));
		tr("#careerArt", `translateY(${(1 - career) * 54}px)`);
		for (let i = 0; i < 3; i++)
			tr(
				`#careerArt div:nth-child(${i + 1})`,
				`translateX(${(1 - career) * (i % 2 ? -94 : 94)}px)`,
			);
		const key = p < 3.52 ? 0 : p < 4.5 ? 1 : p < 5.5 ? 2 : 3;
		pages.forEach((el, j) => {
			el.hidden = j !== key;
		});
	}
	function schedule() {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	// Two adjacent illustrations can be visible on a short page. Capture each
	// device at its section keyframe once instead of moving a single overlay.
	const slots = articles.flatMap((article) =>
		Array.from(article.querySelectorAll<HTMLElement>(".slot")),
	);
	function layoutIllustrations() {
		const mobile = innerWidth <= 980;
		for (const [index, slot] of slots.entries()) {
			if (!mobile) {
				if (slot.firstChild) slot.replaceChildren();
				continue;
			}
			let stage = slot.firstElementChild as HTMLElement | null;
			if (!stage) {
				renderStage(index);
				stage = document.createElement("div");
				stage.className = "stage";
				stage.setAttribute("aria-hidden", "true");
				stage.inert = true;
				const selectors =
					index < 2
						? ["#android"]
						: index === 2
							? ["#servers", "#bits"]
							: index === 7
								? ["#careerArt"]
								: ["#web"];
				for (const selector of selectors) {
					const copy = get(selector).cloneNode(true) as HTMLElement;
					for (const node of [
						copy,
						...copy.querySelectorAll<HTMLElement>("[id]"),
					]) {
						node.classList.add(`device-${node.id}`);
						node.removeAttribute("id");
					}
					for (const hidden of copy.querySelectorAll("[hidden],.slice,.plate"))
						hidden.remove();
					stage.append(copy);
				}
				slot.append(stage);
			}
			const [width, height] =
				index < 2
					? [520, 690]
					: index === 2
						? [870, 430]
						: index === 7
							? [520, 440]
							: [820, 530];
			const scale = Math.min(
				slot.clientWidth / width,
				slot.clientHeight / height,
			);
			stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
		}
	}
	function measureSections() {
		layoutIllustrations();

		positions = articles.map((el) => el.offsetTop + el.offsetHeight / 2);
		schedule();
	}
	document.body.classList.add("js");
	measureSections();
	const resize = new ResizeObserver(measureSections);
	for (const article of articles) resize.observe(article);
	const motion = new MutationObserver(schedule);
	motion.observe(root, { attributeFilter: ["class"] });
	window.addEventListener("resize", measureSections);
	window.addEventListener("scroll", schedule, { passive: true });
	return () => {
		window.removeEventListener("resize", measureSections);
		window.removeEventListener("scroll", schedule);
		resize.disconnect();
		motion.disconnect();
		cancelAnimationFrame(frame);
		document.body.classList.remove("js");
		for (const part of parts) part.remove();
		for (const slot of slots) slot.replaceChildren();
	};
}
