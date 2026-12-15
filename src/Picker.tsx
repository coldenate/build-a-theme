import { useState, useEffect, useRef, type PointerEvent } from "react";
import { hex, contrast, sample, roles, type Theme, type Role } from "./theme.ts";

function hsv(color: string) {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
	const max = Math.max(r, g, b),
		delta = max - Math.min(r, g, b);
	const sector =
		max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
	return { h: delta ? (sector * 60 + 360) % 360 : 0, s: max ? delta / max : 0, v: max };
}
function rgb({ h, s, v }: ReturnType<typeof hsv>) {
	return (
		"#" +
		[5, 3, 1]
			.map((n) => {
				const k = (n + h / 60) % 6;
				return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))))
					.toString(16)
					.padStart(2, "0");
			})
			.join("")
	);
}
const clamp = (n: number) => Math.min(1, Math.max(0, n));
type Props = {
	back?: () => void;
	theme: Theme;
	role: Role;
	edit: (value: string, group?: string) => void;
};
export function Picker({ theme, role, edit, back }: Props) {
	const color = theme.colors[role];
	const [point, setPoint] = useState(() => hsv(color));
	const [draft, setDraft] = useState(color);
	const last = useRef(color);
	useEffect(() => {
		if (last.current !== color) {
			setPoint(hsv(color));
			setDraft(color);
			last.current = color;
		}
	}, [color]);
	function update(change: Partial<typeof point>) {
		const next = { ...point, ...change };
		setPoint(next);
		last.current = rgb(next);
		setDraft(last.current);
		edit(last.current, role);
	}
	function drag(event: PointerEvent<HTMLDivElement>) {
		const el = event.currentTarget;
		if (event.type === "pointerdown") el.setPointerCapture(event.pointerId);
		if (!el.hasPointerCapture(event.pointerId)) return;
		const bounds = el.getBoundingClientRect();
		update({
			s: clamp((event.clientX - bounds.left) / bounds.width),
			v: clamp(1 - (event.clientY - bounds.top) / bounds.height),
		});
	}
	const pair = sample(theme.colors, role);
	const ratio = contrast(pair.color, pair.background);
	return (
		<aside className="inspector">
			<div className="role-heading">
				<span className="chip" style={{ background: color }} />
				<strong>{roles[role][0]}</strong>
				{back && (
					<button className="back-preview" onClick={back}>
						View preview ↑
					</button>
				)}
			</div>
			<p>{roles[role][1]}</p>
			<div
				className="square"
				style={{ backgroundColor: "hsl(" + point.h + " 100% 50%)" }}
				onPointerDown={drag}
				onPointerMove={drag}
				tabIndex={0}
				role="group"
				aria-label="Saturation and brightness. Use arrow keys."
				onKeyDown={(e) => {
					if (e.key.startsWith("Arrow")) {
						e.preventDefault();
						const step = e.shiftKey ? 0.1 : 0.01;
						update({
							s: clamp(
								point.s +
									step * Number(e.key === "ArrowRight") -
									step * Number(e.key === "ArrowLeft"),
							),
							v: clamp(
								point.v +
									step * Number(e.key === "ArrowUp") -
									step * Number(e.key === "ArrowDown"),
							),
						});
					}
				}}
			>
				<i
					style={{
						left: point.s * 100 + "%",
						top: (1 - point.v) * 100 + "%",
						background: color,
					}}
				/>
			</div>
			<input
				className="hue"
				type="range"
				aria-label="Hue"
				value={point.h}
				min={0}
				max={360}
				onChange={(e) => update({ h: +e.target.value })}
			/>
			<div className="hexrow">
				<label>
					Hex
					<input
						aria-label="Hex color"
						spellCheck={false}
						maxLength={7}
						value={draft}
						aria-invalid={!hex(draft)}
						onFocus={(e) => e.target.select()}
						onChange={(e) => {
							const raw = e.target.value;
							setDraft(raw);
							const next = hex(raw);
							if (next && raw.replace("#", "").length === 6) {
								last.current = next;
								setPoint(hsv(next));
								edit(next, role);
							}
						}}
						onKeyDown={(e) => {
							if (e.key === "Enter") e.currentTarget.blur();
						}}
						onBlur={() => {
							const value = hex(draft) ?? color;
							setDraft(value);
							edit(value, role);
						}}
					/>
				</label>
				<input
					type="color"
					value={color}
					aria-label="System color picker"
					onChange={(e) => edit(e.target.value, role)}
				/>
			</div>
			{!hex(draft) && <small role="alert">Use 3 or 6 hex digits.</small>}
			<div className="contrast">
				<span
					style={{
						color: pair.color,
						background: pair.background,
					}}
				>
					Aa
				</span>
				<div>
					<b>{ratio.toFixed(2)}:1</b> {ratio < 4.5 ? "Low contrast" : "Good contrast"}
					<br />
					{pair.label}
				</div>
			</div>
		</aside>
	);
}
