import { renderWidget, usePlugin } from "@remnote/plugin-sdk";
import { useState, useEffect } from "react";
import css from "../studio.css";
import { Studio } from "../Studio.tsx";
import { backup, readTheme, storageKey } from "../settings.ts";
import { encode, type Theme } from "../theme.ts";

function Popup() {
	const plugin = usePlugin();
	const [state, setState] = useState<React.ComponentProps<typeof Studio>>();
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		Promise.all([readTheme(plugin), backup(plugin), plugin.settings.getSetting("enabled")])
			.then(([theme, legacy, enabled]) =>
				setState({
					initial: theme,
					legacy,
					enabled: enabled !== false,
					save: (next: Theme) =>
						plugin.storage.setSynced(storageKey, { code: encode(next) }),
					close: () => plugin.widget.closePopup(),
				}),
			)
			.catch(() => setFailed(true));
	}, [plugin]);
	if (state) return <Studio {...state} />;
	return (
		<div className="bat">
			<style>{css}</style>
			{failed ? (
				<p role="alert">
					Could not open your palette. Try Reload Theme after sync.{" "}
					<button onClick={() => plugin.widget.closePopup()}>Close</button>
				</p>
			) : (
				<p>Loading palette…</p>
			)}
		</div>
	);
}
renderWidget(Popup);
