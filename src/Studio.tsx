import { useMemo, useRef, useState, useEffect } from "react";
import { cleanName, decode, encode, keys, presets, roles, type Role, type Theme } from "./theme.ts";
import { writer } from "./settings.ts";
import { Preview, pages } from "./Preview.tsx";
import { Picker } from "./Picker.tsx";
import mobile from "./mobile.css";
import study from "./mobile-study.css";
import css from "./studio.css";

function HistoryArrow({ redo = false }: { redo?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="19"
			height="19"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path
				transform={redo ? "translate(24 0) scale(-1 1)" : undefined}
				d="M8 4 3 9l5 5M3 9h12a5.5 5.5 0 0 1 0 11h-4"
			/>
		</svg>
	);
}

type Props = {
	initial: Theme;
	legacy?: Theme;
	enabled: boolean;
	save: (theme: Theme) => Promise<void>;
	close?: () => void;
};
export function Studio({ initial, legacy, enabled, save, close }: Props) {
	const [theme, setTheme] = useState(initial);
	const [page, setPage] = useState(pages[0]);
	const [role, setRole] = useState<Role>("accent");
	const canvas = useRef<HTMLDivElement>(null);
	const [editing, setEditing] = useState(false);
	function select(next: Role) {
		setRole(next);
		if (window.matchMedia("(max-width:680px)").matches) {
			setEditing(true);
			requestAnimationFrame(() =>
				canvas.current?.nextElementSibling?.scrollIntoView({ block: "end" }),
			);
		}
	}
	function backToPreview() {
		setEditing(false);
		canvas.current?.scrollIntoView({ block: "start" });
	}
	const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
	const [sharing, setSharing] = useState(false);
	const [past, setPast] = useState<Theme[]>([]);
	const [future, setFuture] = useState<Theme[]>([]);
	const persist = useMemo(() => writer(save, setStatus), [save]);
	const group = useRef({ key: "", time: 0 });
	function apply(next: Theme) {
		setTheme(next);
		void persist(next);
	}
	function edit(next: Theme, key = "") {
		if (encode(next) === encode(theme)) return;
		const time = Date.now();
		if (!key || key !== group.current.key || time - group.current.time > 600)
			setPast([...past.slice(-49), theme]);
		group.current = { key, time };
		setFuture([]);
		apply(next);
	}
	function undo() {
		group.current.key = "";
		setPast(past.slice(0, -1));
		setFuture([theme, ...future]);
		apply(past[past.length - 1]);
	}
	function redo() {
		group.current.key = "";
		setFuture(future.slice(1));
		setPast([...past, theme]);
		apply(future[0]);
	}
	return (
		<main className="bat">
			<style>{css + mobile + study}</style>
			<header>
				<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
					<defs>
						<linearGradient
							id="bat-logo"
							gradientUnits="userSpaceOnUse"
							x1="12"
							y1="6"
							x2="44"
							y2="56"
						>
							<stop stopColor="#8365fc" />
							<stop offset="1" stopColor="#5333c8" />
						</linearGradient>
					</defs>
					<rect width="64" height="64" rx="17" fill="url(#bat-logo)" />
					<path fill="#b5a7ff" d="M10 41L32 29 54 41 32 53Z" />
					<path fill="#ded6ff" d="M10 33L32 21 54 33 32 45Z" />
					<path fill="white" d="M10 25L32 13 54 25 32 37Z" />
				</svg>
				<div className="studio-title">
					<h1>Build a Theme</h1>
					<span className="status" role="status">
						{status === "error" ? (
							<button onClick={() => void persist(theme)}>Save failed · Retry</button>
						) : status === "saving" ? (
							"Saving…"
						) : (
							"✓ Saved"
						)}
					</span>
				</div>
				<div className="history">
					<button aria-label="Undo" title="Undo" disabled={!past.length} onClick={undo}>
						<HistoryArrow />
					</button>
					<button aria-label="Redo" title="Redo" disabled={!future.length} onClick={redo}>
						<HistoryArrow redo />
					</button>
				</div>
				<button
					className="share"
					aria-label="Share / Import"
					onClick={() => setSharing(true)}
				>
					<span>Share / Import</span>
					<svg
						viewBox="0 0 24 24"
						width="21"
						height="21"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M12 15V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2" />
					</svg>
				</button>
				{close && (
					<button className="done" onClick={close} disabled={status === "saving"}>
						{status === "error" ? "Discard unsaved" : "Done"}
					</button>
				)}
			</header>
			{!enabled && (
				<div className="warning">
					Preview only · Turn on “Apply my theme” in Plugin Settings to see changes in
					RemNote.
				</div>
			)}
			{enabled &&
				document.body.classList.contains(theme.mode === "dark" ? "light" : "dark") && (
					<div className="warning">
						This theme applies in {theme.mode} mode. Change “Apply in” or switch
						RemNote’s appearance to match.
					</div>
				)}
			<div className="tools">
				<select
					aria-label="Starting palette"
					value=""
					onChange={(e) => {
						const value = e.target.value;
						const next =
							value === "legacy"
								? legacy
								: value === "original"
									? initial
									: presets[Number(value)];
						if (next) edit(next);
					}}
				>
					<option value="" disabled>
						Palettes
					</option>
					{presets.map((p, i) => (
						<option value={i} key={p.name}>
							{p.name} · {p.mode}
						</option>
					))}
					<option value="original">Revert session</option>
					{legacy && <option value="legacy">Restore previous version</option>}
				</select>
				<div className="tabs" role="group" aria-label="Preview">
					{pages.map((p) => (
						<button
							key={p}
							aria-pressed={p === page}
							onClick={() => {
								setPage(p);
								setEditing(false);
							}}
						>
							{p}
						</button>
					))}
				</div>
				<label className="mode">
					Apply in
					<select
						aria-label="Appearance"
						value={theme.mode}
						onChange={(e) => edit({ ...theme, mode: e.target.value as Theme["mode"] })}
					>
						<option value="light">Light</option>
						<option value="dark">Dark</option>
					</select>
				</label>
			</div>
			<div className="layout">
				<div className="canvas" ref={canvas}>
					<Preview {...{ theme, page, select }} />
					<p>Select a preview item or a color below to edit it.</p>
				</div>
				<Picker
					key={role}
					back={editing ? backToPreview : undefined}
					{...{ theme, role }}
					edit={(value, group) =>
						edit({ ...theme, colors: { ...theme.colors, [role]: value } }, group)
					}
				/>
				<div className="palette">
					{[
						[0, 6, "Surfaces"],
						[6, 13, "Text & actions"],
						[13, 20, "Highlights"],
					].map(([start, end, label]) => (
						<section key={label}>
							<h2>{label}</h2>
							<div>
								{keys.slice(+start, +end).map((k) => (
									<button
										key={k}
										aria-pressed={role === k}
										aria-label={roles[k][0]}
										title={roles[k][0]}
										style={
											{ "--swatch": theme.colors[k] } as React.CSSProperties
										}
										onClick={() => select(k)}
									>
										{" "}
										<span>{roles[k][0]}</span>
									</button>
								))}
							</div>
						</section>
					))}
				</div>
			</div>
			{sharing && <Share theme={theme} edit={edit} dismiss={() => setSharing(false)} />}
		</main>
	);
}

function Share({
	theme,
	edit,
	dismiss,
}: {
	theme: Theme;
	edit: (next: Theme) => void;
	dismiss: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const code = useRef<HTMLTextAreaElement>(null);
	const [name, setName] = useState(theme.name);
	const [message, setMessage] = useState("");
	const [input, setInput] = useState("");
	const [incoming, setIncoming] = useState<Theme>();
	const outgoing = { ...theme, name: cleanName(name) || "My theme" };
	const value = encode(outgoing);
	useEffect(() => {
		dialog.current?.showModal();
	}, []);
	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			setMessage("Copied!");
		} catch {
			code.current?.focus();
			code.current?.select();
			setMessage("Code selected. Use Copy on your device.");
		}
	}
	return (
		<dialog aria-label="Share or import a theme" ref={dialog} onCancel={dismiss}>
			<div className="dialog-title">
				<h2>Share a theme</h2>
				<button aria-label="Close" onClick={dismiss}>
					×
				</button>
			</div>
			<label>
				Theme name
				<input
					maxLength={48}
					value={name}
					onChange={(e) => {
						setName(e.target.value);
						setMessage("");
					}}
					onBlur={() => edit(outgoing)}
				/>
			</label>
			<textarea
				aria-label="Your theme code"
				ref={code}
				readOnly
				value={value}
				onFocus={(e) => e.target.select()}
			/>
			<button className="done" onClick={copy}>
				Copy code
			</button>{" "}
			<span role="status">{message}</span>
			<hr />
			<h2>Import a theme</h2>
			<textarea
				aria-label="Paste theme code"
				placeholder="Paste a BAT1 code"
				maxLength={1025}
				value={input}
				onChange={(e) => {
					setInput(e.target.value);
					try {
						setIncoming(decode(e.target.value));
					} catch {
						setIncoming(undefined);
					}
				}}
			/>
			{input && !incoming && <p role="alert">Check that you pasted a complete BAT1 code.</p>}
			{incoming && (
				<p className="import-preview">
					{incoming.name} · {incoming.mode}{" "}
					{(["page", "sidebar", "text", "accent", "card"] as const).map((k) => (
						<i key={k} style={{ background: incoming.colors[k] }} />
					))}
				</p>
			)}
			<button
				className="done"
				disabled={!incoming}
				onClick={() => {
					if (incoming) {
						edit(incoming);
						dismiss();
					}
				}}
			>
				Apply theme
			</button>
		</dialog>
	);
}
