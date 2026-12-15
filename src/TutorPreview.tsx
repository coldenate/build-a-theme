import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";
import { PhoneNav } from "./PhoneNav.tsx";
import { PreviewSidebar } from "./PreviewSidebar.tsx";
import css from "./tutor-preview.css";

export function TutorPreview({ spot, fills }: PreviewControls) {
	return (
		<div className="bat-tutor bat-with-sidebar">
			<style>{css}</style>
			{fills("page")}
			<PreviewSidebar spot={spot} fills={fills} active="AI Tutor" />
			<div className="bat-tutor-chat">
				<div className="bat-tutor-tools">
					{spot("muted", "AI Tutor", "bat-tutor-heading")}
					{spot("hint", icon("plus"))}
					{spot("hint", icon("settings"))}
				</div>
				<div className="bat-tutor-thread">
					{spot(
						"inset",
						"Why are glacial lakes blue? Quiz me next.",
						"bat-tutor-ask",
						true,
					)}
					{spot(
						"text",
						<>
							Glaciers grind rock into a fine powder called{" "}
							<strong>rock flour</strong>. In water, these tiny particles scatter blue
							and green light.
						</>,
					)}
					<div className="bat-tutor-quiz">
						<div className="bat-tutor-source">
							{fills("sidebar")}
							{spot("hint", "TEXT INPUT")}
							{spot("text", "Rock flour and lake color")}
						</div>
						<div className="bat-tutor-offer">
							{spot(
								"text",
								<>
									<svg
										viewBox="0 0 20 20"
										aria-hidden="true"
										fill="none"
										stroke="var(--bat-accent)"
										strokeWidth="1.5"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M7 4q3-5 6 0 5 0 4 5 3 4-2 6-1 5-5 2-5 3-5-2-5-2-2-6-1-5 4-5Z" />
										<path d="M8 8a2 2 0 1 1 3 1.7q-1 .5-1 1.5m0 2.3h.01" />
									</svg>
									Alpine lakes quiz
								</>,
							)}
							{spot("accent", "Quiz Me", "bat-tutor-start", true)}
						</div>
					</div>
				</div>
				<div className="bat-tutor-composer">
					{spot("hint", "Ask anything…")}
					<div className="bat-tutor-options">
						{spot("hint", icon("plus"))}
						{spot("hint", <>{icon("sparkles")}Default</>, "bat-tutor-model")}
						{spot(
							"disabled",
							<svg
								viewBox="0 0 20 20"
								aria-hidden="true"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.6"
								strokeLinejoin="round"
							>
								<path d="m2 9 16-6-6 15-3-6-7-3Zm7 3 9-9" />
							</svg>,
						)}
					</div>
				</div>
				<div className="bat-tutor-credits">
					{spot(
						"muted",
						<>
							<strong>198</strong> AI credits left · 2 used in this chat
						</>,
					)}
					{spot("hint", "Report issue")}
				</div>
				<PhoneNav spot={spot} />
			</div>
		</div>
	);
}
