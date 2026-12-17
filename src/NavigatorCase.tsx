import { useRef, useState } from "react";
import media from "./navigatorMedia.json";
import type { projects } from "./App";

const base = "/ar-navigator/";
const screens = [
  [
    "explore",
    "Nearby places",
    "Map of Mumbai with restaurant pins and a carousel of recommended places.",
  ],
  [
    "place",
    "Place details",
    "Amar Juice Centre with a visit estimate of 20–45 minutes, match scores and a Get Here button.",
  ],
  [
    "preferences",
    "Trip preferences",
    "Juhu entered as the starting area with Medium pace and Foodie selected.",
  ],
  [
    "itinerary",
    "Generated itinerary",
    "Three food stops, walking intervals, an Add a stop option and Start Exploring.",
  ],
  [
    "route",
    "Walking directions",
    "Walking route to Amar Juice Centre with a list of turns and buttons for 3D and camera navigation.",
  ],
  [
    "path",
    "3D navigation",
    "A tilted path, position marker and the next turn onto Gulmohar Road. Buildings are still loading.",
  ],
  [
    "camera",
    "AR camera",
    "Amber arrows and a destination marker on a dark camera feed, with a turn instruction at the top.",
  ],
] as const;
const modes = [
  "The map shows the walk to Amar Juice Centre, the estimated time and each turn along the way.",
  "I plotted the route in 3D with a moving location marker. Here the path is visible while the buildings load.",
  "I used location and phone orientation to line up arrows with the next turn. The camera feed is dark in this capture, so you can see the overlay on its own.",
];
const clock = (seconds: number) =>
  "0:" + String(Math.round(seconds)).padStart(2, "0");

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path fill="currentColor" d="M5 2L18 10 5 18Z" />
    </svg>
  );
}

function Screen({ index, open }: { index: number; open: (i: number) => void }) {
  const [file, title, alt] = screens[index];
  return (
    <figure>
      <button
        type="button"
        className="nav-shot"
        data-cursor="View"
        onClick={() => open(index)}
        aria-label={"Enlarge " + title}
        aria-haspopup="dialog"
      >
        <img
          src={base + file + ".webp"}
          width="388"
          height="850"
          loading="lazy"
          alt={alt}
        />
        <span>
          {title}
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
        </span>
      </button>
      {index >= 4 && <figcaption>{modes[index - 4]}</figcaption>}
    </figure>
  );
}

type Selection = number | "movie" | null;

export function NavigatorCase({
  project,
  repo,
}: {
  project: (typeof projects)[string];
  repo: string;
}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const touch = useRef(0);
  const [selection, select] = useState<Selection>(null);
  const [chapter, setChapter] = useState(0);
  const active = typeof selection === "number" ? selection : chapter;
  function open(value: NonNullable<Selection>) {
    setChapter(0);
    select(value);
    viewer.current?.showModal();
  }
  function next(step: number) {
    if (typeof selection === "number")
      select((selection + step + screens.length) % screens.length);
  }
  function seek(i: number) {
    const video = player.current;
    if (!video) return;
    video.currentTime = media.times[screens[i][0]];
    void video.play().catch(() => {
      /* Native controls remain available. */
    });
  }
  function story(index: number) {
    const [heading, copy] = project.story[index];
    return (
      <div className="nav-copy">
        <span className="nav-note">
          0{index + 1} / {["Discovery", "AI itinerary", "Navigation"][index]}
        </span>
        <h2>{heading}</h2>
        <p>{copy}</p>
        {index === 0 && (
          <p>
            At Amar Juice Centre, the app shows a 90% match for Foodie, a
            typical visit of 20–45 minutes and a shortcut to directions.
          </p>
        )}
        {index === 1 && (
          <ol className="nav-stops">
            <li>Amar Juice Centre</li>
            <li>The Belgian Waffle Co</li>
            <li>Theobroma Bakery</li>
          </ol>
        )}
      </div>
    );
  }
  return (
    <>
      <div className="nav-cover">
        <div className="nav-intro">
          <div className="nav-note">
            College team project <span>/</span> 2026
          </div>
          <h1>
            {project.title}
            <span>.</span>
          </h1>
          <p>
            I built the 3D map and camera guidance, then connected them to our
            team’s AI trip planner. Follow a food walk through Juhu, Mumbai.
          </p>
          <div className="nav-actions">
            <button
              type="button"
              className="nav-play"
              aria-haspopup="dialog"
              onClick={() => open("movie")}
            >
              <PlayIcon />
              Play walkthrough <span>{clock(media.duration)}</span>
            </button>
            <a href={repo}>GitHub ↗</a>
          </div>
        </div>
        <button
          type="button"
          className="nav-visual"
          aria-label="Watch AR Navigator in action"
          aria-haspopup="dialog"
          data-cursor="Play"
          onClick={() => open("movie")}
        >
          <img
            className="nav-dial"
            src={base + "dial.svg"}
            width="640"
            height="640"
            alt=""
          />
          <span className="nav-handset">
            <img
              src={base + "cover.webp"}
              width="388"
              height="850"
              fetchPriority="high"
              alt="AR Navigator showing nearby food spots on the map of Mumbai."
            />
          </span>
        </button>
      </div>
      <dl className="nav-credits">
        <div>
          <dt>My role</dt>
          <dd>{project.role.split(" · ")[0]}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{project.tech.join(" · ")}</dd>
        </div>
      </dl>
      <article className="nav-spread">
        {story(0)}
        <div className="nav-pair">
          <Screen index={0} open={open} />
          <Screen index={1} open={open} />
        </div>
      </article>
      <article className="nav-spread nav-plan">
        {story(1)}
        <div className="nav-pair">
          <Screen index={2} open={open} />
          <Screen index={3} open={open} />
        </div>
      </article>
      <article className="nav-guidance">
        {story(2)}
        <div className="nav-trio">
          {[4, 5, 6].map((i) => (
            <Screen key={i} index={i} open={open} />
          ))}
        </div>
      </article>
      <article className="nav-outcome">
        <h2>Field testing</h2>
        <p>
          The full trip works in one prototype. My next test would be to walk
          the same route on different phones and check how closely the arrows
          track each turn as GPS accuracy changes.
        </p>
      </article>
      <dialog
        ref={viewer}
        className="nav-viewer"
        aria-label={
          selection === "movie" ? "AR Navigator walkthrough" : "App screenshots"
        }
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") next(-1);
          if (e.key === "ArrowRight") next(1);
        }}
      >
        <button
          className="nav-close"
          type="button"
          onClick={() => viewer.current?.close()}
          aria-label="Close viewer"
        >
          ×
        </button>
        {selection === "movie" ? (
          <div className="nav-movie">
            <select
              className="nav-jump"
              aria-label="Jump to a chapter"
              value={chapter}
              onChange={(e) => seek(Number(e.target.value))}
            >
              {screens.map(([key, title], i) => (
                <option key={key} value={i}>
                  {clock(media.times[key])}　{title}
                </option>
              ))}
            </select>
            <video
              ref={player}
              src={base + media.file}
              controls
              autoPlay
              muted
              playsInline
              width="388"
              height="850"
              aria-label="Silent app walkthrough from choosing a food stop to AR directions"
              aria-describedby="nav-frame"
              onTimeUpdate={(e) => {
                const t = e.currentTarget.currentTime;
                setChapter(
                  screens.reduce(
                    (k, [id], i) => (t >= media.times[id] ? i : k),
                    0,
                  ),
                );
              }}
            />
            <div className="nav-chapters">
              <div className="nav-note">Walkthrough · Silent</div>
              <div>
                {screens.map(([key, title], i) => (
                  <button
                    key={key}
                    type="button"
                    aria-current={chapter === i ? "step" : undefined}
                    onClick={() => seek(i)}
                  >
                    <span>{clock(media.times[key])}</span>
                    {title}
                  </button>
                ))}
              </div>
              <p id="nav-frame">{screens[chapter][2]}</p>
            </div>
          </div>
        ) : (
          typeof selection === "number" && (
            <div className="nav-still">
              <img
                width="388"
                height="850"
                src={base + screens[active][0] + ".webp"}
                alt={screens[active][2]}
                onTouchStart={(e) => {
                  touch.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  const dx = e.changedTouches[0].clientX - touch.current;
                  if (Math.abs(dx) > 55) next(dx < 0 ? 1 : -1);
                }}
              />
              <div>
                <button
                  type="button"
                  aria-label="Previous screen"
                  onClick={() => next(-1)}
                >
                  ←
                </button>
                <span aria-live="polite">
                  {active + 1} / {screens.length}　{screens[active][1]}
                </span>
                <button
                  type="button"
                  aria-label="Next screen"
                  onClick={() => next(1)}
                >
                  →
                </button>
              </div>
            </div>
          )
        )}
      </dialog>
    </>
  );
}
