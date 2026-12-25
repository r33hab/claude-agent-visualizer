import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const ink = "#242336",
  steel = "#516079",
  cream = "#fff2db",
  wood = "#d68b52",
  gold = "#ffba42";
export const accents = [
  "#794fca",
  "#2285bf",
  "#db5437",
  "#29806b",
  "#db8128",
  "#c94378",
  "#387075",
  "#5564cd",
];
const skins = [
  "#edab77",
  "#a65b3d",
  "#ffc598",
  "#d78754",
  "#ffce9a",
  "#884531",
  "#eda678",
  "#ba6745",
];
const hair = [
  "#302038",
  "#281b24",
  "#923817",
  "#241c2b",
  "#e59942",
  "#301c24",
  "#472418",
  "#242238",
];
const signs = [-1, 1];
const shapes = {
  box: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 2, 0.15),
  ball: new T.SphereGeometry(0.5, 20, 14),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 24),
  ring: new T.TorusGeometry(0.44, 0.06, 8, 36),
};
// Bake each rigid part into a vertex-coloured mesh, so small details share a draw call.
class Model {
  parts: T.BufferGeometry[] = [];
  add(
    kind: keyof typeof shapes,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const shape = shapes[kind];
    const g = shape.index ? shape.toNonIndexed() : shape.clone();
    g.scale(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    const colors = new Float32Array(g.attributes.position.count * 3);
    const color = new T.Color(c);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    this.parts.push(g);
  }
  box = this.add.bind(this, "box");
  soft = this.add.bind(this, "round");
  ball = this.add.bind(this, "ball");
  tube = this.add.bind(this, "tube");
  ring = this.add.bind(this, "ring");
  finish() {
    return mergeGeometries(this.parts);
  }
  rod(c: string, a: number[], b: number[], r: number) {
    const v = new T.Vector3(...a),
      u = new T.Vector3(...b),
      m = v.clone().lerp(u, 0.5);
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      u.clone().sub(v).normalize(),
    );
    this.tube(c, 0, 0, 0, r, v.distanceTo(u), r);
    this.parts.at(-1)!.applyQuaternion(q).translate(m.x, m.y, m.z);
  }
  plant(x: number, y: number, z: number, s: number) {
    this.tube(cream, x, y + 0.23 * s, z, 0.57 * s, 0.46 * s, 0.57 * s);
    this.tube("#593834", x, y + 0.47 * s, z, 0.51 * s, 0.03 * s, 0.51 * s);
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4,
        l = s * (0.6 + j * 0.06);
      this.ball(
        ["#27614b", "#51984a", "#739e40"][j % 3],
        x + Math.sin(a) * 0.24 * s,
        y + 0.5 * s + l * 0.32,
        z + Math.cos(a) * 0.24 * s,
        0.21 * s,
        l,
        0.095 * s,
        0.95 - j * 0.065,
        a,
      );
    }
  }
}
export function head(i: number) {
  const m = new Model(),
    skin = skins[i],
    h = hair[i],
    a = accents[i];
  m.ball(skin, 0, 0, 0, 1.11, 1.14, 1.08);
  m.ball(skin, 0, -0.17, 0.1, 0.97, 0.77, 0.88);
  m.ball(skin, 0, -0.12, 0.53, 0.13, 0.105, 0.11);
  m.ball(h, 0, 0.16, -0.117, 1.22, 1.17, 1.11);
  m.ball(h, 0, 0.36, 0.02, 1.24, 0.8, 1.08);
  for (const s of signs) {
    m.ball(skin, s * 0.525, -0.086, 0, 0.21, 0.31, 0.18);
    m.ball("#d47a60", s * 0.557, -0.08, 0.046, 0.113, 0.165, 0.1);
    m.ball("#dd826b", s * 0.305, -0.17, 0.438, 0.17, 0.071, 0.043, 0, s * 0.56);
    m.ball(ink, s * 0.207, -0.047, 0.51, 0.095, 0.15, 0.056, 0, s * 0.4);
    m.ball(cream, s * 0.205, -0.017, 0.535, 0.027, 0.03, 0.022);
    m.ball(
      h,
      s * 0.212,
      0.097,
      0.495,
      0.19,
      0.046,
      0.05,
      0,
      s * 0.45,
      s * 0.09,
    );
    m.ball(h, s * 0.485, 0.19, 0.165, 0.18, 0.54, 0.32, 0.34);
    if ([0, 2, 5, 7].includes(i)) {
      m.ring(
        i === 2 ? gold : ink,
        s * 0.219,
        -0.03,
        0.558,
        0.394,
        0.362,
        0.43,
        0,
        s * 0.23,
      );
      m.rod(ink, [s * 0.397, 0, 0.51], [s * 0.56, 0.023, 0], 0.035);
      m.box(ink, 0, -0.01, 0.59, 0.12, 0.03, 0.035);
    }
    if ([1, 3, 4, 6].includes(i)) {
      m.ball(ink, s * 0.595, 0.003, -0.01, 0.25, 0.54, 0.48);
      m.tube(a, s * 0.706, 0.01, -0.01, 0.416, 0.14, 0.416, 0, 0, Math.PI / 2);
      m.tube(
        cream,
        s * 0.78,
        0.01,
        -0.01,
        0.255,
        0.02,
        0.255,
        0,
        0,
        Math.PI / 2,
      );
      m.tube(ink, s * 0.795, 0.01, -0.01, 0.18, 0.02, 0.18, 0, 0, Math.PI / 2);
    }
  }
  for (let j = -4; j <= 4; j++)
    m.ball(
      h,
      j * 0.116,
      0.34 + 0.04 * Math.sin(j + i),
      0.423 - j * j * 0.011,
      0.26,
      0.38 + 0.13 * Math.cos(j * 1.5 + i),
      0.275,
      -0.34,
      0,
      0.55,
    );
  if ([1, 3, 4, 6].includes(i)) {
    for (let j = 0; j < 16; j++) {
      const band = (k: number) => [
        0.659 * Math.cos((k * Math.PI) / 16),
        0.803 * Math.sin((k * Math.PI) / 16),
        -0.02,
      ];
      m.rod(ink, band(j), band(j + 1), 0.09);
    }
  }
  if (i === 0 || i === 5) {
    m.ball(h, 0, 0.58, -0.45, 0.69, 0.67, 0.63);
    m.tube(a, 0, 0.59, -0.28, 0.55, 0.1, 0.53);
  }
  if (i === 2 || i === 4) m.ball(h, 0, -0.16, -0.397, 1.19, 1.34, 0.7);
  if (i === 1 || i === 5)
    for (let j = 0; j < 28; j++)
      m.ball(
        h,
        0.51 * Math.sin(j * 2.4),
        0.41 + 0.18 * Math.cos(j),
        0.48 * Math.cos(j * 2.4),
        0.36,
        0.41,
        0.39,
      );
  if (i === 7) {
    m.ball(a, 0, 0.497, 0, 1.39, 0.78, 1.31);
    m.tube(a, 0, 0.345, 0, 1.38, 0.202, 1.31);
    m.ball(gold, 0, 0.9, 0, 0.31, 0.31, 0.31);
  }
  for (const s of signs)
    m.rod("#873f43", [0, -0.272, 0.512], [s * 0.092, -0.245, 0.498], 0.021);
  return m.finish();
}
export function hand(i: number, s: number) {
  const m = new Model();
  m.rod(accents[i], [s * 0.453, 1.43, -0.35], [s * 0.295, 1.41, 0.138], 0.231);
  m.rod(cream, [s * 0.305, 1.41, 0.1], [s * 0.28, 1.41, 0.19], 0.204);
  m.ball(skins[i], s * 0.26, 1.399, 0.248, 0.24, 0.158, 0.27);
  for (let j = 0; j < 4; j++)
    m.ball(
      skins[i],
      s * (0.168 + j * 0.055),
      1.368,
      0.365,
      0.063,
      0.077,
      0.17 - j * 0.01,
      0.26,
    );
  m.ball(skins[i], s * 0.147, 1.365, 0.25, 0.095, 0.09, 0.16);
  return m.finish();
}
export function station(i: number, role: string) {
  const m = new Model(),
    a = accents[i];
  // Castors, lift, upholstered shell and stitched lumbar pad
  for (let k = 0; k < 5; k++) {
    const x = 0.57 * Math.sin(k * 1.257),
      z = -0.62 + 0.57 * Math.cos(k * 1.257);
    m.rod(steel, [0, 0.27, -0.62], [x, 0.16, z], 0.083);
    m.ball(ink, x, 0.112, z, 0.196, 0.18, 0.149);
  }
  m.tube(steel, 0, 0.47, -0.62, 0.162, 0.55, 0.162);
  m.soft(ink, 0, 0.76, -0.62, 1.09, 0.217, 1.02);
  m.soft(steel, 0, 1.335, -1.102, 1.062, 1.31, 0.195, -0.12);
  m.soft(ink, 0, 1.379, -1.15, 0.92, 1.139, 0.18, -0.12);
  for (let j = 0; j < 7; j++)
    m.box(steel, 0, 1.13 + j * 0.087, -1.21 - j * 0.011, 0.72, 0.02, 0.021);
  m.soft(a, 0, 1.39, -0.603, 0.815, 0.98, 0.638, 0.098);
  m.tube(cream, 0, 1.85, -0.535, 0.505, 0.134, 0.48);
  m.tube(skins[i], 0, 1.945, -0.521, 0.334, 0.225, 0.334);
  m.ball(a, 0, 1.756, -0.798, 0.9, 0.455, 0.54);
  for (const s of signs) {
    m.rod(cream, [s * 0.105, 1.816, -0.207], [s * 0.133, 1.57, -0.183], 0.024);
    m.ball(gold, s * 0.133, 1.57, -0.183, 0.044, 0.078, 0.04);
    m.rod(a, [s * 0.317, 1.716, -0.541], [s * 0.457, 1.426, -0.343], 0.289);
    m.ball(a, s * 0.452, 1.432, -0.344, 0.29, 0.288, 0.29);
    m.soft("#323955", s * 0.213, 0.985, -0.131, 0.369, 0.31, 0.99);
    m.rod(
      "#31364e",
      [s * 0.213, 0.975, 0.302],
      [s * 0.249, 0.282, 0.46],
      0.306,
    );
    m.soft(cream, s * 0.246, 0.201, 0.569, 0.35, 0.283, 0.599);
    m.soft(a, s * 0.246, 0.109, 0.565, 0.373, 0.08, 0.622);
    for (let j = 0; j < 3; j++)
      m.box(steel, s * 0.246, 0.339, 0.51 + j * 0.061, 0.231, 0.02, 0.027);
  }
  // Oak desk, felt mat, keycaps and cable management
  m.soft(wood, 0, 1.185, 0.807, 3.24, 0.154, 1.465);
  m.box("#915137", 0, 1.113, 0.807, 3.16, 0.063, 1.419);
  m.soft("#314357", 0, 1.275, 0.687, 1.97, 0.023, 1.107);
  for (const s of signs) {
    m.box(ink, s * 1.387, 0.584, 0.815, 0.119, 1.112, 1.167);
    m.box(steel, s * 1.387, 0.617, 0.814, 0.125, 0.867, 0.996);
  }
  m.soft(ink, 0, 1.303, 0.374, 1.069, 0.057, 0.391);
  for (let r = 0; r < 5; r++)
    for (let k = 0; k < 15; k++)
      m.box(
        k === 0 ? a : r === 0 ? steel : cream,
        (k - 7) * 0.067,
        1.344,
        0.24 + r * 0.065,
        0.058,
        0.03,
        0.052,
      );
  m.ball(cream, 0.717, 1.311, 0.368, 0.186, 0.117, 0.297);
  m.box(ink, 0.717, 1.37, 0.409, 0.023, 0.014, 0.055);
  m.soft(ink, 0, 1.309, 1.18, 0.79, 0.071, 0.45);
  m.box(steel, 0, 1.632, 1.217, 0.136, 0.695, 0.123);
  m.soft(ink, 0, 2.037, 1.114, 1.771, 1.034, 0.128);
  m.box(steel, 0, 2.036, 1.19, 0.851, 0.43, 0.059);
  for (let k = 0; k < 13; k++)
    m.box(ink, (k - 6) * 0.055, 2.159, 1.223, 0.022, 0.118, 0.017);
  m.soft(ink, 0, 2.578, 1.089, 0.255, 0.114, 0.114);
  m.ball("#4fcdec", 0, 2.58, 1.03, 0.046, 0.046, 0.02);
  m.plant(-1.258, 1.27, 1.218, 0.64);
  m.tube(a, -1.224, 1.439, 0.419, 0.29, 0.353, 0.29);
  m.tube("#552924", -1.224, 1.619, 0.419, 0.253, 0.008, 0.253);
  m.ring(a, -1.386, 1.464, 0.419, 0.177, 0.208, 0.345);
  if (["security", "devops", "debugger"].includes(role)) {
    m.soft(ink, 1.268, 1.744, 0.986, 0.503, 0.954, 0.846);
    for (let k = 0; k < 6; k++) {
      m.box(steel, 1.27, 1.467 + 0.117 * k, 0.557, 0.38, 0.074, 0.02);
      m.box(
        k === 1 ? gold : "#56f1b5",
        1.391,
        1.47 + 0.117 * k,
        0.535,
        0.054,
        0.033,
        0.025,
      );
    }
  } else if (["researcher", "reviewer", "planner"].includes(role)) {
    for (let j = 0; j < 5; j++) {
      m.soft(
        [a, cream, gold][j % 3],
        1.249,
        1.329 + j * 0.122,
        1.063,
        0.611,
        0.115,
        0.78,
        0,
        0.07 * j,
      );
      m.box(
        cream,
        1.254,
        1.336 + j * 0.122,
        1.047,
        0.566,
        0.074,
        0.772,
        0,
        0.07 * j,
      );
    }
  } else {
    m.tube(ink, 1.255, 1.312, 1.127, 0.432, 0.073, 0.432);
    m.rod(a, [1.255, 1.332, 1.127], [1.402, 2.151, 1.317], 0.065);
    m.rod(a, [1.402, 2.151, 1.317], [1.193, 2.524, 0.783], 0.065);
    m.ball(a, 1.193, 2.446, 0.783, 0.504, 0.394, 0.504);
    m.tube("#fff29c", 1.193, 2.364, 0.783, 0.477, 0.045, 0.477);
  }
  m.box(cream, 1.253, 1.282, 0.377, 0.539, 0.029, 0.381, 0, 0.13);
  for (let j = 0; j < 4; j++)
    m.box(steel, 1.218, 1.3, 0.277 + 0.056 * j, 0.29, 0.006, 0.013);
  m.box(a, 1.467, 1.316, 0.362, 0.042, 0.042, 0.417, 0, 0.18);
  return m.finish();
}
export function room(rows: number, glass = false) {
  const m = new Model(),
    depth = rows * 4.8 + 2.55,
    back = -depth / 2;
  m.soft("#583933", 0, -0.34, 0, 17.88, 0.531, depth + 0.31);
  for (let j = 0; j < Math.ceil(depth / 0.397); j++) {
    for (let k = 0; k < 5; k++) {
      const x = -8.83 + k * 3.532;
      m.box(
        ["#ba7952", "#ca8860", "#cb9062", "#cf9368", "#c4865a"][
          (j * 3 + k * 7) % 5
        ],
        x + 1.766,
        -0.049,
        back + j * 0.397 + 0.195,
        3.519,
        0.098,
        0.389,
      );
    }
  }
  const height = glass ? 0.96 : 4.57;
  m.box("#344361", 0, height / 2, back, 17.8, height, 0.21);
  if (glass)
    for (const s of signs) m.box(ink, s * 8.63, 2.72, back, 0.52, 3.54, 0.21);
  m.box(wood, 0, 0.893, back + 0.225, 17.7, 0.154, 0.54);
  for (let j = -4; j <= 4; j++)
    m.box(ink, j * 2.089, 2.723, back + 0.188, 0.078, 3.5, 0.131);
  m.box(ink, 0, 3.654, back + 0.18, 16.8, 0.068, 0.154);
  m.box("#263043", 0, 4.565, back, 17.92, 0.17, 0.51);
  for (const s of signs) {
    m.box("#344361", s * 8.815, 1.655, back + 1.49, 0.161, 3.31, 3.13);
    m.box("#45526a", s * 8.815, 0.415, 0, 0.161, 0.83, depth);
    m.box(wood, s * 8.815, 0.844, 0, 0.217, 0.062, depth);
    m.plant(s * 8.014, 0, depth / 2 - 0.776, 1.32);
    m.plant(s * 5.11, 0, back + 0.85, 1.54);
    const x = s * 6.985;
    m.box("#643a2b", x, 1.68, back + 0.314, 2.84, 3.36, 0.368);
    for (const dir of signs)
      m.box(wood, x + dir * 1.437, 1.704, back + 0.61, 0.104, 3.408, 0.884);
    for (let j = 0; j < 5; j++) {
      m.box(wood, x, 0.117 + 0.796 * j, back + 0.637, 2.912, 0.109, 0.884);
      if (j === 4) {
        m.plant(x + 0.78, 3.37, back + 0.613, 0.749);
        continue;
      }
      for (let k = 0; k < 12; k++) {
        const h = 0.423 + 0.212 * Math.sin(j * 7 + k * 6.8);
        const bx = x - 1.253 + k * 0.222;
        m.box(
          [ink, cream, "#ac552c", gold, "#558980", "#b1534b"][
            (j * 3 + k * 7) % 6
          ],
          bx,
          0.18 + 0.796 * j + h / 2,
          back + 0.69,
          0.193,
          h,
          0.55,
        );
        m.box(cream, bx, 0.27 + 0.796 * j, back + 0.969, 0.144, 0.027, 0.01);
      }
    }
    for (let j = 0; j < rows; j++) {
      const z = back + 3.746 + j * 4.8;
      m.soft("#42465f", s * 4.18, 0.023, z, 7.502, 0.046, 4.071);
      for (const d of signs)
        m.box("#b07f63", s * 4.18, 0.05, z + d * 1.901, 7.296, 0.015, 0.02);
      if (j > 0) m.plant(s * 8.273, 0, z - 2.37, 1.02);
    }
  }
  // Shared credenza, speakers, coffee machine and stationery
  m.soft("#805139", 0, 0.57, back + 0.66, 8.65, 1.12, 0.921);
  for (let j = -4; j <= 4; j++) {
    m.box("#bc7444", j * 0.94, 0.588, back + 1.129, 0.917, 0.953, 0.037);
    m.box(ink, j * 0.94, 0.891, back + 1.16, 0.31, 0.045, 0.057);
  }
  m.box(cream, 0, 1.168, back + 0.683, 8.82, 0.096, 1.04);
  m.plant(-3.762, 1.216, back + 0.697, 0.92);
  m.plant(3.886, 1.216, back + 0.697, 0.778);
  m.soft(ink, 2.72, 1.751, back + 0.691, 1.117, 1.064, 0.746);
  m.soft(steel, 2.72, 1.994, back + 0.979, 1.152, 0.383, 0.384);
  for (const s of signs) {
    m.tube(cream, 2.72 + s * 0.211, 1.52, back + 1.031, 0.255, 0.294, 0.255);
    m.ball(gold, 2.72 + s * 0.211, 2.019, back + 1.176, 0.091, 0.091, 0.045);
  }
  m.soft(cream, -2.153, 1.575, back + 0.69, 1.591, 0.712, 0.7);
  m.box(ink, -2.153, 1.566, back + 1.032, 1.26, 0.235, 0.066);
  m.box(cream, -2.153, 1.476, back + 1.207, 0.854, 0.033, 0.39);
  return m.finish();
}

// Airframe for the public demo. The office sits on a ribbed deck with four ducted fans.
export function airframe() {
  const m = new Model();
  const red = "#ec5324",
    ivory = "#fff3cd",
    slate = "#26354d",
    metal = "#60748b";
  m.soft(slate, 0, -0.96, 0, 17.6, 1.34, 12.12);
  m.soft(metal, 0, -1.59, 0, 15.86, 0.47, 10.96);
  m.soft(slate, 0, -1.92, 0, 13.72, 0.46, 9.32);
  m.soft(ivory, 0, -0.454, 0, 18.12, 0.72, 12.78);
  m.soft(red, 0, -0.23, 0, 18.22, 0.24, 12.87);
  for (let k = -4; k <= 4; k++) {
    m.soft(metal, k * 1.87, -1.086, 6.01, 1.78, 0.66, 0.16);
    m.soft(slate, k * 1.87, -1.086, 6.11, 1.51, 0.46, 0.12);
    for (let j = -3; j < 4; j++)
      m.box(
        "#8ca3b8",
        k * 1.87 + j * 0.18,
        -1.086,
        6.2,
        0.065,
        0.33,
        0.04,
        0,
        0,
        -0.32,
      );
  }
  for (const s of signs) {
    for (let j = 0; j < 4; j++)
      m.box(
        slate,
        s * (6 + j * 0.51),
        -0.52,
        6.392,
        0.24,
        0.35,
        0.036,
        0,
        0,
        -0.54,
      );
    m.soft(red, 8.41 * s, -0.54, 6.161, 1.154, 0.91, 0.571);
    m.ball("#fff6ab", s * 8.41, -0.59, 6.42, 0.66, 0.263, 0.21);
    for (const d of signs) {
      const x = 11.28 * s,
        z = d * 4.6;
      m.soft(slate, 9.33 * s, -0.785, z, 3.4, 0.8, 1.85);
      for (const offset of signs)
        m.rod(ivory, [8.7 * s, -0.3, z + 0.79 * offset], [x, -0.24, z], 0.31);
      m.tube(slate, x, -0.89, z, 3.56, 1.12, 3.56);
      m.tube(ivory, x, -0.61, z, 3.8, 0.68, 3.8);
      m.tube(red, x, -0.42, z, 3.89, 0.58, 3.89);
      m.tube(slate, x, -0.106, z, 3.42, 0.07, 3.42);
      m.tube(metal, x, -0.062, z, 3.29, 0.03, 3.29);
      m.tube("#101d34", x, -0.036, z, 3.18, 0.04, 3.18);
      m.tube(slate, x, -1.54, z, 2.64, 0.36, 2.64);
      m.tube("#a2f2ff", x, -1.742, z, 2.26, 0.105, 2.26);
      m.ball(ivory, x, 0.195, z, 0.78, 0.51, 0.78);
      m.tube(red, x, 0.423, z, 0.324, 0.108, 0.324);
      for (let j = 0; j < 10; j++) {
        const a = (Math.PI * j) / 5;
        m.ball(
          ivory,
          x + Math.cos(a) * 1.822,
          -0.114,
          z + Math.sin(a) * 1.822,
          0.115,
          0.074,
          0.115,
        );
      }
    }
    m.rod(slate, [s * 8.7, 1, -5.83], [s * 8.7, 5.64, -5.83], 0.084);
    m.ball(red, s * 8.7, 5.71, -5.83, 0.24, 0.26, 0.24);
    for (let j = 0; j < 5; j++)
      m.tube(
        j % 2 ? ivory : red,
        s * 8.7,
        4.778 + j * 0.17,
        -5.83,
        0.104,
        0.17,
        0.104,
      );
    m.soft(red, s * 5.18, -1.742, 5.45, 0.89, 0.541, 0.585);
    m.rod(slate, [s * 5.18, -1.89, 5.46], [s * 5.18, -2.283, 5.46], 0.145);
    m.tube(
      slate,
      s * 5.18,
      -2.38,
      5.46,
      0.675,
      0.377,
      0.675,
      0,
      0,
      Math.PI / 2,
    );
    m.tube(metal, s * 5.18, -2.38, 5.46, 0.37, 0.402, 0.37, 0, 0, Math.PI / 2);
  }
  return m.finish();
}
export function rotor() {
  const m = new Model();
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    m.ball(
      "#a7b8ce",
      Math.sin(a) * 0.87,
      0.083,
      Math.cos(a) * 0.87,
      0.38,
      0.11,
      1.404,
      0,
      a,
      0.17,
    );
    m.ball(
      "#ffbb38",
      Math.sin(a) * 1.405,
      0.099,
      Math.cos(a) * 1.405,
      0.228,
      0.1,
      0.265,
      0,
      a,
    );
  }
  return m.finish();
}
