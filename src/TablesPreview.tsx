import { PhoneNav } from "./PhoneNav.tsx";
import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";
import { PreviewSidebar, DocumentActions } from "./PreviewSidebar.tsx";
import css from "./tables-preview.css";

const observations = [
	["Moraine Lake", "Jun 12", "Turquoise"],
	["Lake Louise", "Jun 13", "Blue"],
	["Peyto Lake", "Jun 18", "Turquoise"],
	["Bow Lake", "Jun 20", "Green"],
];

export function TablesPreview({ spot, fills }: PreviewControls) {
	return (
		<div className="editor bat-tables bat-with-sidebar">
			<style>{css}</style>
			{fills("page")}
			<PreviewSidebar spot={spot} fills={fills} active="Lake survey" />
			<article>
				<DocumentActions spot={spot} />
				<div className="bat-phone-doc-tools">
					{spot("text", icon("right"), "bat-phone-back")}
					{spot("muted", icon("upload"))}
					{spot("muted", icon("more"))}
				</div>
				<div className="bat-survey">
					{spot("text", "Lake survey", "headline")}
					<div className="bat-survey-meta">
						{spot("muted", "2 Properties · 0 Templates")}
						{spot("accent", <>View Configuration{icon("down")}</>)}
					</div>
					<div className="bat-survey-tools">
						{spot("text", <>{icon("table")}All Tagged Bullets</>, "bat-survey-label")}
						{spot("hint", icon("down"), "bat-survey-toggle")}
						{spot("muted", icon("search"))}
						{spot("muted", icon("filter"))}
						{spot("muted", icon("sort"), "bat-survey-sort")}
						{spot("muted", icon("expand"), "bat-survey-expand")}
						{spot("muted", icon("cards"), "bat-survey-cards")}
						{spot("muted", icon("settings"), "bat-survey-settings")}
						{spot(
							"accent",
							<>
								{icon("plus")}Add Row{icon("down")}
							</>,
							"bat-survey-add",
						)}
					</div>
					<div className="bat-survey-grid">
						<table>
							<thead>
								<tr>
									<th>{spot("text", <>{icon("file")}Name</>)}</th>
									<th>{spot("text", <>{icon("calendar")}Visited</>)}</th>
									<th>{spot("text", <>{icon("list")}Color</>)}</th>
									<th>{spot("hint", icon("plus"))}</th>
								</tr>
							</thead>
							<tbody>
								{observations.map(([lake, date, color], i) => (
									<tr key={lake}>
										<td>{spot("text", lake)}</td>
										<td>{spot("text", date)}</td>
										<td>{spot("inset", color, "bat-survey-tag", true)}</td>
										<td>{i === 1 && spot("hint", icon("more"))}</td>
									</tr>
								))}
							</tbody>
						</table>
						{spot("hint", <>{icon("plus")}Add Row</>, "bat-survey-row")}
						{fills("border", "bat-survey-edge")}
					</div>
				</div>
			</article>
			<PhoneNav spot={spot} />
		</div>
	);
}
