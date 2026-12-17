import { portrait } from "./Portrait";
import { frame, compose, smooth } from "./journey";
import { Canvas, useLoader, useThree, useFrame } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as T from "three";
import { useEffect, useMemo, useRef } from "react";

function texture(kind: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 768;
  const d = c.getContext("2d")!;
  d.scale(3, 3);
  d.translate(128, 128);
  const navy = "#081b36",
    cobalt = "#124ae2",
    ice = "#91ddff",
    silver = "#edf6ff";
  const line = (
    x: number,
    y: number,
    a: number,
    b: number,
    w: number,
    col: string,
  ) => {
    d.beginPath();
    d.moveTo(x, y);
    d.lineTo(a, b);
    d.strokeStyle = col;
    d.lineWidth = w;
    d.stroke();
  };
  const text = (s: string, y: number, font: string, color = navy) => {
    d.textAlign = "center";
    d.fillStyle = color;
    d.font = font;
    d.fillText(s, 0, y);
  };
  if (kind === "screen") {
    d.fillStyle = navy;
    d.fillRect(-128, -128, 256, 256);
    d.scale(1, 0.48);
    text("AR NAVIGATOR", -219, "bold 19px Arial", ice);
    text("Your walk", -167, "bold 34px Arial", silver);
    text("Art + cafés", -134, "21px Arial", silver);
    d.fillStyle = "#f4f9ff";
    d.fillRect(-128, -108, 256, 256);
    d.save();
    d.beginPath();
    d.rect(-128, -108, 256, 256);
    d.clip();
    d.fillStyle = "#c0d5ec";
    for (let x = -143; x < 125; x += 54)
      for (let y = -121; y < 175; y += 58) d.fillRect(x, y, 43, 47);
    line(-41, 151, -41, 0, 10, cobalt);
    line(-46, 0, 72, 0, 10, cobalt);
    line(67, 0, 67, -67, 10, cobalt);
    d.beginPath();
    d.arc(67, -67, 15, 0, Math.PI * 2);
    d.fillStyle = navy;
    d.fill();
    d.beginPath();
    d.moveTo(-42, 40);
    d.lineTo(-67, 97);
    d.lineTo(-42, 86);
    d.lineTo(-17, 97);
    d.fill();
    d.restore();
    text("Next stop", 184, "18px Arial", silver);
    text("Gallery   ↗", 222, "bold 28px Arial", silver);
  } else if (kind === "chip") {
    d.fillStyle = navy;
    d.fillRect(-128, -128, 256, 256);
    for (let i = 0; i < 4; i++) {
      for (let j = -116; j < 120; j += 7) {
        line(j, 102, j, 120, 3, silver);
        line(j, 40, j, 98, 0.8, "#6391b4");
      }
      d.rotate(Math.PI / 2);
    }
    const grad = d.createLinearGradient(-90, -90, 90, 90);
    ["#5a7292", "#f6faff", "#859eba", "#dfedfa", "#74869d"].forEach((v, i) =>
      grad.addColorStop(i / 4, v),
    );
    d.fillStyle = grad;
    d.fillRect(-97, -97, 194, 194);
    text("AS", 10, "bold 59px Arial");
    text("S I L I C O N", 36, "bold 11px Arial");
  } else {
    const compass = kind === "compass";
    // Bake the sunray finish directly into the dial once, in local coordinates.
    const finish = d.createConicGradient(-Math.PI * 0.65, 0, 0);
    const shades = compass
      ? ["#051329", "#1c447c", navy, "#25528f", "#051329"]
      : ["#052074", "#1666ea", "#031c6a", "#1c62d6", "#052074"];
    shades.forEach((shade, i) => finish.addColorStop(i / 4, shade));
    d.fillStyle = finish;
    d.fillRect(-128, -128, 256, 256);
    const edge = d.createRadialGradient(0, 0, 52, 0, 0, 129);
    edge.addColorStop(0, "rgba(2, 15, 59, 0.07)");
    edge.addColorStop(1, "rgba(1, 15, 47, 0.54)");
    d.fillStyle = edge;
    d.fillRect(-128, -128, 256, 256);
    const col = "#f6fbff";
    for (let i = 0; i < 60; i++) {
      line(0, -121, 0, i % 5 ? -114 : -105, i % 5 ? 1 : 3, col);
      d.rotate(Math.PI / 30);
    }
    if (!compass) {
      for (let i = 1; i < 13; i++) {
        const a = (i * Math.PI) / 6;
        d.save();
        d.translate(89 * Math.sin(a), -89 * Math.cos(a));
        text(String(i), 7, "bold 17px Arial", col);
        d.restore();
      }
      d.strokeStyle = "#8cbeef";
      d.lineWidth = 0.48;
      for (const r of [77, 103, 115]) {
        d.beginPath();
        d.arc(0, 0, r, 0, Math.PI * 2);
        d.stroke();
      }
      text("AS", -40, "bold italic 21px Arial", col);
      text("AUTOMATIC", 49, "9px Arial", col);
      text("Nº 03", 61, "bold 7px Arial", ice);
    } else {
      for (let i = 0; i < 8; i++) {
        d.beginPath();
        d.moveTo(-12, 0);
        d.lineTo(0, i % 2 ? -54 : -84);
        d.lineTo(12, 0);
        d.fillStyle = i === 0 ? ice : silver;
        d.fill();
        if (!(i % 2)) text("NESW"[i / 2], -90, "bold 17px Georgia", col);
        d.rotate(Math.PI / 4);
      }
    }
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function assembly(w: T.Group, o: T.Group) {
  const city = new T.Group();
  const groups = [
    new T.Group(),
    new T.Group(),
    new T.Group(),
    new T.Group(),
    city,
  ];
  const parts: Record<string, T.Mesh> = {};
  const maps: Record<string, T.Texture> = {};
  // Route points follow the two clear north-south streets and the central avenue.
  const stops = [
    [-0.074, -0.0325],
    [-0.0375, -0.0325],
    [-0.0375, 0],
    [0.0375, 0],
    [0.0375, 0.0325],
    [0.061, 0.0325],
  ];
  const route = new T.Group();
  city.add(route);
  const legs = stops.slice(1).map(([x, y], i) => {
    const [a, b] = stops[i];
    const item = (parts["leg" + i] = new T.Mesh(
      new T.BoxGeometry(1, 0.0026, 0.0013),
      new T.MeshBasicMaterial({ color: 0x124ae2 }),
    ));
    item.material.depthTest = false;
    item.renderOrder = 2;
    item.rotation.z = Math.atan2(y - b, x - a);
    route.add(item);
    const dot = (parts["point" + i] = new T.Mesh(
      new T.CylinderGeometry(0.0025, 0.0025, 0.0016, 24).rotateX(Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x061936 }),
    ));
    dot.material.depthTest = false;
    dot.renderOrder = 3;
    dot.position.set(x, y, 0.0023);
    route.add(dot);
    return { item, dot, a, b, x, y, length: Math.hypot(x - a, y - b) };
  });
  const meters = legs.reduce((sum, leg) => sum + leg.length, 0);
  function guide(t: number) {
    route.visible = t < 6.94;
    const fade = 1 - smooth((t - 6.56) / 0.36);
    let distance = meters * smooth((t - 5.64) / 1.08);
    for (const { item, dot, x, y, a, b, length } of legs) {
      const u = Math.min(1, Math.max(0, distance / length));
      item.position.set(a + (x - a) * u * 0.5, b + (y - b) * u * 0.5, 0.0012);
      item.scale.x = length * u;
      item.scale.y = fade;
      item.visible = u > 0.001;
      dot.scale.setScalar(fade * smooth((distance - length + 0.003) / 0.007));
      distance -= length;
    }
  }

  // Studio reflection map for the metal. Reuse one capture across the movement.
  const studio = document.createElement("canvas");
  studio.width = studio.height = 256;
  const c = studio.getContext("2d")!;
  const foil = c.createLinearGradient(35, 10, 190, 238);
  [
    "#101b2f",
    "#778ba5",
    "#fff",
    "#526688",
    "#2d405c",
    "#eff8ff",
    "#ffffff",
    "#879ebb",
    "#d2e2fa",
    "#41577d",
    "#ecf6ff",
    "#0a1c3b",
  ].forEach((stop, i) => foil.addColorStop(i / 11, stop));
  c.fillStyle = foil;
  c.fillRect(0, 0, 256, 256);
  const reflection = (maps.steel = new T.CanvasTexture(studio));
  reflection.colorSpace = T.SRGBColorSpace;
  const props = [
    "chip",
    "plate",
    "compass",
    "loop",
    "bezel",
    "phone",
    "screen",
  ];
  for (const original of [...w.children, ...o.children]) {
    const mesh = original as T.Mesh;
    if (!mesh.isMesh) continue;
    const n = mesh.name;
    const geom = mesh.geometry
      .clone()
      .applyMatrix4(mesh.matrix)
      .rotateX(Math.PI / 2);
    const steel =
      /wheel|compass|loop|bezel|pin|band|fluting|lip|markers|lugs|rim|crown/.test(
        n,
      );
    const dark = n === "phone";
    const mat = new T.MeshStandardMaterial({
      metalness: dark ? 0.28 : 0.93,
      roughness: 0.24,
      color: steel ? 0xb2cce8 : dark ? 0x07172f : 0xeaf4ff,
    });
    if (/^(hour|minute|seconds)$/.test(n)) {
      mat.color.set(n === "seconds" ? "#66f0ff" : "#f3faff");
      mat.metalness = 0.08;
      mat.emissive.set(n === "seconds" ? "#14607e" : "#39475e");
    }
    if (n === "glass") {
      mat.transparent = true;
      mat.opacity = 0.045;
      mat.depthWrite = false;
    }
    if (["dial", "plate", "screen", "compass"].includes(n)) {
      const uv = [],
        p = geom.getAttribute("position");
      for (let i = 0; i < p.count; i++)
        uv.push(
          0.5 +
            p.getX(i) /
              { dial: 0.036, plate: 0.032, screen: 0.071, compass: 0.042 }[n]!,
          0.5 +
            p.getY(i) /
              (n === "screen"
                ? 0.15
                : { dial: 0.036, plate: 0.032, compass: 0.042 }[n]!),
        );
      geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      mat.map = maps[n] = texture(n === "plate" ? "chip" : n);
      mat.metalness = n === "plate" ? 0.4 : 0.03;
      mat.color.set(0xffffff);
      mat.roughness = 0.7;
    }
    if (n === "chip") mat.color.set(0x12467d);
    if (n === "block") {
      mat.metalness = 0.08;
      mat.roughness = 0.83;
      // One level is 3.2 m in the model district. Share buffers across buildings.
      const blocks = new T.InstancedMesh(geom, mat, 80);
      const windows = new T.InstancedMesh(
        new T.BoxGeometry(1, 1, 1),
        new T.MeshBasicMaterial({ color: 0x355880 }),
        1400,
      );
      const roofs = new T.InstancedMesh(
        new T.BoxGeometry(1, 1, 1),
        new T.MeshStandardMaterial({ color: 0xacc5de }),
        80,
      );
      const trees = new T.InstancedMesh(
        new T.IcosahedronGeometry(1, 1),
        new T.MeshStandardMaterial({ color: 0x719fa7, roughness: 1 }),
        64,
      );
      const tmp = new T.Object3D();
      for (const [id, m] of Object.entries({ blocks, windows, roofs, trees })) {
        parts[id] = m;
        m.count = 0;
        city.add(m);
      }
      function add(
        m: T.InstancedMesh,
        x: number,
        y: number,
        z: number,
        w: number,
        d: number,
        h: number,
      ) {
        tmp.position.set(x, y, z);
        tmp.scale.set(w, d, h);
        tmp.updateMatrix();
        m.setMatrixAt(m.count++, tmp.matrix);
      }
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 5; j++) {
          if (i === 2 || i === 7 || j === 2) continue;
          const x = (i - 4.5) * 0.015,
            y = (j - 2) * 0.014;
          const seed = (i * 37 + j * 51 + i * j * 31) % 19;
          if (seed === 2 || seed === 5 || seed === 8 || seed === 15) {
            for (let t = 0; t < 5; t++)
              add(
                trees,
                x + 0.0035 * Math.cos(t * 2.3),
                y + 0.003 * Math.sin(t * 2.3),
                0.002,
                0.0017,
                0.0017,
                0.0024 + t * 0.0004,
              );
            continue;
          }
          const count = seed % 3 === 0 ? 2 : 1;
          for (let k = 0; k < count; k++) {
            const px = x + (k - 0.5 * (count - 1)) * 0.0064;
            const w = count === 2 ? 0.0052 : 0.0086 + 0.0006 * (seed % 5),
              d = 0.006 + 0.00065 * (seed % 6);
            const levels = 2 + ((seed + 3 * k) % (j > 2 ? 9 : 5)),
              h = levels * 0.00235;
            blocks.setColorAt(
              blocks.count,
              new T.Color([0xd9e8ff, 0xf2f7ff, 0xb6cce5, 0xc6d9ee][seed % 4]),
            );
            add(blocks, px, y, 0, w / 0.012, d / 0.009, h / 0.018);
            if (seed % 2 === 0)
              add(
                roofs,
                px - 0.0005,
                y + 0.001,
                h + 0.00052,
                w * 0.58,
                d * 0.5,
                0.0011,
              );
            for (let l = 1; l <= levels; l++) {
              const z = (l - 0.46) * 0.00235;
              for (let bay = 0; bay < 3; bay++)
                add(
                  windows,
                  px + w * (bay - 1) * 0.29,
                  y - d * 0.5,
                  z,
                  w * 0.195,
                  0.00018,
                  0.00086,
                );
              if (l % 2 === 0)
                add(windows, px + w * 0.5, y, z, 0.00018, d * 0.73, 0.00076);
            }
          }
        }
      continue;
    }
    const item = (parts[n] = new T.Mesh<T.BufferGeometry, T.Material>(
      geom,
      mat,
    ));
    if (steel && n !== "compass") {
      item.material = new T.MeshMatcapMaterial({
        matcap: reflection,
        color: n.startsWith("wheel") ? "#559cff" : "#ffffff",
      });
      mat.dispose();
    }
    if (n === "dial" || n === "screen" || n === "compass") {
      item.material = new T.MeshBasicMaterial({ map: mat.map });
      mat.dispose();
    }
    if (n.startsWith("wheel")) {
      const x = n === "wheelA" ? -0.007 : 0.009;
      geom.translate(-x, 0, 0);
      item.position.x = x;
    }
    groups[
      props.includes(n)
        ? /chip|plate/.test(n)
          ? 1
          : /phone|screen/.test(n)
            ? 3
            : 2
        : 0
    ].add(item);
  }
  return {
    groups,
    parts,
    guide,
    dispose() {
      Object.values(parts).forEach((m) => {
        if (m instanceof T.InstancedMesh) m.dispose();
        m.geometry.dispose();
        (m.material as T.Material).dispose();
      });
      Object.values(maps).forEach((t) => t.dispose());
    },
  };
}
function Models() {
  const [watch, props, bust] = useLoader(GLTFLoader, [
    "/watch.glb",
    "/objects.glb",
    "/bust.glb",
  ]);
  const skin = useLoader(T.TextureLoader, "/studio.webp");
  const figure = useMemo(() => {
    const person = portrait(bust.scene, skin);
    const materials = new Set<T.Material>(),
      geometries = new Set<T.BufferGeometry>();
    person.root.traverse((o) => {
      if (o instanceof T.Mesh) {
        materials.add(o.material);
        geometries.add(o.geometry);
      }
    });
    return { ...person, materials, geometries };
  }, [bust, skin]);
  const { scene, gl, invalidate, setDpr } = useThree();
  const model = useMemo(
    () => assembly(watch.scene, props.scene),
    [watch, props],
  );
  const pointer = useRef({ x: 0, y: 0 });
  const aim = useRef({ x: 0, y: 0 });
  useEffect(() => {
    let last = 0,
      slow = 0,
      adapted = false;
    const refresh = () => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      if (!adapted) {
        if (delta > 38 && delta < 320) slow++;
        else if (delta <= 38) slow = Math.max(0, slow - 1);
        if (slow >= 8) {
          setDpr(0.85);
          adapted = true;
        }
      }
      invalidate();
    };
    frame.draw = refresh;
    const move = (e: PointerEvent) => {
      if (frame.time > 2.8) return;
      if (e.pointerType === "mouse") {
        aim.current = {
          x: e.clientX / innerWidth - 0.5,
          y: e.clientY / innerHeight - 0.5,
        };
        refresh();
      }
    };
    document.body.classList.add("rendering");

    window.addEventListener("pointermove", move);
    const lost = () => document.body.classList.remove("rendering");
    const restored = () => {
      document.body.classList.add("rendering");
      refresh();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    gl.domElement.addEventListener("webglcontextrestored", restored);
    refresh();
    return () => {
      frame.draw = undefined;
      gl.domElement.removeEventListener("webglcontextlost", lost);
      gl.domElement.removeEventListener("webglcontextrestored", restored);
      window.removeEventListener("pointermove", move);
      document.body.classList.remove("rendering");

      model.dispose();
      figure.geometries.forEach((g) => g.dispose());
      figure.materials.forEach((m) => {
        if (m instanceof T.MeshStandardMaterial) m.bumpMap?.dispose();
        m.dispose();
      });
    };
  }, [gl, scene, model, invalidate, figure, setDpr]);
  useFrame(({ size: { width: W, height: H } }, delta) => {
    const { groups, parts: p } = model;
    const [clock, chip, compass, phone, city] = groups;
    const h = H,
      t = frame.time;
    const influence = 1 - smooth((t - 0.42) / 0.66);
    const lag = 1 - Math.exp(-16 * Math.min(delta, 0.042));
    pointer.current.x += lag * (aim.current.x - pointer.current.x);
    pointer.current.y += lag * (aim.current.y - pointer.current.y);
    if (
      influence > 0 &&
      Math.hypot(
        aim.current.x - pointer.current.x,
        aim.current.y - pointer.current.y,
      ) > 0.002
    )
      invalidate();
    const x = pointer.current.x * influence,
      y = pointer.current.y * influence;
    const poses = compose(W, H);
    const { person, disk, skyline } = poses;
    const root = figure.root;
    root.visible = person.alpha > 0.001;
    if (root.visible) {
      figure.pose(person.raise, x, y);
      root.position.set((person.x - 0.5) * W, (0.5 - person.y) * H, 0);
      root.scale.setScalar(person.base / 0.000417);
      figure.materials.forEach((m) => {
        // Keep the depth buffer intact where the sleeves and shirt intersect.
        m.opacity = person.alpha;
        m.transparent = true;
        m.forceSinglePass = true;
      });
    }
    function place(
      m: T.Group,
      u: number,
      v: number,
      d: number,
      diam: number,
      rx: number,
      ry: number,
      rz: number,
    ) {
      m.visible = d > 1;
      m.position.set((u - 0.5) * W + x * 10, H / 2 - v * h - y * 9, 0);
      m.rotation.set(rx + y * 0.23, ry + x * 0.32, rz);
      m.scale.setScalar(Math.max(0.001, d / diam));
    }
    place(clock, ...poses.clock);
    chip.visible = false;
    if (root.visible) {
      root.updateMatrixWorld();
      const fixed = new T.Vector3();
      figure.pin.getWorldPosition(fixed);
      clock.position.lerp(fixed, 1 - person.zoom);
      clock.position.z = fixed.z + (28 + 230 * person.zoom) * person.base;
    } else clock.position.z = 0;
    if (clock.visible) {
      clock.rotation.y -= x * 0.235;
      clock.rotation.x -= y * 0.14;
    }
    place(city, ...poses.city);
    place(phone, ...poses.phone);
    place(compass, ...poses.compass);
    const spin = disk.opening * (1 - disk.depart);
    const expose = spin * (1 - smooth((t - 1.15) / 0.38));
    const lift = spin * 0.009;
    for (const name of ["rim", "band", "fluting", "lip"]) {
      p[name].scale.setScalar(1 + spin * 0.09);
      p[name].rotation.z = t * 0.65;
    }
    for (const name of ["dial", "pin", "hour", "minute", "seconds", "markers"])
      p[name].position.z = lift;
    p.lugs.scale.y = 1 - smooth((t - 0.54) / 0.34);
    p.lugs.visible = false;
    p.glass.visible = false;
    p.hour.rotation.z = 1.03 - 0.32 * t;
    p.minute.rotation.z = -0.94 - 2.1 * t;
    p.seconds.rotation.z = -0.52 - 5.5 * t;
    for (const [index, gear] of [p.wheelA, p.wheelB].entries()) {
      gear.position.x =
        (index === 0 ? -0.007 : 0.009) +
        (index === 0 ? -0.021 : 0.022) * expose;
      gear.position.y = (index === 0 ? 0.01 : -0.01) * expose;
      gear.scale.setScalar(1 - 0.34 * spin);
      gear.rotation.z = t * (index === 0 ? 4 : -6);
    }
    if (skyline > 0.002) model.guide(t);
    city.scale.z *= skyline;
    city.visible = skyline > 0.002;
  });
  return (
    <>
      <primitive object={figure.root} />
      {model.groups.map((m) => (
        <primitive key={m.uuid} object={m} />
      ))}
      <hemisphereLight args={["#e9f6ff", "#a4b9d2", 1.04]} />
      <directionalLight
        color="#f9fbff"
        position={[-4, 5, 4]}
        intensity={2.06}
      />
      <directionalLight
        color="#9accff"
        position={[5, 2, -4]}
        intensity={3.45}
      />
      <directionalLight
        color="#a3deff"
        position={[-5, 1, -4]}
        intensity={1.55}
      />
    </>
  );
}
export default function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        orthographic
        flat
        camera={{ position: [0, 0, 7000], near: 1, far: 15000 }}
        frameloop="demand"
        dpr={[1, window.innerWidth < 800 ? 1.5 : 1.35]}
        gl={{ alpha: true, antialias: true }}
        style={{
          pointerEvents: "none",
        }}
      >
        <Models />
      </Canvas>
    </div>
  );
}
