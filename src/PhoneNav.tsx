import type { PreviewControls } from "./Preview.tsx";
import { icon } from "./PreviewIcons.tsx";

export function PhoneNav({
	spot,
	active,
}: Pick<PreviewControls, "spot"> & { active?: "home" | "search" | "cards" }) {
	return (
		<div className="bat-phone-nav">
			{(["home", "search", "plus", "calendar", "cards"] as const).map((name) => (
				<div key={name}>
					{spot(active === name || name === "plus" ? "accent" : "muted", icon(name))}
				</div>
			))}
		</div>
	);
}
