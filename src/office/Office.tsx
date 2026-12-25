import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Line } from "@react-three/drei";
import * as T from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import type { AgentState, InteractionEvent } from "../types/agent";
import { head, station, hand, room, accents, airframe, rotor } from "./models";

function paint(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function windowView() {
  return paint(2048, 430, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, "#7489d1");
    sky.addColorStop(0.5, "#ffac96");
    sky.addColorStop(1, "#ffdc96");
    c.fillStyle = sky;
    c.fillRect(0, 0, 2048, 430);
    c.fillStyle = "#fff4bf";
    c.beginPath();
    c.arc(1370, 143, 87, 0, 7);
    c.fill();
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 36; k++) {
        const x = k * 67 - j * 32,
          y = 155 + 84 * j + Math.sin(k * 45 + j * 8) * 79;
        c.fillStyle = ["#b8879a", "#776d95", "#414971"][j];
        c.fillRect(x, y, 63, 430);
        c.fillRect(x + 9, y - 11, 19, 14);
        for (let r = 0; r < 18; r++)
          for (let l = 0; l < 4; l++) {
            c.fillStyle =
              (l * r + k * 3 + r) % 7 < 2 ? "#ffe19999" : "#ffffff15";
            c.fillRect(x + 6 + l * 14, y + 10 + r * 18, 8, 9);
          }
      }
  });
}
function Screen({ a }: { a: AgentState }) {
  const pct = Math.round(a.progress);
  const log = a.logs.slice(-5).join("\n");
  const texture = useMemo(
    () =>
      paint(640, 356, (c) => {
        c.fillStyle = "#101d37";
        c.fillRect(0, 0, 640, 356);
        c.fillStyle = "#283954";
        c.fillRect(0, 0, 640, 46);
        c.font = "bold 24px monospace";
        c.fillStyle = "#8bcbff";
        c.fillText(a.name + " / " + a.category, 18, 32, 594);
        c.fillStyle = "#fff";
        c.fillText(a.taskDescription || a.status, 18, 85, 598);
        c.fillStyle = "#243657";
        c.fillRect(16, 104, 608, 154);
        c.font = "19px monospace";
        c.fillStyle = "#90d7ff";
        (log || "Waiting for logs…")
          .split("\n")
          .slice(-5)
          .forEach((line, j) =>
            c.fillText(line.slice(0, 51), 28, 130 + j * 27),
          );
        c.fillStyle = a.status === "error" ? "#ff7069" : "#72ffbf";
        c.font = "bold 27px monospace";
        c.fillText(a.status.toUpperCase(), 17, 295);
        c.fillText(pct + "%", 554, 295);
        c.fillRect(17, 316, 6 * pct, 15);
      }),
    [pct, log, a.name, a.taskDescription, a.status, a.category],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 2.037, 1.046]} rotation-y={Math.PI}>
      <planeGeometry args={[1.669, 0.927]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
function Solid({ g }: { g: T.BufferGeometry }) {
  useEffect(() => () => g.dispose(), [g]);
  return (
    <mesh geometry={g} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.72} />
    </mesh>
  );
}
function Worker({
  a,
  index,
  paused,
}: {
  a: AgentState;
  index: number;
  paused: boolean;
}) {
  const i = index % 8;
  const desk = useMemo(() => station(i, a.category), [i, a.category]);
  const face = useMemo(() => head(i), [i]);
  const arms = useMemo(() => [hand(i, -1), hand(i, 1)], [i]);
  const skull = useRef<T.Group>(null!),
    hands = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.elapsedTime + i * 27;
    const active = a.status === "active";
    skull.current.rotation.set(
      (active ? 0.19 : 0.03) + 0.045 * Math.sin(t * 2.3),
      Math.sin(t * 0.97) * 0.22,
      a.status === "error" ? 0.24 : Math.sin(t) * 0.043,
    );
    skull.current.position.y = 2.406 + 0.015 * Math.sin(t * 2);
    hands.current.children.forEach((obj, j) => {
      obj.position.y = active ? 0.029 + 0.029 * Math.sin(t * 16 + j * 3.1) : 0;
      obj.position.x = active ? 0.051 * Math.sin(t * 3.2 + j) : 0;
    });
  });
  return (
    <group rotation-y={index % 2 === 0 ? 1.28 : -1.28}>
      <Solid g={desk} />
      <Screen a={a} />
      <group ref={skull} position={[0, 2.41, -0.443]}>
        <Solid g={face} />
      </group>
      <group ref={hands}>
        {arms.map((g, j) => (
          <Solid key={j} g={g} />
        ))}
      </group>
    </group>
  );
}
function layout(i: number, rows: number) {
  return new T.Vector3(
    [-6, -2.38, 2.38, 6][i % 4],
    0.05,
    -rows * 2.4 + 2.48 + Math.floor(i / 4) * 4.8,
  );
}
function Aircraft({ paused }: { paused: boolean }) {
  const hull = useMemo(airframe, []);
  const blades = useMemo(rotor, []);
  const fans = useRef<T.Group>(null!);
  useFrame((_, dt) => {
    if (paused) return;
    fans.current.children.forEach(
      (obj, i) =>
        (obj.rotation.y += (i % 2 ? 1 : -1) * Math.min(0.05, dt) * 3.4),
    );
  });
  return (
    <>
      <Solid g={hull} />
      <group ref={fans}>
        {[-1, 1].flatMap((s) =>
          [-1, 1].map((d) => (
            <group key={s + "," + d} position={[11.28 * s, 0, d * 4.6]}>
              <Solid g={blades} />
            </group>
          )),
        )}
      </group>
    </>
  );
}
function Camera({
  flying,
  paused,
  showcase,
  rows,
  focus,
  zoom,
  reset,
  screen,
}: {
  flying: boolean;
  paused: boolean;
  showcase: boolean;
  rows: number;
  focus: number;
  zoom: number;
  reset: number;
  screen: boolean;
}) {
  const controls = useRef<Controls>(null!);
  const { size, camera } = useThree();
  const moving = useRef(true);
  const initial = useRef(true);
  const target = useMemo(
    () =>
      focus < 0
        ? new T.Vector3(0, flying ? 0.92 : showcase ? 1.56 : 1.19, -0.58)
        : layout(focus, rows).add(new T.Vector3(0, 1.56, 0)),
    [focus, rows, showcase, flying],
  );
  const dest = useMemo(
    () =>
      target
        .clone()
        .add(
          focus < 0
            ? showcase
              ? flying
                ? new T.Vector3(7, 15.8, 31)
                : new T.Vector3(6.6, 20, 27)
              : new T.Vector3(1.6, 22, 26)
            : new T.Vector3(
                (focus % 2 === 0 ? 1 : -1) * (screen ? -23 : 4),
                17,
                screen ? 14 : 23,
              ),
        ),
    [focus, target, screen, showcase, flying],
  );
  const fit =
    zoom *
    Math.min(
      size.width /
        (focus < 0 ? (flying ? 29.8 : showcase ? 21.75 : 18.9) : 5.7),
      size.height /
        (focus < 0
          ? flying
            ? 16.35
            : showcase
              ? 14.2
              : rows * 3.12 + 5.42
          : 4.42),
    );
  useEffect(() => {
    moving.current = true;
  }, [fit, dest, reset]);
  const aim = useMemo(() => new T.Vector3(), []);
  const elapsed = useRef(0);
  useFrame(({ pointer }, dt) => {
    if ((!moving.current && (!flying || paused)) || !controls.current) return;
    aim.copy(dest);
    if (flying && !paused) {
      elapsed.current += dt;
      aim.x += Math.sin(elapsed.current * 0.35) * 0.64 + pointer.x * 2.2;
      aim.y += pointer.y * 1.65;
    }
    const k =
      initial.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : 1 - Math.exp(-dt * 7);
    initial.current = false;
    camera.position.lerp(aim, k);
    controls.current.target.lerp(target, k);
    camera.zoom = T.MathUtils.lerp(camera.zoom, fit, k);
    camera.updateProjectionMatrix();
    controls.current.update();
    if (
      camera.position.distanceTo(aim) < 0.008 &&
      Math.abs(camera.zoom - fit) < 0.05
    )
      moving.current = false;
  });
  return (
    <OrbitControls
      ref={controls}
      enabled={!showcase}
      onStart={() => (moving.current = false)}
      maxPolarAngle={1.47}
      minZoom={fit * 0.37}
      maxZoom={fit * 6}
      makeDefault
    />
  );
}
function Link({
  start,
  end,
  paused,
}: {
  start: T.Vector3;
  end: T.Vector3;
  paused: boolean;
}) {
  const dot = useRef<T.Mesh>(null!);
  const path = new T.QuadraticBezierCurve3(
    start.clone().setY(2.6),
    start.clone().lerp(end, 0.5).setY(5.2),
    end.clone().setY(2.6),
  );
  const phase = useRef(0);
  useFrame((_, dt) => {
    if (paused) return;
    phase.current = (phase.current + dt * 0.44) % 1;
    path.getPoint(phase.current, dot.current.position);
  });
  return (
    <>
      <Line
        points={path.getPoints(42)}
        color="#ffda8f"
        lineWidth={2}
        transparent
        opacity={0.8}
      />
      <mesh ref={dot} position={path.getPoint(0.5)}>
        <sphereGeometry args={[0.118]} />
        <meshBasicMaterial color="#ffffee" toneMapped={false} />
      </mesh>
    </>
  );
}
type Props = {
  flying?: boolean;
  showcase?: boolean;
  highlighted?: string;
  list: AgentState[];
  selected: string;
  select: (id: string) => void;
  paused: boolean;
  events: InteractionEvent[];
  matches: (a: AgentState) => boolean;
};
export default function Office({
  flying = false,
  showcase = false,
  highlighted,
  list,
  selected,
  select,
  paused,
  events,
  matches,
}: Props) {
  const [over, setOver] = useState("");
  const rows = Math.max(2, Math.ceil(list.length / 4));
  const shell = useMemo(() => room(rows, showcase), [rows, showcase]);
  const view = useMemo(() => (showcase ? null : windowView()), [showcase]);
  useEffect(() => () => view?.dispose(), [view]);
  const [zoom, setZoom] = useState(1);
  const [reset, refit] = useState(0);
  const [screen, showScreen] = useState(false);
  useEffect(() => {
    showScreen(false);
    setZoom(1);
  }, [selected]);
  const [tags, toggle] = useState(true);
  const [links, connect] = useState(true);
  const focus = list.findIndex((a) => a.id === selected);
  const index = (id: string) => list.findIndex((a) => a.id === id);
  const time = useRef(Date.now());
  if (!paused) time.current = Date.now();
  const recent = events.filter(
    (e) =>
      (showcase || time.current - e.timestamp < 8500) &&
      index(e.sourceAgentId) >= 0 &&
      index(e.targetAgentId) >= 0,
  );
  const labelFor = highlighted || over;
  const showName = (id: string) =>
    showcase &&
    !flying &&
    focus < 0 &&
    (labelFor
      ? labelFor === id
      : recent.some((e) => e.sourceAgentId === id || e.targetAgentId === id));
  return (
    <div className="office" style={{ cursor: over ? "pointer" : undefined }}>
      <Canvas
        orthographic
        shadows="percentage"
        dpr={[1, 1.6]}
        camera={{ position: [1.6, 23, 26], zoom: 48, near: 0.1, far: 180 }}
        gl={{ antialias: true, toneMapping: T.NoToneMapping }}
      >
        <Camera
          flying={flying}
          paused={paused}
          showcase={showcase}
          rows={rows}
          focus={focus}
          zoom={zoom}
          reset={reset}
          screen={screen}
        />
        <hemisphereLight
          intensity={flying ? 2.06 : 1.87}
          color="#fff7ef"
          groundColor="#d2b0bd"
        />
        <directionalLight
          castShadow
          position={[-7, 12, -6]}
          color="#ffd39c"
          intensity={flying ? 2.54 : 2.18}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-bottom={-14}
          shadow-camera-top={14}
          shadow-normalBias={0.018}
          shadow-bias={-0.00016}
        />
        <directionalLight
          position={[4, 6, 7]}
          color="#c5ddff"
          intensity={flying ? 1.64 : 1.24}
        />
        {flying && <Aircraft paused={paused} />}
        <Solid g={shell} />
        <mesh position={[0, 2.723, -rows * 2.4 - 1.122]}>
          <planeGeometry args={[16.78, 3.535]} />
          {showcase ? (
            <meshBasicMaterial
              transparent
              opacity={0.32}
              color="#dff5ff"
              depthWrite={false}
            />
          ) : (
            <meshBasicMaterial map={view} toneMapped={false} />
          )}
        </mesh>
        {list.map((a, i) => (
          <group
            key={a.id}
            onPointerOver={
              showcase
                ? (e) => {
                    e.stopPropagation();
                    setOver(a.id);
                  }
                : undefined
            }
            onPointerOut={showcase ? () => setOver("") : undefined}
            position={layout(i, rows)}
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta < 5) {
                setOver("");
                select(a.id);
              }
            }}
          >
            {showName(a.id) && (
              <Html
                center
                position={[i % 2 === 0 ? -0.45 : 0.45, 3.85, -0.2]}
                zIndexRange={[3, 1]}
                style={{ pointerEvents: "none" }}
              >
                <span className="flag">{a.name}</span>
              </Html>
            )}
            <Worker a={a} index={i} paused={paused} />
            {!showcase && tags && matches(a) && focus < 0 && (
              <Html center position={[0, 0.8, 1.26]} zIndexRange={[8, 1]}>
                <button
                  className="deskTag"
                  onClick={() => select(a.id)}
                  style={{ borderBottomColor: accents[i % 8] }}
                >
                  <b>
                    <i className={a.status} />
                    {a.name}
                  </b>{" "}
                  {Math.round(a.progress)}%
                  <small>{a.taskDescription || a.category}</small>
                </button>
              </Html>
            )}
          </group>
        ))}
        {!flying &&
          links &&
          focus < 0 &&
          recent
            .slice(0, 2)
            .map((e) => (
              <Link
                key={e.id}
                start={layout(index(e.sourceAgentId), rows)}
                end={layout(index(e.targetAgentId), rows)}
                paused={paused}
              />
            ))}
      </Canvas>
      {!list.length && <span className="waiting">Waiting for agents</span>}
      {!showcase && (
        <nav>
          {focus >= 0 && <button onClick={() => select("")}>← Office</button>}
          {focus >= 0 ? (
            <button onClick={() => showScreen(!screen)}>
              {screen ? "Desk view" : "Screen view"}
            </button>
          ) : (
            <>
              <button onClick={() => toggle(!tags)} aria-pressed={tags}>
                Tasks
              </button>
              <button onClick={() => connect(!links)} aria-pressed={links}>
                Handoffs
              </button>
            </>
          )}
          <button onClick={() => setZoom(Math.max(0.6, zoom - 0.2))}>−</button>
          <button
            onClick={() => {
              select("");
              setZoom(1);
              refit((n) => n + 1);
            }}
          >
            Fit
          </button>
          <button onClick={() => setZoom(Math.min(3, zoom + 0.2))}>+</button>
        </nav>
      )}
    </div>
  );
}
