import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
const root = document.getElementById("root")!;
const app = <App initial={location.pathname.replace(/\/$/, "") || "/"} />;
if (
  root.children.length &&
  root.dataset.route === (location.pathname.replace(/\/$/, "") || "/")
)
  hydrateRoot(root, app);
else createRoot(root).render(app);

import { reveal } from "./reveal";
if (document.documentElement.classList.contains("boot")) reveal();
import "./automatic.css";
import "./experiments.css";
import "./navigator.css";
import "./witty.css";
