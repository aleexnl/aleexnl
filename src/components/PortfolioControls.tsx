"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { mountStory } from "./story";

function usePreference(key: string, query: string, className: string) {
	const [enabled, setEnabled] = useState(false);
	useEffect(() => {
		const media = matchMedia(query);
		const apply = () => {
			let value = media.matches;
			try {
				const saved = localStorage.getItem(key);
				if (saved !== null) value = saved === "true";
			} catch {
				// Preferences remain usable when browser storage is disabled.
			}
			document.documentElement.classList.toggle(className, value);
			setEnabled(value);
		};
		apply();
		media.addEventListener("change", apply);
		return () => {
			media.removeEventListener("change", apply);
			document.documentElement.classList.remove(className);
		};
	}, [key, query, className]);
	return [
		enabled,
		() => {
			document.documentElement.classList.toggle(className, !enabled);
			try {
				localStorage.setItem(key, String(!enabled));
			} catch {
				// Preferences remain usable when browser storage is disabled.
			}
			setEnabled(!enabled);
		},
	] as const;
}
export function Controls({
	locale,
	language,
	motion,
	theme,
}: {
	locale: string;
	language: string;
	motion: string;
	theme: string;
}) {
	const [dark, toggleDark] = usePreference(
		"portfolio-theme",
		"(prefers-color-scheme: dark)",
		"dark",
	);
	const [still, toggleStill] = usePreference(
		"portfolio-motion",
		"(prefers-reduced-motion: reduce)",
		"still",
	);
	return (
		<div className="tools">
			<label className="language">
				<span>{language}</span>
				<select
					aria-label={language}
					value={locale}
					onChange={(event) => {
						const code = event.target.value;
						const hash =
							document.querySelector<HTMLAnchorElement>(".steps .active")
								?.hash ?? location.hash;
						location.assign(`/${code}${hash}`);
					}}
				>
					<option value="es" lang="es">
						ES
					</option>
					<option value="ca" lang="ca">
						CA
					</option>
					<option value="en" lang="en">
						EN
					</option>
				</select>
			</label>
			<button
				type="button"
				className="icon"
				aria-label={motion}
				title={motion}
				aria-pressed={still}
				onClick={toggleStill}
			>
				<span className="setting">{motion}</span>
				<span className="glyph">{still ? "▶" : "Ⅱ"}</span>
			</button>
			<button
				type="button"
				className="icon"
				aria-label={theme}
				title={theme}
				aria-pressed={dark}
				onClick={toggleDark}
			>
				<span className="setting">{theme}</span>
				<span className="glyph">{dark ? "☀" : "☾"}</span>
			</button>
		</div>
	);
}

export function Progress({
	sections,
	previous,
	next,
}: {
	sections: string[][];
	previous: string;
	next: string;
}) {
	const [index, setIndex] = useState(0);
	useEffect(() => mountStory(setIndex), []);
	return (
		<footer>
			<span>
				{String(index + 1).padStart(2, "0")} /{" "}
				{String(sections.length).padStart(2, "0")}　{sections[index][1]}
			</span>
			<div className="track">
				<div id="progress" />
			</div>
			<div className="steps">
				{sections.map(([id, label], i) => (
					<a
						key={id}
						href={`#${id}`}
						className={index === i ? "active" : ""}
						aria-current={index === i ? "step" : undefined}
						aria-label={label}
						title={label}
					>
						<span className="sr-only">{label}</span>
					</a>
				))}
			</div>
			<div className="arrows">
				<a
					className="soft"
					aria-label={previous}
					href={`#${sections[(index + sections.length - 1) % sections.length][0]}`}
				>
					↑
				</a>
				<a
					className="soft"
					aria-label={next}
					href={`#${sections[(index + 1) % sections.length][0]}`}
				>
					↓
				</a>
			</div>
		</footer>
	);
}

export function ContactForm({
	email,
	message,
	draft,
	note,
}: Record<"email" | "message" | "draft" | "note", string>) {
	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				const fields = new FormData(event.currentTarget);
				location.href =
					"mailto:alex.nieto0027@gmail.com?subject=aleexnl.com&body=" +
					encodeURIComponent(
						`${fields.get("message")}\n\n${fields.get("email")}`,
					);
			}}
		>
			<label>
				{email}
				<input autoComplete="email" type="email" name="email" required />
			</label>
			<label>
				{message}
				<textarea name="message" maxLength={1200} required />
			</label>
			<button className="mint pill" type="submit">
				{draft} ↗
			</button>
			<small>{note}</small>
		</form>
	);
}

export function Menu({
	children,
	preferences,
	label,
	menu,
	close,
}: {
	children: ReactNode;
	preferences: ReactNode;
	label: string;
	menu: string;
	close: string;
}) {
	const [open, setOpen] = useState(false);
	const toggle = useRef<HTMLButtonElement>(null);
	const links = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!open) return;
		links.current?.querySelector("a")?.focus({ preventScroll: true });
		const dismiss = (e: Event) => {
			if (
				e.target instanceof Node &&
				!toggle.current?.contains(e.target) &&
				!links.current?.contains(e.target)
			)
				setOpen(false);
		};
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setOpen(false);
				toggle.current?.focus();
			}
		};
		const desktop = matchMedia("(min-width:981px)");
		const reset = () => setOpen(false);
		desktop.addEventListener("change", reset);
		const nav = links.current?.querySelector("nav");
		nav?.addEventListener("click", reset);
		document.addEventListener("keydown", handleEscape);
		document.addEventListener("focusin", dismiss);
		document.addEventListener("pointerdown", dismiss);
		return () => {
			nav?.removeEventListener("click", reset);
			desktop.removeEventListener("change", reset);
			document.removeEventListener("keydown", handleEscape);
			document.removeEventListener("focusin", dismiss);
			document.removeEventListener("pointerdown", dismiss);
		};
	}, [open]);
	return (
		<>
			<button
				className="menu-toggle"
				type="button"
				ref={toggle}
				aria-label={open ? close : menu}
				aria-expanded={open}
				aria-controls="primary-navigation"
				onClick={() => setOpen(!open)}
			>
				<svg
					aria-hidden="true"
					width="22"
					height="22"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				>
					<path d={open ? "M5 5L19 19M5 19L19 5" : "M3 8h18M3 16h18"} />
				</svg>
			</button>
			<div id="primary-navigation" ref={links}>
				<nav className="primary-nav" aria-label={label}>
					{children}
				</nav>
				{preferences}
			</div>
		</>
	);
}
