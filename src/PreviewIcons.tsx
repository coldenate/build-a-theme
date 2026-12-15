const glyphs = {
	home: "M2 9l8-7 8 7v8h-6v-5H8v5H2Z",
	plus: "M3 10h14M10 3v14",
	filter: "M2 5h16M5 10h10M8 15h4",
	sort: "M6 17V3m-4 4 4-4 4 4m4-4v14m-4-4 4 4 4-4",
	expand: "M12 3h5v5M17 3l-5 5m-4 4-5 5m0-5v5h5",
	settings:
		"M8 2h4l.6 2.2 2 .9 2.2-.7 1.8 3.1L17 9v2l1.6 1.5-1.8 3.1-2.2-.7-2 .9L12 18H8l-.6-2.2-2-.9-2.2.7-1.8-3.1L3 11V9L1.4 7.5l1.8-3.1 2.2.7 2-.9ZM13 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
	sparkles: "M8 3Q8 11 1 11q7 0 7 8 0-8 7-8-7 0-7-8zM16 1v6m-3-3h6",
	list: "M3 5h1m3 0h10M3 10h1m3 0h10M3 15h1m3 0h10",
	table: "M2 3h16v14H2zM2 8h16M2 13h16M8 3v14",

	edit: "m3 13 10-10 4 4-10 10-5 1zM11 5l4 4",
	skip: "M2 4l8 6-8 6zM10 4l8 6-8 6z",
	cross: "m4 4 12 12M4 16 16 4",
	wave: "M1 10q2-6 4.5 0t4.5 0 4.5 0 4.5 0",
	check: "m3 10 5 5 9-10",
	bolt: "m12 2-8 10h6l-2 6 8-10h-6z",
	search: "M14 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-1 4 4 4",
	grid: "M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z",
	calendar: "M3 5h14v12H3zM3 9h14M7 3v4m6-4v4",
	cards: "m3 10 5-8 9 6-5 8zM3 13l8 5",
	create: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM6 10h8m-4-4v8",
	file: "M5 2h7l4 4v12H5zM12 2v5h4M8 10h5m-5 3h4",
	folder: "M2 5h6l2 2h8v10H2z",
	switch: "m7 7 3-3 3 3m-6 6 3 3 3-3",
	split: "M2 4h16v12H2zM12 4v12",
	down: "m5 8 5 5 5-5",
	right: "m8 5 5 5-5 5",
	star: "m10 2 2.5 5 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4L7.5 7Z",
	more: "M4 10h.7m5 0h.7m5 0h.7",
	upload: "M3 12v5h14v-5M6 7l4-4 4 4m-4-4v10",
	tag: "M3 3h7l8 8-7 7-8-8zM7 7h.5",
	mic: "M7 5a3 3 0 0 1 6 0v4a3 3 0 0 1-6 0zM4 9a6 6 0 0 0 12 0m-6 6v3",
	box: "M3 5q0-2 2-2h10q2 0 2 2v10q0 2-2 2H5q-2 0-2-2Z",
};
export type Glyph = keyof typeof glyphs;
export function icon(name: Glyph) {
	return (
		<svg
			viewBox="0 0 20 20"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			strokeWidth={name === "more" ? 2.6 : 1.55}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={glyphs[name]} />
		</svg>
	);
}
