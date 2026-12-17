import { WittyCase } from "./WittyCase";
import { Experiment } from "./Experiment";
import { NavigatorCase } from "./NavigatorCase";
import { frame, beats } from "./journey";
import { Cover, Monogram, names, Marks } from "./Cover";
import { Pointer } from "./Pointer";
import { flushSync } from "react-dom";
import {
  useEffect,
  useRef,
  useState,
  Component,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
const Scene = lazy(() => import("./Scene"));
const resume = "/Amaan-Sayed-Resume.pdf";
const git = "https://github.com/amaansayed184";
const mail = "amaansayed0206@gmail.com";
const linked = "https://www.linkedin.com/in/amaan-sayed-5594572b4/";
const w = "/work/witty-prints",
  ar = "/work/ar-navigator";
export const projects: Record<
  string,
  {
    title: string;
    id: string;
    repo: string;
    role: string;
    intro: string;
    tech: string[];
    story: string[][];
  }
> = {
  [w]: {
    title: "Witty Prints",
    id: "work",
    repo: "witty-prints",
    role: "Solo developer · Royal Advertising Agency",
    intro:
      "I rebuilt a kidswear shop on AWS so families can add a name or photo to a design and order it in their child’s size.",
    tech: ["React", "Node.js", "DynamoDB", "AWS CDK", "GSAP"],
    story: [
      [
        "A new home for the catalog",
        "I wrote a migration pipeline to move products and variants from WooCommerce into DynamoDB. I stored the images in S3 and served them through CloudFront.",
      ],
      [
        "853 charts became 31",
        "Many products used the same size chart. I grouped duplicates, moved the catalog to 31 shared assets and kept the shop online throughout the change. Storage for those images fell from 171 MB to 6 MB, a 96.5% reduction.",
      ],
      [
        "One shop, many festivals",
        "I built an admin panel where staff can preview and switch festival themes. A family can move from Christmas sleep suits to Eid outfits and keep the same wishlist and cart.",
      ],
      [
        "Behind the checkout",
        "I built Node.js APIs on Lambda and API Gateway. Each checkout recalculates prices and discounts on the server. Cognito handles email sign-in codes, and staff actions depend on role. The MVP used demo payments while live Razorpay processing awaited merchant and AWS setup.",
      ],
      [
        "Shipping changes",
        "I defined the infrastructure with AWS CDK and automated releases with GitHub Actions across test and live environments. I added seven integration tests and set separate cache rules for the storefront HTML and its versioned assets.",
      ],
    ],
  },
  [ar]: {
    title: "AR Navigator",
    id: "navigator",
    repo: "ar-navigator",
    role: "AR, 3D & integration lead · College team project",
    intro:
      "I built the 3D map and AR guidance for our college team, then connected them to a trip planner that adapts to each traveler.",
    tech: ["React Native", "Expo", "Three.js", "Skia", "TypeScript"],
    story: [
      [
        "Find a place",
        "Our team built a map that recommends places nearby. Pull up the list, swipe between cafés and tap a place to see why it matches your interests.",
      ],
      [
        "Plan a food walk",
        "Choose Juhu, set a medium pace and pick Foodie. The planner calls an AI API and returns three stops, with time to eat and walk between them. You can add or remove stops before setting off.",
      ],
      [
        "Follow the route",
        "The planner and my navigation prototype started as separate apps. I connected their screens and data so tapping Start Exploring opens directions to the first stop. I also worked on destination selection and routing.",
      ],
    ],
  },
};
const gallery = [
  ["Verdant", "Botanical nursery", "https://nursery-gilt.vercel.app/"],
  [
    "The Healthy Salads",
    "Meal subscriptions",
    "https://the-healthy-salads-kalyan.vercel.app/",
  ],
  [
    "The Multiverse",
    "Gaming zone & café",
    "https://the-multiverse-ambernath-0m3ual.freebuff.site/",
  ],
];
function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path
        d="M4 12h16m-7-7 7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}
function Star() {
  return (
    <svg className="star" aria-hidden="true" viewBox="0 0 60 60">
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d="M30 0V60"
          stroke="currentColor"
          strokeWidth="7"
          transform={"rotate(" + i * 30 + " 30 30)"}
        />
      ))}
    </svg>
  );
}
function Header() {
  return (
    <header>
      <a className="logo" href="/#home" aria-label="Amaan Sayed home">
        <Monogram />
      </a>

      <nav>
        {["Work", "About", "Contact"].map((n) => (
          <a key={n} href={"/#" + n.toLowerCase()}>
            {n}
          </a>
        ))}
      </nav>
      <a href={resume} className="resume" download>
        Résumé <Arrow angle={90} />
      </a>
    </header>
  );
}
function MapArt() {
  return (
    <div
      className="mapart"
      role="img"
      aria-label="Illustration of a walking itinerary through city streets"
    >
      <svg viewBox="0 0 600 400" preserveAspectRatio="none">
        <defs>
          <pattern
            id="blocks"
            width="108"
            height="79"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0h66v45H0zM72 0h26v68H72zM0 51h66v17H0z"
              fill="#f3f9ff"
              stroke="#a2bbd7"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <g transform="rotate(-14 300 200)">
          <rect
            x="-200"
            y="-200"
            width="1000"
            height="850"
            fill="url(#blocks)"
          />
        </g>
        <g>
          <path
            d="M0 398L60 354H165V200H435V85H511"
            stroke="var(--accent)"
            strokeLinejoin="round"
            strokeWidth="9"
            fill="none"
          />
          {[
            [165, 354],
            [165, 200],
            [435, 200],
            [511, 85],
          ].map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="12"
              stroke="var(--ink)"
              strokeWidth="6"
              fill="#fff"
            />
          ))}
        </g>
      </svg>
      <small>Route illustration</small>
    </div>
  );
}
function Store() {
  return (
    <div className="store">
      {[
        "S3 · Size charts reduced from 171 MB to 6 MB",
        "DynamoDB · Catalog",
        "Lambda · API",
      ].map((s) => (
        <div key={s} className="layer">
          {s}
        </div>
      ))}
      <div className="window">
        <span className="thread" aria-hidden="true" />
        {["season0", "season1", "site0"].map((s, i) => (
          <img
            key={s}
            loading="eager"
            fetchPriority="low"
            src={"/" + s + ".webp"}
            alt={
              [
                "Witty Prints Dussehra storefront",
                "Christmas collection",
                "New Year collection",
              ][i]
            }
          />
        ))}
      </div>
    </div>
  );
}
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
let hasGL: boolean | undefined;
function supportsScene() {
  if (hasGL === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    hasGL = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return hasGL;
}
function Home({ returning }: { returning: boolean }) {
  const initialAnchor = useRef(
    typeof location === "undefined" || history.state?.section
      ? ""
      : location.hash.slice(1),
  );
  const [motion, set] = useState<boolean | null>(() =>
    returning
      ? !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        sessionStorage.v3motion !== "off"
      : null,
  );
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => set(!q.matches && sessionStorage.v3motion !== "off");
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle(
      "still",
      motion === false && sessionStorage.v3motion === "off",
    );
    if (!motion) return;
    let stop: (() => void) | undefined,
      live = true;
    import("./motion")
      .then((m) => {
        if (live) {
          stop = m.start(initialAnchor.current);
          initialAnchor.current = "";
        }
      })
      .catch(() => {
        if (live) set(false);
      });
    return () => {
      live = false;
      stop?.();
    };
  }, [motion]);
  return (
    <main className={motion ? "active" : ""}>
      <div className="standing" aria-hidden="true">
        <img
          width="1086"
          height="1448"
          fetchPriority="high"
          src="/studio.webp"
          alt=""
        />
      </div>
      {motion && (
        <div className="poses" aria-hidden="true">
          {["watch", "city", "phone", "compass"].map((name) => (
            <img
              key={name}
              data-pose={name}
              fetchPriority="low"
              alt=""
              src={"/pose-" + name + ".webp"}
            />
          ))}
        </div>
      )}
      {motion && supportsScene() && (
        <Safe>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Safe>
      )}
      <section
        id="home"
        style={{
          height: motion ? "calc(var(--unit) * " + beats.work + ")" : undefined,
        }}
      >
        <div className="stage">
          <Cover />
        </div>
        <div className="controls">
          <a href="/#work" className="scroll">
            <span>
              <svg
                width="20"
                height="24"
                viewBox="0 0 20 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M10 1v21M1 13l9 9 9-9" />
              </svg>
            </span>
            Scroll to explore
          </a>
          <button
            className="motion"
            onClick={() => {
              const current = [
                "home",
                "work",
                "navigator",
                "play",
                "about",
                "contact",
              ]
                .map((id) => document.getElementById(id)!)
                .filter((el) => el.offsetTop <= scrollY + innerHeight * 0.35)
                .at(-1);
              initialAnchor.current = current?.id || "";
              sessionStorage.v3motion = motion ? "off" : "on";
              flushSync(() => set(!motion));
              if (current)
                window.scrollTo({
                  top: current.offsetTop,
                  behavior: "instant",
                });
            }}
            aria-pressed={!!motion}
            aria-label="Motion"
          >
            <b>
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} />
              ))}
            </b>
            Motion {motion ? "on" : "off"}
          </button>
        </div>
      </section>
      <section className="inventory" aria-label="Technologies and tools">
        <small>Inside the movement</small>
        <p>{names.slice(0, 12).join(" · ")}</p>
        <p>{names.slice(12).join(" · ")}</p>
      </section>
      {[w, ar].map((path, i) => {
        const p = projects[path];
        return (
          <section
            key={path}
            id={p.id}
            className="feature"
            style={{
              height: motion
                ? "calc(var(--unit) * " +
                  (i
                    ? beats.gallery - beats.navigator
                    : beats.navigator - beats.work) +
                  ")"
                : undefined,
            }}
          >
            <div className="stage">
              <div className="description">
                <small>Selected work / 0{i + 1}</small>
                <h2>
                  {p.title.split(" ")[0]} <br />
                  <em>{p.title.split(" ")[1]}</em>
                </h2>
                <p>{p.intro}</p>
                <a className="cta" href={path}>
                  Read case study <Arrow angle={-45} />
                </a>
              </div>
              <a
                href={path}
                className="art"
                aria-label={"Open " + p.title}
                data-cursor="Read"
              >
                {i ? <MapArt /> : <Store />}
              </a>
            </div>
          </section>
        );
      })}
      <div className="chart" aria-hidden="true" />
      <section id="play">
        <h2>Web experiments</h2>
        <div className="tiles">
          {gallery.map(([name, desc, url], i) => (
            <Experiment
              name={name}
              desc={desc}
              url={url}
              motion={!!motion}
              key={url}
              index={i + 1}
            >
              <Arrow angle={-45} />
            </Experiment>
          ))}
        </div>
      </section>
      <section id="about">
        <div>
          <img
            className="about-photo"
            loading="lazy"
            src="/amaan.webp"
            alt="Amaan Sayed"
          />
          <h2>
            A little
            <br />
            <em>about me.</em>
          </h2>
        </div>
        <div>
          <p>
            I’m a full-stack developer from Kalyan. I study AI and machine
            learning at D.J. Sanghvi College of Engineering in Mumbai, with
            honors in FinTech.
          </p>
          <p>
            I’m working toward a role in AI forward-deployed engineering. I want
            to sit with the people using my software, see where they get stuck
            and build with them.
          </p>
          <p>
            Off screen, I’m usually comparing laptop chips, reading about
            vintage mechanical watches or catching up on One Piece.
          </p>
          {[
            "Royal Advertising Agency|Web development intern|Jul – Oct 2026",
            "Soul Yatri|Data analyst intern|Sep – Nov 2025",
            "D.J. Sanghvi College of Engineering|B.Tech · AI & ML|2024 – 2028",
          ].map((row) => {
            const [name, title, date] = row.split("|");
            return (
              <div className="row" key={name}>
                <strong>{name}</strong>
                <span>{date}</span>
                <div>{title}</div>
              </div>
            );
          })}
        </div>
      </section>
      <footer id="contact">
        <div className="sun" aria-hidden="true">
          <Marks />
          <i className="last-hour" />
          <i className="last-minute" />
          <span className="last-hand" />
        </div>
        <small>Contact / Kalyan, India</small>
        <h2>
          Let’s <em>talk.</em>
          <Star />
        </h2>
        <a className="email" href={"mailto:" + mail}>
          {mail} <Arrow angle={-45} />
        </a>
        <div className="links">
          <a href={git}>GitHub ↗</a>
          <a href={linked}>LinkedIn ↗</a>
          <a href={resume} download>
            Résumé ↓
          </a>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}
function Detail({ path }: { path: string }) {
  const p = projects[path];
  return (
    <main
      className={path === ar ? "detail navigator-case" : "detail witty-case"}
    >
      <a className="return" href={"/#" + p.id}>
        <Arrow angle={180} /> Back to work
      </a>
      {path === ar ? (
        <NavigatorCase project={p} repo={git + "/" + p.repo} />
      ) : (
        <WittyCase project={p} />
      )}
      <div className="links">
        <a href={git + "/" + p.repo}>GitHub ↗</a>
        {path === w && (
          <a href="https://festival.wittyprints.in/">Live site ↗</a>
        )}
        <a className="return" href={"/#" + p.id}>
          Back to work ↑
        </a>
      </div>
    </main>
  );
}
export default function App({ initial }: { initial: string }) {
  const [path, set] = useState(initial);
  const [changed, mark] = useState(false);
  useEffect(() => {
    document.title = projects[path]
      ? projects[path].title + " — Amaan Sayed"
      : "Amaan Sayed";
    history.scrollRestoration = "manual";
    const header = () =>
      document
        .querySelector("header")
        ?.classList.toggle("scrolled", scrollY > 50);
    header();
    window.addEventListener("scroll", header);
    function show(url: URL, back = false) {
      const next = url.pathname.replace(/\/$/, "") || "/";
      const id = url.hash.slice(1);
      const update = async () => {
        flushSync(() => {
          mark(true);
          set(next);
        });
        document.title = projects[next]
          ? projects[next].title + " — Amaan Sayed"
          : "Amaan Sayed";
        const s = history.state;
        const el = document.getElementById(s?.section || id);
        const y = el
          ? el.offsetTop +
            (s?.fraction || 0) * Math.max(0, el.offsetHeight - innerHeight)
          : 0;
        window.scrollTo({ top: y, behavior: "instant" });
        const focus = back
          ? el?.querySelector("a")
          : document.querySelector("h1");
        if (focus instanceof HTMLElement) {
          focus.tabIndex = -1;
          focus.focus({ preventScroll: true });
        }
      };
      if (
        document.startViewTransition &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        sessionStorage.v3motion !== "off"
      )
        document.startViewTransition(update);
      else void update();
    }
    function click(e: MouseEvent) {
      const a = (e.target as Element).closest("a");
      if (
        !a ||
        a.target ||
        a.hasAttribute("download") ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      const url = new URL(a.href);
      if (url.origin !== location.origin) return;
      if (a.classList.contains("return") && history.state?.from) {
        e.preventDefault();
        history.back();
        return;
      }
      if (path === "/" && url.hash) {
        e.preventDefault();
        if (a.classList.contains("scroll") && frame.jump) {
          frame.jump(document.querySelector<HTMLElement>(".mechanism")!);
          return;
        }
        const target = document.getElementById(url.hash.slice(1));
        if (target) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
        history.replaceState(null, "", url);
        if (frame.jump && target) {
          frame.jump(target, a.classList.contains("skip") || e.detail === 0);
          return;
        }
        target?.scrollIntoView({
          behavior:
            sessionStorage.v3motion === "off" ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
        });
        return;
      }
      e.preventDefault();
      const section = a.closest("section");
      if (section)
        history.replaceState(
          {
            section: section.id,
            fraction:
              (scrollY - section.offsetTop) /
              Math.max(1, section.offsetHeight - innerHeight),
          },
          "",
          location.href,
        );
      history.pushState({ from: !!section }, "", url);
      show(url, true);
    }
    const pop = () => show(new URL(location.href), true);
    document.addEventListener("click", click);
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("scroll", header);
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", pop);
    };
  }, [path]);
  return (
    <>
      <a className="skip" href="/#work">
        Skip to work
      </a>
      <Header />
      <Pointer />
      {projects[path] ? <Detail path={path} /> : <Home returning={changed} />}
    </>
  );
}
