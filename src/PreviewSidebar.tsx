import type { PreviewControls } from "./Preview.tsx";
import { icon, type Glyph } from "./PreviewIcons.tsx";
import type { Role } from "./theme.ts";

export function PreviewSidebar({
	spot,
	fills,
	active,
}: PreviewControls & { active: "Alpine lakes" | "AI Tutor" | "Flashcards" | "Lake survey" }) {
	const item = (role: Role, glyph: Glyph, label: string, kind = "") =>
		spot(
			active === label ? "text" : role,
			<>
				{icon(glyph)}
				{label}
			</>,
			active === label ? "current" : kind,
		);
	return (
		<nav className="bat-preview-sidebar" aria-label="Sample sidebar">
			{fills("sidebar")}
			{spot(
				"text",
				<>
					<span className="avatar" />
					Field journal{icon("switch")}
					<span className="end">{icon("split")}</span>
				</>,
				"account",
			)}
			{item("muted", "search", "Search")}
			{item("muted", "grid", "Documents & Folders")}
			{active !== "Alpine lakes" && item("muted", "sparkles", "AI Tutor")}
			{item("muted", "calendar", "Today's Note")}
			{spot(
				active === "Flashcards" ? "text" : "muted",
				<>
					{icon("cards")}Flashcards
					<span className="end count">{active === "Flashcards" ? 12 : 3}</span>
				</>,
				active === "Flashcards" ? "current" : "",
			)}
			{item("accent", "create", "Create", "strong")}
			{spot("hint", "Pinned", "group-label")}
			{item("muted", "folder", "Geography")}
			{item("muted", "file", "Alpine lakes")}
			{active === "Lake survey" && item("muted", "table", "Lake survey")}
			{active !== "Lake survey" && item("muted", "file", "Wildflowers")}
			{active === "Alpine lakes" && item("muted", "file", "Trail maps")}
			{spot("hint", "Unpinned", "group-label")}
			{item("muted", "file", "Field observations")}
			{fills("border", "edge")}
			{fills("scroll", "thumb")}
		</nav>
	);
}

export function DocumentActions({ spot }: Pick<PreviewControls, "spot">) {
	return (
		<div className="doc-actions">
			{spot(
				"accent",
				<>
					Practice <small>3 due</small>
					{icon("down")}
				</>,
				"practice-link",
			)}
			{spot("muted", "Share")}
			{spot("hint", icon("star"))}
			{spot("muted", icon("more"))}
			{spot("hint", icon("split"))}
		</div>
	);
}
