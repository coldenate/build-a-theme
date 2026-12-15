import { PhoneNav } from "./PhoneNav.tsx";
import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";
import { PreviewSidebar } from "./PreviewSidebar.tsx";
import css from "./home-preview.css";

const week = [11, 8, 13, 2, 12, 15, 3];

function WeekChart() {
	return (
		<svg viewBox="0 0 124 100" aria-hidden="true" className="bat-home-chart">
			{week.map((count, i) => (
				<g key={i} transform={`translate(${5 + i * 16} 70)`}>
					<rect
						x="-4.5"
						y={-count * 4.5}
						width="9"
						height={count * 4.5}
						rx="4.5"
						fill={count >= 15 ? "#0457ff" : count >= 8 ? "#519cff" : "currentColor"}
					/>
					{count >= 8 && (
						<path
							fill="var(--bat-page)"
							d="M0-10C0-7 2-8 2-6Q4-8 3-4A3 3 0 0 1-3-4Q-3-7 0-10"
						/>
					)}
					<text y="12" textAnchor="middle">
						{"MTWTFSS"[i]}
					</text>
				</g>
			))}
			<text x="123" y="9" textAnchor="end">
				16
			</text>
			<text x="123" y="39" textAnchor="end">
				8
			</text>
			<text x="123" y="71" textAnchor="end">
				0
			</text>
			<circle cx="12" cy="94" r="2.5" fill="#519cff" />
			<text x="17" y="97">
				Hit Streak
			</text>
			<circle cx="67" cy="94" r="2.5" fill="#0457ff" />
			<text x="72" y="97">
				Daily Goal
			</text>
		</svg>
	);
}

export function HomePreview({ spot, fills }: PreviewControls) {
	return (
		<div className="bat-home bat-with-sidebar">
			<style>{css}</style>
			{fills("page")}
			<PreviewSidebar spot={spot} fills={fills} active="Flashcards" />
			<div className="bat-home-content">
				<div className="bat-home-banner">
					<div className="bat-home-column">
						<div className="bat-home-heading-row">
							{spot(
								"text",
								<svg
									aria-hidden="true"
									viewBox="0 0 20 20"
									stroke="currentColor"
									strokeWidth="2"
								>
									<path d="M3 5h14M3 10h14M3 15h14" />
								</svg>,
								"bat-home-menu",
							)}
							{spot("text", "Flashcards", "bat-home-title")}
						</div>
						<div className="bat-home-tabs">
							{spot("accent", "Home")}
							{spot("hint", "Cards")}
							{spot("hint", "Stats")}
							{spot("hint", "Exams")}
						</div>
						<div className="bat-home-heading">
							{spot(
								"accent",
								<svg
									aria-hidden="true"
									viewBox="0 0 20 20"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.7"
								>
									<path d="M17 8a7.5 7.5 0 1 1-5-5M13 10a3.5 3.5 0 1 1-4-3M9 11l9-9m-4 4V2m0 4h4" />
								</svg>,
							)}
							{spot("text", "Today’s Goal")}
						</div>
						<div className="bat-home-summary">
							<div className="bat-home-daily">
								<div>
									{spot("text", "12", "bat-home-number")}{" "}
									{spot("muted", "cards due for today")}
								</div>
								<div className="bat-home-progress">
									{spot(
										"text",
										<>
											<span className="bat-home-priority" />
											Currently Studying
										</>,
										"bat-home-progress-label",
									)}
									{spot("muted", "12 Cards", "bat-home-progress-label")}
									{spot("border", null, "bat-home-track", true)}
								</div>
								{/* RemNote gives the practice action and streak graphics fixed brand colors. */}
								<span
									className="bat-home-practice"
									title="RemNote uses a fixed color for this button"
								>
									Practice 12 Cards · 3&nbsp;min
								</span>
							</div>
							<div className="bat-home-week">
								<div>
									{spot(
										"text",
										<>
											<b>2</b> day streak
										</>,
									)}
									<span className="bat-home-reminder">
										<svg viewBox="0 0 16 16" aria-hidden="true">
											<path
												fill="currentColor"
												fillRule="evenodd"
												d="M8 1 16 15H0ZM7.25 6V10H8.75V6ZM7.25 11V12.5H8.75V11Z"
											/>
										</svg>
										Practice 8 cards
									</span>
								</div>
								<WeekChart />
							</div>
						</div>
					</div>
				</div>
				<div className="bat-home-column">
					<div className="bat-home-heading">
						<span className="bat-home-priority" />
						{spot("text", "Currently Studying")}
					</div>
					{["Alpine lakes", "Wildflowers"].map((name, i) => (
						<div key={name} className="bat-home-deck">
							{spot("hint", icon("file"))}
							{spot("text", name)}
							{spot(
								"muted",
								<>
									{icon("cards")}
									{i ? 5 : 7} Due
								</>,
								"bat-home-due",
							)}
							{spot("hint", icon("more"))}
						</div>
					))}
				</div>
			</div>
			<PhoneNav spot={spot} active="cards" />
		</div>
	);
}
