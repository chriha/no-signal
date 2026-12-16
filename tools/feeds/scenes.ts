/**
 * The rooms behind the Observatory, as data. Each feed has three variants that
 * differ in exactly one object. Units are metres, angles are degrees.
 */
export type Shape = {
  kind: "box" | "cylinder";
  /** Centre. */
  at: [number, number, number];
  /** Half size. A cylinder uses x as its radius and y as its half height. */
  half: [number, number, number];
  turn: number;
  shade: number;
  glow: number;
};

export type Scene = {
  /** Width, height and depth of the room. The floor is centred on 0, 0. */
  room: [number, number, number];
  eye: [number, number, number];
  target: [number, number, number];
  /** The ceiling panel: centre x, z and half size x, z. */
  light: [number, number, number, number];
  power: number;
  shapes: Shape[];
};

type At = [number, number, number];
const box = (at: At, size: At, shade: number, glow = 0): Shape => ({
  kind: "box", at, half: [size[0] / 2, size[1] / 2, size[2] / 2], turn: 0, shade, glow,
});
const cylinder = (at: At, radius: number, height: number, shade: number, glow = 0): Shape => ({
  kind: "cylinder", at, half: [radius, height / 2, radius], turn: 0, shade, glow,
});

/** Places a group of shapes, turned around its own origin. */
function place(x: number, z: number, turn: number, shapes: Shape[], y = 0): Shape[] {
  const a = (turn * Math.PI) / 180;
  return shapes.map((shape) => ({
    ...shape,
    at: [
      x + shape.at[0] * Math.cos(a) + shape.at[2] * Math.sin(a),
      y + shape.at[1],
      z - shape.at[0] * Math.sin(a) + shape.at[2] * Math.cos(a),
    ],
    turn: shape.turn + turn,
  }));
}

const DESK = 0.74;
const desk = (width = 1.5) => [
  box([0, DESK - 0.02, 0], [width, 0.04, 0.72], 0.42),
  box([-width / 2 + 0.22, 0.36, 0], [0.4, 0.7, 0.64], 0.3),
  box([width / 2 - 0.04, 0.36, 0], [0.05, 0.7, 0.64], 0.3),
];
/** Faces -z, towards a desk that stands there. */
const chair = () => [
  box([0, 0.45, 0], [0.44, 0.05, 0.44], 0.2),
  box([0, 0.78, 0.21], [0.42, 0.34, 0.04], 0.2),
  ...[-0.19, 0.19].flatMap((x) => [
    box([x, 0.22, -0.19], [0.03, 0.44, 0.03], 0.5),
    box([x, 0.3, 0.2], [0.03, 0.6, 0.03], 0.5),
  ]),
];
const cabinet = () => [
  box([0, 0.66, 0], [0.46, 1.32, 0.6], 0.34),
  ...[0.2, 0.52, 0.84, 1.14].map((y) => box([0, y, 0.305], [0.4, 0.27, 0.012], 0.4)),
  ...[0.2, 0.52, 0.84, 1.14].map((y) => box([0, y + 0.06, 0.325], [0.12, 0.02, 0.02], 0.75)),
];
const radio = () => [
  box([0, 0.17, 0], [0.56, 0.34, 0.34], 0.14),
  box([-0.09, 0.22, 0.172], [0.26, 0.1, 0.006], 0.5, 1.3),
  cylinder([0.19, 0.36, 0], 0.03, 0.04, 0.4),
];
const cup = () => [cylinder([0, 0.05, 0], 0.042, 0.1, 0.85)];
const lamp = (on: boolean) => [
  cylinder([0, 0.01, 0], 0.08, 0.02, 0.15),
  cylinder([0, 0.2, 0], 0.01, 0.38, 0.4),
  cylinder([0, 0.4, 0], 0.1, 0.12, on ? 0.9 : 0.25, on ? 7 : 0),
];
const papers = () => [box([0, 0.006, 0], [0.21, 0.012, 0.3], 0.82)];
const door = () => [
  box([0, 1.03, 0], [0.9, 2.06, 0.05], 0.3),
  box([0.36, 1, 0.04], [0.1, 0.03, 0.04], 0.8),
];
/** A chessboard. `moved` is the square one white piece stands on. */
function chess(moved: [number, number]) {
  const shapes = [box([0, 0.01, 0], [0.5, 0.02, 0.5], 0.5)];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      shapes.push(box([-0.1875 + i * 0.125, 0.021, -0.1875 + j * 0.125], [0.06, 0.003, 0.06], 0.12));
    }
  }
  const square = (column: number, row: number, height: number, shade: number) =>
    cylinder([-0.22 + column * 0.0629, 0.02 + height / 2, -0.22 + row * 0.0629], 0.02, height, shade);
  for (const [column, row] of [[0, 0], [4, 0], [2, 1], [5, 2], [6, 1]] as const) shapes.push(square(column, row, 0.1, 0.06));
  for (const [column, row] of [[1, 6], [4, 7], [6, 6]] as const) shapes.push(square(column, row, 0.1, 0.9));
  shapes.push(square(...moved, 0.15, 0.95));
  return shapes;
}

const on = (x: number, z: number, turn: number, shapes: Shape[]) => place(x, z, turn, shapes, DESK);
type Variant = 0 | 1 | 2;
const pick = <T>(variant: Variant, ...options: [T, T, T]) => options[variant];

const ROOM: Scene["room"] = [4.6, 2.7, 4.4];
const base: Omit<Scene, "shapes"> = {
  room: ROOM,
  eye: [2.05, 2.45, 2.0],
  target: [-0.45, 0.55, -0.75],
  light: [0, -0.2, 0.6, 0.16],
  power: 9,
};

/** Oster's post. The chair moves. */
const station01 = (v: Variant): Scene => ({
  ...base,
  shapes: [
    ...place(-0.5, -1.78, 0, desk()),
    ...pick(v, place(-0.45, -1.22, 0, chair()), place(-0.2, -0.75, 28, chair()), place(0.95, -1.75, 180, chair())),
    ...on(-0.85, -1.85, 0, radio()),
    ...on(-0.1, -1.75, 8, papers()),
    ...place(-1.95, 0.1, 90, cabinet()),
    ...place(-1.95, 0.62, 90, cabinet()),
    ...place(1.55, -2.17, 0, door()),
    box([-0.4, 1.65, -2.18], [0.9, 0.6, 0.03], 0.85),
  ],
});

/** Hale's post. One chess piece moves. */
const station02 = (v: Variant): Scene => ({
  ...base,
  eye: [1.5, 2.2, 1.0],
  target: [-0.35, 0.72, -0.75],
  shapes: [
    ...place(-0.2, -0.75, 0, [box([0, DESK - 0.02, 0], [1, 0.04, 0.8], 0.42), cylinder([0, 0.36, 0], 0.05, 0.7, 0.3)]),
    ...on(-0.2, -0.75, 8, chess(pick(v, [3, 5], [3, 3], [5, 4]))),
    ...place(-0.2, -0.02, 0, chair()),
    ...place(-0.2, -1.48, 180, chair()),
    ...place(-1.85, -0.9, 90, desk()),
    ...on(-1.95, -0.9, 90, radio()),
    ...place(-1.6, -1.95, 0, cabinet()),
  ],
});

/** Voss's post. The switch box on the wall opens. */
const station03 = (v: Variant): Scene => ({
  ...base,
  eye: [-2.05, 2.4, 1.9],
  target: [0.5, 0.8, -0.95],
  shapes: [
    ...place(0.95, -1.78, 0, desk()),
    ...place(0.95, -1.2, 0, chair()),
    ...on(1.3, -1.85, 0, radio()),
    ...on(0.6, -1.75, 0, papers()),
    box([-0.75, 1.5, -2.14], [0.6, 0.8, 0.12], 0.45),
    ...pick(
      v,
      [box([-0.75, 1.5, -2.07], [0.58, 0.78, 0.02], 0.62)],
      place(-1.04, -2.07, 0, [box([-0.2, 1.5, 0.21], [0.02, 0.78, 0.58], 0.62), box([0.29, 1.5, 0.0], [0.4, 0.5, 0.02], 0.05), box([0.29, 1.5, 0.03], [0.05, 0.2, 0.05], 0.9)]),
      place(-1.04, -2.07, 0, [box([-0.2, 1.5, 0.21], [0.02, 0.78, 0.58], 0.62), box([0.29, 1.5, 0.0], [0.4, 0.5, 0.02], 0.05)]),
    ),
    ...place(2.0, 0.2, -90, cabinet()),
    ...place(2.0, 0.72, -90, cabinet()),
    ...place(2.0, 1.24, -90, cabinet()),
  ],
});

/** Maren's post: two desks. The second one is being used. */
const station04 = (v: Variant): Scene => ({
  ...base,
  eye: [2.1, 2.3, 1.7],
  target: [-0.4, 0.6, -1.0],
  shapes: [
    ...place(-1.05, -1.78, 0, desk(1.4)),
    ...place(0.75, -1.78, 0, desk(1.4)),
    ...place(-1.0, -1.25, 0, chair()),
    ...pick(v, place(0.8, -1.25, 0, chair()), place(0.8, -1.25, 0, chair()), place(0.55, -0.72, -35, chair())),
    ...on(-1.35, -1.85, 0, radio()),
    ...on(-0.65, -1.9, 0, lamp(true)),
    ...on(1.15, -1.9, 0, lamp(v > 0)),
    ...on(-0.85, -1.62, 0, cup()),
    ...on(0.6, -1.62, 0, cup()),
    ...on(0.85, -1.68, 0, papers()),
    ...on(-1.0, -1.68, 0, papers()),
    ...place(-1.95, 0.1, 90, cabinet()),
  ],
  power: 5,
});

/** Station 05, cleared in August. Only the game is left, and it goes on. */
const station05 = (v: Variant): Scene => ({
  ...base,
  target: [-0.2, 0.5, -0.6],
  shapes: [
    ...place(-0.1, -0.6, 0, [
      box([0, DESK - 0.02, 0], [0.9, 0.04, 0.8], 0.42),
      ...[-0.4, 0.4].flatMap((x) => [-0.35, 0.35].map((z) => box([x, 0.36, z], [0.05, 0.7, 0.05], 0.3))),
    ]),
    ...on(-0.1, -0.6, 0, chess([3, 5])),
    ...pick(v, place(-0.1, 0.15, 0, chair()), place(-0.1, -0.12, 0, chair()), [...place(-0.1, -0.12, 0, chair()), ...place(-0.1, -1.1, 180, chair())]),
    ...place(1.3, -2.17, 0, door()),
    box([-1.6, 0.18, -1.8], [0.6, 0.36, 0.45], 0.5),
    box([-1.55, 0.5, -1.82], [0.5, 0.28, 0.4], 0.46),
  ],
});

/** Brandt's post. The heater is on for the next shift, which hangs up its coat. */
const station06 = (v: Variant): Scene => ({
  ...base,
  eye: [-2.05, 2.35, 1.9],
  target: [0.4, 0.6, -0.9],
  power: 6,
  shapes: [
    ...place(-0.35, -1.78, 0, desk()),
    ...place(-0.3, -1.2, 0, chair()),
    ...on(-0.75, -1.85, 0, radio()),
    ...place(1.0, -1.95, 0, [
      box([0, 0.32, 0], [0.8, 0.56, 0.18], 0.4),
      ...[0.18, 0.32, 0.46].map((y) => box([0, y, 0.1], [0.66, 0.035, 0.02], 0.5, 6)),
    ]),
    cylinder([2.0, 0.9, -0.9], 0.025, 1.8, 0.3),
    cylinder([2.0, 0.02, -0.9], 0.2, 0.04, 0.2),
    ...pick(v, [], [box([1.98, 1.28, -0.78], [0.2, 0.95, 0.36], 0.16)], [box([1.98, 1.28, -0.78], [0.2, 0.95, 0.36], 0.16), ...on(-0.05, -1.6, 0, cup())]),
    ...place(2.0, 0.4, -90, cabinet()),
  ],
});

/** Feed 07: a dark room that could be anywhere. The site writes on the monitor. */
const station07 = (): Scene => ({
  ...base,
  eye: [0, 1.5, 0.15],
  target: [0, 1.0, -1.5],
  power: 2,
  shapes: [
    ...place(0, -1.5, 0, desk(1.7)),
    ...on(0, -1.62, 0, [
      cylinder([0, 0.01, 0], 0.14, 0.02, 0.1),
      box([0, 0.1, 0], [0.05, 0.16, 0.04], 0.1),
      box([0, 0.38, 0], [0.82, 0.5, 0.04], 0.08),
      box([0, 0.38, 0.022], [0.78, 0.46, 0.004], 0.1, 0.012),
    ]),
    ...on(0.05, -1.34, 0, [box([0, 0.012, 0], [0.44, 0.024, 0.15], 0.25)]),
    ...on(0.55, -1.4, 0, cup()),
    ...place(0.62, -0.85, -38, chair()),
    ...place(-1.7, -2.17, 0, door()),
  ],
});

export const scenes: Record<string, Scene> = Object.fromEntries([
  ...[station01, station02, station03, station04, station05, station06].flatMap((station, index) =>
    ([0, 1, 2] as const).map((variant) => [`0${index + 1}-${variant}`, station(variant)]),
  ),
  ["07", station07()],
]);
