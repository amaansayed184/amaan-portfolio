import { useEffect, useState } from "react";

export function LocalTime() {
  const [time, set] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const tick = () => set(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const [h, m, s] = time.split(":").map(Number);
  return (
    <div className="time">
      <svg viewBox="0 0 32 32" width="28" aria-hidden="true">
        <circle
          cx="16"
          cy="16"
          r="14.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        {time &&
          [h * 30 + m / 2, m * 6, s * 6].map((deg, i) => (
            <path
              key={i}
              d={["M16 16V9", "M16 16V5", "M16 20V4"][i]}
              transform={"rotate(" + deg + " 16 16)"}
              stroke={i === 2 ? "var(--accent)" : "currentColor"}
              strokeWidth={i === 2 ? 1.25 : 1.9}
            />
          ))}
      </svg>
      <div>
        Kalyan, India <time>{time || "--:--:--"}</time>
      </div>
    </div>
  );
}

export function Monogram() {
  return (
    <svg width="76" viewBox="0 0 86 45" fill="currentColor" aria-hidden="true">
      <path d="M0 42 24 3h13l3 39H28l-.3-7H16l5.8-9h5.5L27 15 11.8 42Z" />
      <path d="M45 33h15q3 0 3-2.5T60 28l-7-1q-12-2-10-12Q45 3 60 3h21l-5 9H58q-3 0-3 3 0 2 3 2l8 1q12 2 9 13-3 11-16 11H40Z" />
      <circle cx="80" cy="37" r="5" fill="var(--accent)" />
    </svg>
  );
}

import {
  SiReact,
  SiGreensock,
  SiNodedotjs,
  SiGithubactions,
  SiExpo,
  SiTypescript,
  SiThreedotjs,
  SiGithub,
  SiPostman,
  SiVercel,
  SiCursor,
  SiClaudecode,
} from "react-icons/si";
import { FaAws, FaDatabase, FaCode, FaCubes, FaPenNib } from "react-icons/fa";
const tools = [
  SiReact,
  SiGreensock,
  SiNodedotjs,
  FaAws,
  FaDatabase,
  FaCubes,
  SiGithubactions,
  SiReact,
  SiExpo,
  SiTypescript,
  SiThreedotjs,
  FaPenNib,
  SiGithub,
  SiPostman,
  SiVercel,
  SiCursor,
  FaCode,
  SiClaudecode,
];
export const names = [
  "React",
  "GSAP",
  "Node.js",
  "AWS Lambda",
  "DynamoDB",
  "AWS CDK",
  "GitHub Actions",
  "React Native",
  "Expo",
  "TypeScript",
  "Three.js",
  "Skia",
  "GitHub",
  "Postman",
  "Vercel",
  "Cursor",
  "Codex",
  "Claude Code",
];
export function Marks() {
  return (
    <svg className="rail" viewBox="-300 -300 600 600" aria-hidden="true">
      <circle r="298" />
      <circle r="293" />
      <circle r="261" opacity=".42" />
      <circle r="244" strokeDasharray="1 6" />
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + 3 * i + ")"}
          d={"M0 -289V-" + (i % 10 === 0 ? 256 : i % 2 === 0 ? 276 : 282)}
          strokeWidth={i % 10 === 0 ? 3 : i % 2 === 0 ? 1.3 : 0.7}
        />
      ))}
    </svg>
  );
}
export function Cover() {
  return (
    <>
      <div className="intro">
        <div className="halo" aria-hidden="true">
          <Marks />
          <div className="arc" />
        </div>
        <div className="identity">
          <h1 aria-label="Amaan Sayed">
            <svg
              aria-hidden="true"
              width="100%"
              height="100%"
              viewBox="0 0 1400 260"
              preserveAspectRatio="none"
            >
              <text
                x="1"
                y="247"
                textLength="606"
                lengthAdjust="spacingAndGlyphs"
              >
                AMAAN
              </text>
              <text
                x="773"
                y="247"
                textLength="624"
                lengthAdjust="spacingAndGlyphs"
              >
                SAYED
              </text>
            </svg>
          </h1>
          <div className="occupation">
            Full-stack
            <br />
            developer
          </div>
          <div className="summary">
            <p>I build online stores, 3D websites and AR navigation tools.</p>
            <LocalTime />
          </div>
        </div>
      </div>
      <div className="mechanism" tabIndex={-1}>
        <small>Under the dial</small>
        <h2>
          My <em>toolkit</em>
        </h2>
        <p>
          Pick a technology on the outer ring to jump to the project I used it
          in.
        </p>
      </div>
      <div
        className="assembly"
        role="group"
        aria-label="Jump to a project by technology"
      >
        <div className="turntable">
          <Marks />
          <i />
          <i />
        </div>
        {tools.map((Icon, i) => {
          const content = (
            <>
              <span>
                <Icon aria-hidden="true" />
              </span>
              <b>{names[i]}</b>
            </>
          );
          if (i >= 12)
            return (
              <div className="jewel inside" key={names[i]}>
                {content}
              </div>
            );
          const shop = i < 7;
          return (
            <a
              className="jewel outside"
              key={names[i]}
              href={shop ? "/#work" : "/#navigator"}
              aria-label={
                names[i] + (shop ? " in Witty Prints" : " in AR Navigator")
              }
            >
              {content}
            </a>
          );
        })}
        <svg className="filament" width="100%" height="100%">
          <path />
        </svg>
      </div>
    </>
  );
}
