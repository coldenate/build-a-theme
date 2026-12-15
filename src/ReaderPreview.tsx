import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";
import css from "./reader-preview.css";

export function ReaderPreview({ spot, fills }: PreviewControls) {
	return (
		<div className="bat-reader">
			<style>{css}</style>
			{fills("page")}
			<div className="bat-reader-notes">
				<div className="bat-reader-bar">
					{spot("muted", <>{icon("split")} Menu</>)}
					{spot(
						"hint",
						<>
							{icon("star")}
							{icon("more")}
							{icon("cross")}
						</>,
					)}
				</div>
				<div className="bat-reader-body">
					{spot("text", "Alpine lakes", "bat-reader-title")}
					<div className="bat-reader-meta">
						{spot("hint", <>{icon("tag")} Tag</>)}
						{spot("hint", <>{icon("mic")} Record</>)}
					</div>
					<div>{spot("text", <strong>Glacial meltwater</strong>)}</div>
					<div className="bat-reader-child">
						{spot("yellow", "Rock flour", "bat-reader-highlight")} {spot("muted", "→")}{" "}
						{spot("text", "Fine rock particles")}
					</div>
					<div className="bat-reader-child">
						{spot("text", "Example")} {spot("muted", "→")}{" "}
						{spot("accent", "Moraine Lake")}
					</div>
				</div>
				<div className="bat-reader-tools">
					{fills("panel")}
					{spot("muted", <>{icon("cards")}Flashcard</>)}
					{spot("muted", <>{icon("box")}Todo</>)}
					{spot("muted", <>{icon("table")}Table</>)}
					{spot("muted", <>{icon("plus")}More</>)}
				</div>
			</div>
			<div className="bat-reader-source">
				<div className="bat-reader-phone bat-reader-heading">
					{spot("text", icon("right"), "bat-reader-back")}
					{spot("text", "Glacial lakes.pdf", "bat-reader-name")}
					{spot("text", icon("more"))}
				</div>
				<div className="bat-reader-bar">
					{spot("muted", "Glacial lakes.pdf")}
					{spot(
						"muted",
						<>
							{icon("more")}
							{icon("cross")}
							{icon("split")}
						</>,
					)}
				</div>
				<div
					className="bat-reader-canvas"
					title="PDF colors are managed in RemNote’s reader"
				>
					<SamplePaper />
					{spot("muted", "1", "bat-reader-number")}
				</div>
				<div className="bat-reader-phone bat-reader-controls">
					{spot("muted", tool("M4 5h12M5 5v2m10-2v2M10 5v11m-3 0h6"))}
					{spot("muted", tool("M7 3H4v3m8-3h4v4M4 10v5h3M10 9l1 8 2-3 4-1z"))}
					{spot(
						"green",
						tool(
							"M5 10V5a1.25 1.25 0 0 1 2.5 0v4-6a1.25 1.25 0 0 1 2.5 0v6-5a1.25 1.25 0 0 1 2.5 0v5-3a1.25 1.25 0 0 1 2.5 0v7a5 5 0 0 1-5 5H9c-2 0-3-2-4-3l-3-5Q2 8 5 10Z",
							true,
						),
						"bat-reader-selected",
					)}
					{spot("muted", tool("m13 2-8 9 4 4 9-8M6 12l-4 5h5l2-3m2 3h6"))}
					{spot("muted", tool("M3 4h14v12H3zM6 10h1m2.5 0h1m2.5 0h1"))}
					{spot("muted", tool("m7 11 9-9q3-1 2 2l-8 10Zm0 0q-4 0-5 7 7-1 8-4"))}
				</div>
				<div className="bat-reader-bar bat-reader-annotate">
					{spot("accent", icon("edit"), "bat-reader-pen")}
					{spot("muted", icon("expand"))}
					<div
						className="bat-reader-swatches"
						aria-hidden="true"
						title="PDF highlight colors are set in RemNote’s reader"
					>
						{["#ffe5e9", "#ffe8dd", "#fff8d9", "#d1ffee", "#d4f0ff", "#f6ebff"].map(
							(color) => (
								<i key={color} style={{ background: color }} />
							),
						)}
					</div>
					{spot("muted", icon("more"))}
					{spot("muted", <>{icon("search")}100%</>)}
				</div>
			</div>
		</div>
	);
}

// RemNote manages PDF paper and annotations independently of the app theme.
function SamplePaper() {
	return (
		<div className="bat-reader-paper">
			<strong>Glacial lakes</strong>
			<p>
				Meltwater collects in the basin left by a retreating glacier. A ridge of debris
				called a moraine can dam the lake.
			</p>
			<svg
				viewBox="0 0 200 69"
				role="img"
				aria-label="Cross section of a glacier draining into a lake behind a moraine"
			>
				<path
					fill="#b1a998"
					d="M0 26L37 32 64 46 102 59 146 58 171 36 180 32 200 42V69H0Z"
				/>
				<path fill="#b7e1ed" d="M0 26L37 32 64 46 102 59 112 59 101 44 72 34 42 19 0 12Z" />
				<path fill="#449ea9" d="M88 40H166L146 58 102 59 96 48Z" />
				<path
					stroke="#718792"
					strokeWidth=".7"
					fill="none"
					d="M0 35L41 41 60 52 82 62M0 44L33 49 65 63M155 63L178 43 200 51"
				/>
				<path stroke="#7ca9c1" strokeWidth=".65" d="M37 12v12M128 32v16M180 26v13" />
				<g fontSize="8" fill="#283940" textAnchor="middle" fontFamily="system-ui">
					<text x="37" y="10">
						Glacier
					</text>
					<text x="128" y="30">
						Lake
					</text>
					<text x="180" y="24">
						Moraine
					</text>
				</g>
			</svg>
			<em>Fig. 1. A moraine-dammed lake.</em>
			<p>
				Glaciers grind the bedrock into <span>rock flour</span>. These tiny particles stay
				suspended in the lake and scatter sunlight, giving the water a distinctive turquoise
				hue.
			</p>
		</div>
	);
}

function tool(path: string, filled = false) {
	return (
		<svg
			viewBox="0 0 20 20"
			aria-hidden="true"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth={filled ? 0 : 1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={path} />
		</svg>
	);
}
