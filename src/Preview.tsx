import type { CSSProperties, ReactNode } from "react";
import { roles, variables, type Theme, type Role } from "./theme.ts";

import { SearchPreview } from "./SearchPreview.tsx";
import { TutorPreview } from "./TutorPreview.tsx";
import { ReaderPreview } from "./ReaderPreview.tsx";
import { HomePreview } from "./HomePreview.tsx";
import { TablesPreview } from "./TablesPreview.tsx";
import { PhoneNav } from "./PhoneNav.tsx";
import { PreviewSidebar, DocumentActions } from "./PreviewSidebar.tsx";
import { icon, type Glyph } from "./PreviewIcons.tsx";

export type PreviewControls = {
	spot: (role: Role, children: ReactNode, kind?: string, background?: boolean) => JSX.Element;
	fills: (role: Role, kind?: string) => JSX.Element;
};

const scenes = {
	Search: SearchPreview,
	"AI Tutor": TutorPreview,
	"PDF Reader": ReaderPreview,
	Tables: TablesPreview,
	"Flashcards Home": HomePreview,
};
export type PreviewPage = "Editor" | "Queue" | keyof typeof scenes;
export const pages: PreviewPage[] = [
	"Editor",
	"Queue",
	...(Object.keys(scenes) as (keyof typeof scenes)[]),
];
type Props = { theme: Theme; page: PreviewPage; select: (key: Role) => void };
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
	if (page === "Editor") {
		const item = (role: Role, glyph: Glyph, label: string, kind = "") =>
			spot(
				role,
				<>
					{icon(glyph)}
					{label}
				</>,
				kind,
			);
		return (
			<div
				className="mock editor bat-with-sidebar"
				style={variables(colors) as CSSProperties}
			>
				{fills("page")}
				<PreviewSidebar spot={spot} fills={fills} active="Alpine lakes" />
				<article>
					<DocumentActions spot={spot} />
					<div className="bat-phone-doc-tools">
						{spot("text", icon("right"), "bat-phone-back")}
						{spot(
							"text",
							<>
								{icon("cards")}
								<small>3</small>
							</>,
							"bat-phone-due",
						)}
						{spot("muted", icon("upload"))}
						{spot("muted", icon("more"))}
					</div>
					<div className="doc-body">
						{spot("text", "Alpine lakes", "headline")}
						<div className="doc-meta">
							{item("hint", "upload", "Upload PDF/PPT")}
							{item("hint", "tag", "Tag")}
							{item("hint", "mic", "Record")}
						</div>
						<div className="bat-rem-tree">
							<div>
								{spot("text", <strong>Glacial lakes</strong>)}
								{spot("muted", "→")}
								{spot(
									"text",
									<>
										Form in{" "}
										<span className="bat-basin-detail">glacier-carved </span>
										basins
									</>,
								)}
							</div>
							<div className="child">
								{spot("text", <em>Color</em>)}
								{spot("muted", "→")}
								{spot("yellow", "Rock flour", "mark")}
								{spot("text", "scatters light.")}
							</div>
							<div className="child">
								{spot("text", "Example:")}
								{spot("accent", "Moraine Lake")}
							</div>
							<div className="folded">
								{spot("hint", icon("right"))}
								{spot("text", "Seasonal changes")}
							</div>
							<div>
								{spot("border", icon("box"))}
								{spot("text", "Compare water samples")}
							</div>
							<div className="subdoc">
								{item("text", "file", "Field observations")}
							</div>
						</div>
					</div>
					<PhoneNav spot={spot} />
				</article>
			</div>
		);
	}
	if (page === "Queue") {
		function grade(role: Role, glyph: Glyph, label: string, interval: string) {
			return spot(
				role,
				<>
					{icon(glyph)}
					<span>{label}</span>
					<small>{interval}</small>
				</>,
				"bat-grade",
			);
		}
		return (
			<div className="mock bat-queue" style={variables(colors) as CSSProperties}>
				{fills("sidebar")}
				<div className="bat-queue-top">
					{spot("text", "Alpine lakes")}
					{spot(
						"text",
						<>
							{icon("cards")}
							<span>
								7<span> Left</span>
							</span>
						</>,
						"bat-remaining",
					)}
					<div className="bat-actions">
						{spot("text", icon("edit"))}
						{spot("text", icon("skip"))}
						{spot("text", icon("more"))}
						{spot("text", icon("cross"))}
					</div>
				</div>
				<div className="bat-track">
					{fills("border")}
					{spot("accent", null, "bat-complete", true)}
					{spot(
						"muted",
						<svg
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.6"
							strokeLinecap="round"
							aria-hidden="true"
						>
							<circle cx="9" cy="11" r="7" />
							<circle cx="9" cy="11" r="3" />
							<path d="M9 11 18 2m-4 4V3m0 3h3" />
						</svg>,
						"bat-phone-target",
					)}
				</div>
				<div className="bat-study">
					{fills("card")}
					{spot("text", "Why do glacial lakes look turquoise?", "bat-question")}
					{spot("border", null, "bat-separator", true)}
					<div className="bat-answer">
						{spot("accent", "Rock flour")}{" "}
						{spot(
							"text",
							<>
								<span className="bat-water-detail">suspended in the water </span>
								scatters light.
							</>,
						)}
					</div>
					<div className="bat-grades">
						{grade("red", "cross", "Forgot", "1 min")}
						{grade("orange", "wave", "Hard", "12 hours")}
						{grade("green", "check", "Good", "24 hours")}
						{grade("blue", "bolt", "Easy", "4 days")}
					</div>
				</div>
			</div>
		);
	}
	const Scene = scenes[page];
	return (
		<div className="mock bat-scene" style={variables(colors) as CSSProperties}>
			<Scene spot={spot} fills={fills} />
		</div>
	);
}
