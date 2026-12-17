import * as T from "three";

// Use the fitted volume for parallax. The pivot lies on the watch case, so the camera
// can approach the dial without sliding it across the bracelet.
export function portrait(model: T.Group, atlas: T.Texture) {
  const root = new T.Group();
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.flipY = true;
  atlas.anisotropy = 4;
  const mesh = model.getObjectByName("coat_and_portrait") as T.Mesh;
  const surface = mesh.geometry.clone();
  const center = model.getObjectByName("wrist")!.position;
  surface.translate(-center.x, -center.y, -center.z);
  const ink = new T.MeshBasicMaterial({
    map: atlas,
    alphaTest: 0.008,
    transparent: true,
    side: T.FrontSide,
  });
  const actor = new T.Mesh(surface, ink);
  const pin = new T.Object3D();
  root.add(actor, pin);
  function pose(approach: number, turn: number, tilt: number) {
    actor.rotation.set(
      tilt * 0.084 + 0.067 * approach,
      turn * 0.13 + 0.098 * approach,
      approach * 0.044,
      "YXZ",
    );
  }
  return { root, pin, pose };
}
