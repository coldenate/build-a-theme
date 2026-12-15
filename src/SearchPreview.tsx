import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";
import { PhoneNav } from "./PhoneNav.tsx";
import css from "./search-preview.css";

export function SearchPreview({ spot, fills }: PreviewControls) {
	return (
		<div className="bat-search">
			<style>{css}</style>
			{fills("page")}
			<div className="bat-search-behind" aria-hidden="true">
				<strong>Field journal</strong>
				<span>{icon("search")}Search</span>
				<span>{icon("grid")}Documents & Folders</span>
				<span>{icon("calendar")}Today's Note</span>
				<span>{icon("cards")}Flashcards</span>
				<span>{icon("create")}Create</span>
				<small>Pinned</small>
				<span>{icon("file")}Alpine lakes</span>
				<span>{icon("file")}Wildflowers</span>
			</div>
			<div className="bat-search-window">
				{fills("panel")}
				<div className="bat-search-query">
					{fills("sidebar", "bat-search-field")}
					{spot("hint", icon("search"))}
					{spot("text", "Moraine", "bat-search-input")}
					{spot("muted", "Clear")}
					{spot("hint", icon("expand"), "bat-search-expand")}
					{spot("accent", "Done", "bat-search-done")}
				</div>
				<div className="bat-search-body">
					<div>
						{spot("muted", "Text in Document", "bat-search-group")}
						<div className="bat-search-hit">
							{fills("hover")}
							{spot("hint", icon("file"))}
							<div>
								{spot("muted", "Alpine lakes")}
								{spot(
									"text",
									<>
										<strong>Moraine</strong> Lake
									</>,
								)}
							</div>
							{spot(
								"muted",
								<>
									Open <kbd>↵</kbd>
								</>,
								"bat-search-open",
							)}
						</div>
						<div className="bat-search-hit">
							{spot("hint", icon("file"))}
							<div>
								{spot("muted", "Field observations")}
								{spot(
									"text",
									<>
										Terminal <strong>moraine</strong>
									</>,
								)}
							</div>
						</div>
						{spot("muted", "Documents", "bat-search-group")}
						<div className="bat-search-hit">
							{spot("hint", icon("file"))}
							{spot(
								"text",
								<>
									<strong>Moraine</strong> Lake trail
								</>,
							)}
						</div>
						<div className="bat-search-hit">
							{spot("hint", icon("plus"))}
							{spot("inset", "Create Bullet", "bat-search-create", true)}
							{spot("text", "Moraine")}
						</div>
					</div>
					<div className="bat-search-context">
						{spot("text", "Alpine lakes", "bat-search-title")}
						{spot("text", "Glacial lakes")}
						{spot("text", "Rock flour scatters light.")}
						{spot("text", "Examples")}
						{spot("accent", "Moraine Lake", "bat-search-match")}
						{spot("text", "Lake Louise")}
						{spot("text", "Peyto Lake")}
						{spot("text", "Seasonal changes")}
					</div>
				</div>
				<div className="bat-search-keys">
					{spot(
						"muted",
						<>
							<kbd>↑</kbd>
							<kbd>↓</kbd>Select
						</>,
					)}
					{spot(
						"muted",
						<>
							<kbd>Tab</kbd>Search within
						</>,
					)}
					{spot(
						"muted",
						<>
							<kbd>⇧</kbd>
							<kbd>↵</kbd>Open in new pane
						</>,
					)}
				</div>
				<PhoneNav spot={spot} active="search" />
			</div>
		</div>
	);
}
