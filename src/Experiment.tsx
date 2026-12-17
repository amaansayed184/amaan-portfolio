import { useEffect, useRef, useState } from "react";

export function Experiment({
  name,
  desc,
  url,
  index,
  motion,
  children,
}: {
  name: string;
  desc: string;
  url: string;
  index: number;
  motion: boolean;
  children: React.ReactNode;
}) {
  const [active, set] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!motion) set(false);
    const el = ref.current!;
    const resize = new ResizeObserver(() =>
      el.style.setProperty("--fit", String(el.clientWidth / 1280)),
    );
    resize.observe(el);
    return () => resize.disconnect();
  }, [motion]);
  const activate = () => {
    if (
      motion &&
      matchMedia(
        "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
      ).matches
    )
      set(true);
  };
  return (
    <a
      data-cursor="Visit"
      href={url}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") activate();
      }}
      onPointerLeave={() => set(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) activate();
      }}
      onBlur={() => set(false)}
    >
      <div ref={ref}>
        <img
          src={"/site" + index + ".webp"}
          loading="lazy"
          fetchPriority="low"
          width={1360}
          height={850}
          alt={name + " website"}
        />
        {motion && active && (
          <iframe
            src={url}
            title={name + " live preview"}
            aria-hidden="true"
            tabIndex={-1}
            width={1280}
            height={800}
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin"
            onLoad={(e) => {
              e.currentTarget.classList.add("ready");
              const lens = document.getElementById("loupe");
              if (lens && e.currentTarget.parentElement?.matches(":hover"))
                lens.hidden = true;
            }}
          />
        )}
      </div>
      <h3>
        {name}
        {children}
      </h3>
      <span>{desc}</span>
    </a>
  );
}
