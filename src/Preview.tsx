import type { CSSProperties, ReactNode } from "react";
import { roles, variables, type Theme, type Role } from "./theme.ts";

export const pages = ["Editor", "Queue", "Workspace"];
type Props = { theme: Theme; page: string; select: (key: Role) => void };
export function Preview({ theme, page, select }: Props) {
	const { colors } = theme;
	function spot(key: Role, children: ReactNode, kind = "", background = false) {
		return (
			<button
				type="button"
				className={"spot " + kind}
				data-role={key}
				aria-label={"Edit " + roles[key][0]}
				title={roles[key][0]}
				onClick={() => select(key)}
				style={background ? { background: colors[key] } : { color: colors[key] }}
			>
				{children}
			</button>
		);
	}
	const fills = (key: Role, kind = "") => spot(key, null, "fill " + kind, true);
	const queue = page === "Queue";
	return (
		<div
			className={"mock " + (queue ? "queue" : "")}
			style={variables(colors) as CSSProperties}
		>
			{fills(queue ? "sidebar" : "page")}
			<div className="bar">
				{spot("hint", "☰", "hamburger")}
				{spot(
					"muted",
					queue
						? "Flashcards   /   Daily practice"
						: "Field journal   /   " +
								(page === "Editor" ? "Alpine lakes" : "All notes"),
				)}
				{spot("hint", "···", "dots")}
			</div>
			{queue ? (
				<div className="practice">
					<div className="progress">
						{fills("border")}
						{spot("accent", null, "completed", true)}
					</div>
					<div className="flashcard">
						{fills("card")}
						{spot("muted", "GEOGRAPHY   /   LAKES", "eyebrow")}
						{spot("text", "Why do glacial lakes look blue?", "question")}
						{spot("accent", "Show answer", "primary", true)}
					</div>
					<div className="ratings">
						{spot("red", "Again")}
						{spot("orange", "Hard")}
						{spot("green", "Good")}
						{spot("blue", "Easy")}
					</div>
				</div>
			) : (
				<>
					<nav>
						{fills("sidebar")}
						{spot("text", "◩   Field journal", "notebook")}
						{spot("muted", "⌕   Search")}
						{spot("muted", "▤   Flashcards")}
						{spot("hint", "PINNED", "eyebrow")}
						{spot("accent", "▱   Alpine lakes", "active-note")}
						{spot("muted", "▱   Wildflowers")}
						{spot("muted", "▱   Trail maps")}
						{spot("border", null, "divider", true)}
						{spot("disabled", "＋   Add a note")}
						{spot("scroll", null, "scrollbar", true)}
					</nav>
					{page === "Editor" ? (
						<article>
							{spot("accent", <Landscape />, "cover")}
							{spot("text", "Alpine lakes", "headline")}
							{spot("muted", "Field notes  ·  July 16", "byline")}
							<div className="line">
								{spot("hint", "•")}
								{spot("text", "Glaciers carve deep basins.")}
							</div>
							<div className="line">
								{spot("hint", "•")}
								{spot("yellow", "Rock flour", "mark")}
								{spot("text", "scatters light.")}
							</div>
							<div className="line">
								{spot("hint", "•")}
								{spot("accent", "See also → Moraine Lake", "link")}
							</div>
						</article>
					) : (
						<article className="workspace">
							{spot("text", "All notes", "headline")}
							{spot("inset", "⌕    Find a document…", "search", true)}
							<section>
								{fills("panel")}
								{spot("hint", "RECENT DOCUMENTS", "eyebrow")}
								{spot("hover", "▱   Alpine lakes", "result", true)}
								{spot("text", "▱   Wildflowers", "result")}
								{spot("border", null, "divider", true)}
								{spot("accent", "＋   New document", "result")}
							</section>
						</article>
					)}
				</>
			)}
		</div>
	);
}
function Landscape() {
	return (
		<svg viewBox="0 0 370 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			<rect width="370" height="100" fill="var(--bat-page)" />
			<rect width="370" height="100" fill="currentColor" opacity=".22" />
			<circle cx="266" cy="36" r="22" fill="var(--bat-yellow)" />
			<path
				fill="currentColor"
				opacity=".35"
				d="M0 56L58 26 109 56 159 30 180 44 200 34 253 62 310 38 370 65V100H0Z"
			/>
			<path
				fill="currentColor"
				opacity=".72"
				d="M0 68L65 43 96 56 142 16 223 73 293 53 328 29 370 54V100H0Z"
			/>
			<path
				fill="white"
				opacity=".85"
				d="M119 36L142 16 167 34 147 27 141 32 136 27Z M313 39L328 29 348 41 328 35Z"
			/>
			<path fill="var(--bat-page)" opacity=".65" d="M0 73H370V100H0Z" />
			<path
				stroke="currentColor"
				opacity=".45"
				strokeWidth="2"
				d="M120 80h38m66 1h30m-84 8h52m-75 6h40"
			/>
			<path
				fill="currentColor"
				d="M0 48Q40 58 89 79L151 100H0ZM370 40L325 64 286 74 251 80 225 100H370Z"
			/>
			<g fill="var(--bat-text)" opacity=".7">
				<path d="M0 68L97 94 108 100H0ZM370 64L266 100H370Z" />
				{[12, 29, 39, 64, 81, 302, 326, 342, 360].map((x, i) => (
					<path
						key={x}
						transform={`translate(${x} ${i === 0 || i === 8 ? 78 : 95}) scale(${0.48 + (i % 3) * 0.23})`}
						d="M0 -54L-10 -30H-6L-14 -15H-9L-17 0H17L9 -15H14L6 -30H10Z"
					/>
				))}
			</g>
		</svg>
	);
}
