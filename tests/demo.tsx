import { render } from "react-dom";
import { Studio } from "../src/Studio.tsx";
import { encode, decode, presets } from "../src/theme.ts";
const key = "build-a-theme/preview";
function load() {
	try {
		return decode(localStorage.getItem(key));
	} catch {
		return presets[0];
	}
}
render(
	<Studio
		initial={load()}
		enabled
		save={async (theme) => localStorage.setItem(key, encode(theme))}
	/>,
	document.getElementById("root"),
);
