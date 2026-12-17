import { useRef, useState } from "react";
import type { projects } from "./App";
import media from "./wittyMedia.json";

const base = "/witty-prints/";
const screens = [
  [
    "newyear",
    "New Year",
    "A child in a New Year romper on the Witty Prints homepage.",
  ],
  [
    "/season1.webp",
    "Christmas",
    "The Christmas storefront featuring a personalised onesie beside the tree.",
  ],
  [
    "/season0.webp",
    "Dussehra",
    "The Vijayadashami campaign with a printed white romper.",
  ],
  [
    "eid",
    "Eid",
    "The Ramadan and Eid collection with a purple Eid al-Fitr banner.",
  ],
  [
    "themes",
    "Browse by theme",
    "A two-column grid of festive collections including Onam and Janmashtami.",
  ],
  [
    "suit",
    "Choose an outfit",
    "Penguin sleep suit with a gallery, size chart thumbnail and price.",
  ],
  [
    "options",
    "Make it personal",
    "Colour and size selectors, optional baby name and a photo upload field.",
  ],
  [
    "saved",
    "Saved for later",
    "A wishlist with stock status and an Add to Cart action for each product.",
  ],
  [
    "cart",
    "Festival savings",
    "Cart quantities, bundle discount milestones, suggestions and order total.",
  ],
  [
    "custom",
    "Desktop product page",
    "The Eid sleep suit alongside size, colour, name and image options.",
  ],
  [
    "collection",
    "Eid on mobile",
    "Eid categories and product carousel on a phone.",
  ],
  [
    "basket",
    "Mobile cart",
    "Christmas onesie in the cart with more items to complete the set.",
  ],
  [
    "festival",
    "Festival menu",
    "The desktop navigation menu with links to seasonal collections.",
  ],
  [
    "christmas",
    "Christmas on mobile",
    "Personalised Christmas onesie and the main shopping link on the phone storefront.",
  ],
];
const src = (i: number) =>
  screens[i][0].startsWith("/")
    ? screens[i][0]
    : base + screens[i][0] + ".webp";
const stamp = (t: number) => "0:" + String(Math.round(t)).padStart(2, "0");
type Device = keyof typeof media;
type View = Device | number | null;
function Play() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M3 1L15 8 3 15Z" />
    </svg>
  );
}
function Expand() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2 6V2H6M10 2H14V6M14 10V14H10M6 14H2V10" />
    </svg>
  );
}
function Walkthrough({
  device,
  change,
}: {
  device: Device;
  change: (d: Device) => void;
}) {
  const [active, setActive] = useState(0);
  const player = useRef<HTMLVideoElement>(null);
  const cut = media[device];
  function jump(i: number) {
    const v = player.current;
    if (!v) return;
    v.currentTime = cut.chapters[i].at;
    setActive(i);
    void v.play().catch(() => {
      /* Keep native controls available if autoplay is blocked. */
    });
  }
  return (
    <div className={"wp-film wp-" + device}>
      <div className="wp-switch" role="group" aria-label="Walkthrough format">
        {(["desktop", "mobile"] as const).map((d) => (
          <button key={d} aria-pressed={d === device} onClick={() => change(d)}>
            {d === "desktop" ? "Desktop" : "Mobile"}
          </button>
        ))}
      </div>
      <video
        ref={player}
        controls
        playsInline
        autoPlay
        muted
        src={base + cut.file}
        aria-label={"Silent Witty Prints " + device + " walkthrough"}
        aria-describedby="wp-description"
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setActive(cut.chapters.reduce((a, c, i) => (c.at <= t ? i : a), 0));
        }}
      />
      <div className="wp-scenes">
        <span className="wp-kicker">Walkthrough · Silent</span>
        <div>
          {cut.chapters.map((c, i) => (
            <button
              key={c.title}
              aria-current={active === i ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span>{stamp(c.at)}</span>
              {c.title}
            </button>
          ))}
        </div>
        <select
          aria-label="Jump to a chapter"
          value={active}
          onChange={(e) => jump(Number(e.currentTarget.value))}
        >
          {cut.chapters.map((c, i) => (
            <option key={c.title} value={i}>
              {stamp(c.at)}　{c.title}
            </option>
          ))}
        </select>
      </div>
      <span hidden id="wp-description">
        The shop opens on a seasonal campaign. Visitors browse festival
        collections, choose a garment, review size and personalisation options
        and check the discount in their cart.
      </span>
    </div>
  );
}
export function WittyCase({ project }: { project: (typeof projects)[string] }) {
  const [season, setSeason] = useState(0);
  const [view, setView] = useState<View>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef(0);
  function open(value: NonNullable<View>) {
    setView(value);
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function next(step: number) {
    if (typeof view === "number")
      setView((view + step + screens.length) % screens.length);
  }
  function screen(i: number) {
    return (
      <button
        key={i}
        aria-label={"Enlarge " + screens[i][1]}
        aria-haspopup="dialog"
        className="wp-shot"
        data-cursor="View"
        onClick={() => open(i)}
      >
        <img
          loading="lazy"
          width={i < 7 ? 576 : 1440}
          height={i < 7 ? 1184 : 764}
          src={src(i)}
          alt={screens[i][2]}
        />
        <span>
          {screens[i][1]}
          <Expand />
        </span>
      </button>
    );
  }
  const story = project.story;
  return (
    <>
      <div className="wp-hero">
        <div className="wp-intro">
          <span className="wp-kicker">E-commerce　 /　 2026</span>
          <h1>
            {project.title}
            <span>.</span>
          </h1>
          <p>
            I rebuilt a kidswear store on AWS. Families can pick a festival
            outfit, add a name or photo and order it in their child’s size.
          </p>
          <div className="wp-actions">
            <button
              className="wp-play"
              aria-haspopup="dialog"
              onClick={() =>
                open(
                  matchMedia("(max-width: 760px)").matches
                    ? "mobile"
                    : "desktop",
                )
              }
            >
              <Play /> Play walkthrough{" "}
              <span>{stamp(media.desktop.seconds)}</span>
            </button>
            <a
              href="https://festival.wittyprints.in/"
              target="_blank"
              rel="noreferrer"
            >
              Live store ↗
            </a>
          </div>
        </div>
        <div className="wp-devices">
          <svg
            className="wp-stitch"
            viewBox="0 0 640 520"
            aria-hidden="true"
            fill="none"
          >
            <circle cx="326" cy="261" r="239" fill="#4d38ad" />
            <circle
              cx="326"
              cy="261"
              r="224"
              stroke="#efebff"
              strokeWidth="2"
              strokeDasharray="8 6"
              opacity=".72"
            />
            <path
              d="M7 378C90 509 214 392 127 382C39 371 131 525 282 484S494 317 580 350"
              stroke="#ee8a38"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M88 102C66 97 66 82 66 66C59 95 57 99 34 104C54 107 63 108 65 139C69 111 74 106 88 102ZM514 65C529 60 533 49 535 33C539 55 540 58 558 64C540 67 539 72 534 95C530 74 529 69 514 65Z"
              fill="#ef9732"
            />
            <path
              d="M597 123L613 106M602 137L627 133M581 111L586 91"
              stroke="#4d38ad"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <button
            className="wp-window"
            data-cursor="Play"
            aria-haspopup="dialog"
            aria-label="Play desktop walkthrough"
            onClick={() => open("desktop")}
          >
            <span aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <img
              width="1440"
              height="764"
              src={src(0)}
              alt={screens[0][2]}
              fetchPriority="high"
            />
          </button>
          <button
            className="wp-phone"
            data-cursor="Play"
            aria-haspopup="dialog"
            aria-label="Play mobile walkthrough"
            onClick={() => open("mobile")}
          >
            <img
              width="576"
              height="1020"
              src={src(13)}
              alt={screens[13][2]}
              fetchPriority="high"
            />
          </button>
        </div>
      </div>
      <dl className="wp-meta">
        <div>
          <dt>My role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{project.tech.join(" · ")}</dd>
        </div>
      </dl>
      <article className="wp-festivals">
        <div>
          <span className="wp-kicker">01 / Storefront</span>
          <h2>{story[2][0]}</h2>
          <p>{story[2][1]}</p>
          <div
            className="wp-themes"
            role="group"
            aria-label="Choose a festival"
          >
            {screens.slice(0, 4).map(([, name], i) => (
              <button
                key={name}
                aria-pressed={i === season}
                onClick={() => setSeason(i)}
              >
                <i />
                {name}
              </button>
            ))}
          </div>
        </div>
        <button
          className="wp-print"
          aria-label={"Enlarge " + screens[season][1]}
          data-cursor="View"
          aria-haspopup="dialog"
          onClick={() => open(season)}
        >
          {screens.slice(0, 4).map(([, title, alt], i) => (
            <img
              key={title}
              loading="lazy"
              src={src(i)}
              alt={alt}
              aria-hidden={i !== season}
              className={i === season ? "chosen" : ""}
            />
          ))}
          <span>
            <Expand />
          </span>
        </button>
      </article>
      <article className="wp-design">
        <div className="wp-head">
          <div>
            <span className="wp-kicker">02 / On the phone</span>
            <h2>Made for one</h2>
          </div>
          <div>
            <p>
              Each design has its own colours, sizes and print options. On
              supported pieces, parents can enter a name or upload a photo
              before adding it to the cart.
            </p>
            <button
              className="wp-watch"
              onClick={() => open("mobile")}
              aria-haspopup="dialog"
            >
              <Play /> Mobile walkthrough · {stamp(media.mobile.seconds)}
            </button>
          </div>
        </div>
        <div className="wp-phones">{[4, 5, 6].map(screen)}</div>
      </article>
      <article className="wp-order">
        <div className="wp-head">
          <div>
            <span className="wp-kicker">03 / Ordering</span>
            <h2>From wishlist to cart</h2>
          </div>
          <p>
            Parents can save outfits for later, check stock and move a favourite
            straight into the cart. As quantities change, the cart shows the
            next festival discount and how much more they need to spend.
          </p>
        </div>
        <div className="wp-pair">{[7, 8].map(screen)}</div>
        <button
          className="wp-gallery"
          aria-haspopup="dialog"
          onClick={() => open(0)}
        >
          <Expand /> View all {screens.length} screens
        </button>
      </article>
      <article className="wp-build">
        <div>
          <span className="wp-kicker">04 / Engineering</span>
          <h2>Inside the rebuild</h2>
        </div>
        <div className="wp-result">
          <div>
            <h3>{story[1][0]}</h3>
            <p>{story[1][1]}</p>
          </div>
          <div
            className="wp-bars"
            role="img"
            aria-label="Size chart storage fell from 171 MB to 6 MB, a 96.5 percent reduction"
          >
            <strong>96.5% less storage</strong>
            <div>
              Before <b>171 MB</b>
            </div>
            <i />
            <div>
              After <b>6 MB</b>
            </div>
            <i />
          </div>
        </div>
        <Infrastructure />
        <div className="wp-notes">
          {[0, 3, 4].map((i) => (
            <div key={i}>
              <h3>{story[i][0]}</h3>
              <p>{story[i][1]}</p>
            </div>
          ))}
        </div>
      </article>
      <dialog
        ref={dialog}
        className="wp-viewer"
        aria-label={
          typeof view === "number"
            ? "Store screenshots"
            : "Witty Prints walkthrough"
        }
        onClose={() => setView(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") next(-1);
          if (e.key === "ArrowRight") next(1);
        }}
      >
        <button
          className="wp-close"
          type="button"
          aria-label="Close viewer"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {typeof view === "string" && (
          <Walkthrough key={view} device={view} change={open} />
        )}
        {typeof view === "number" && (
          <div className="wp-photo">
            <img
              src={src(view)}
              alt={screens[view][2]}
              onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - swipe.current;
                if (Math.abs(dx) > 55) next(dx < 0 ? 1 : -1);
              }}
            />
            <div>
              <button aria-label="Previous screenshot" onClick={() => next(-1)}>
                ←
              </button>
              <span aria-live="polite">
                {view + 1} / {screens.length}　{screens[view][1]}
              </span>
              <button aria-label="Next screenshot" onClick={() => next(1)}>
                →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function Infrastructure() {
  return (
    <div
      className="infrastructure"
      role="group"
      aria-label="Store architecture"
    >
      <div>
        <b>React</b> Storefront
      </div>
      <span aria-hidden="true">→</span>
      <div>
        <b>Lambda</b> Order API
      </div>
      <span aria-hidden="true">→</span>
      <div>
        <b>DynamoDB</b> Catalog
      </div>
      <div>
        <b>S3</b> Images
      </div>
    </div>
  );
}
