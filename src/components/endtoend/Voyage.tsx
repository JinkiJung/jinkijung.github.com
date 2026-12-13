import { useEffect, useRef, useState } from "react";
import { INTRO, STAGES, type Link, type Stage } from "./data";

function Links({ links }: { links: Link[] }) {
  return (
    <span className="e2e-links">
      {links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
      ))}
    </span>
  );
}

function StageText({ stage }: { stage: Stage }) {
  return (
    <div className="e2e-text" key={stage.id}>
      <div className="e2e-text-head">
        <span className="wf-detail-label">{stage.step} {stage.name} · {stage.org} · {stage.period} · {stage.role}</span>
        <h2 className="e2e-text-title">{stage.title}</h2>
        {stage.links.length > 0 && (
          <div className="e2e-stage-links">
            <span className="e2e-work-tag">Explore the work</span>
            <Links links={stage.links} />
          </div>
        )}
      </div>
      <div className="e2e-text-body">
        <div className="e2e-paras">
          {stage.paras.map((t) => <p key={t}>{t}</p>)}
        </div>
        {stage.works.length > 0 && (
          <ol className="e2e-works">
            {stage.works.map((w) => (
              <li key={w.name} className="e2e-work">
                <span className="e2e-work-tag">{w.tag}</span>
                <strong className="e2e-work-name">{w.name}</strong>
                <p>{w.summary}</p>
                <Links links={w.links} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

type Harbor = ReturnType<typeof import("./harbor").mountHarbor>;

export default function Voyage() {
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<Harbor>();
  const stage = STAGES[active];
  const close = useRef<HTMLButtonElement>(null);
  const pins = useRef<HTMLButtonElement[]>([]);
  useEffect(() => {
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./harbor").then(({ mountHarbor }) => {
        if (disposed) return;
        view.current = mountHarbor(host.current!, setActive);
        setStatus("ready");
      }).catch(() => { if (!disposed) setStatus("fallback"); });
    }, { rootMargin: "400px" });
    observer.observe(host.current!);
    return () => {
      disposed = true;
      observer.disconnect();
      view.current?.dispose();
      view.current = undefined;
    };
  }, []);
  useEffect(() => { view.current?.focus(active); }, [active, status]);
  useEffect(() => {
    if (active < 0) return;
    if (!document.activeElement?.closest(".harbor-shortcuts")) close.current?.focus({ preventScroll: true });
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !host.current?.closest("[inert]")) overview();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [active]);
  function overview() {
    setActive(-1);
    requestAnimationFrame(() => pins.current[active]?.focus({ preventScroll: true }));
  }
  return (
    <div className={`harbor${stage ? " is-focused" : ""} is-${status}`}>
      <div className="e2e-voyage-frame" ref={host} role="group" aria-label="Explore the miniature harbor">
        {status === "loading" && <span role="status">Loading harbor…</span>}
        {status === "fallback" && <img src="/images/e2e/voyage.jpg" alt="Maritime research, connected ships and mobile messaging" />}
        {STAGES.map((item, i) => (
          <button className="harbor-pin" key={item.id} hidden={!!stage}
            ref={node => { if (node) pins.current[i] = node; }}
            onClick={() => setActive(i)} aria-label={item.name + " stage"}>
            <span>{item.step}</span>{item.name}<b aria-hidden="true">↗</b>
          </button>
        ))}
        {status === "ready" && <span className="harbor-hint">↔ &nbsp;Drag to rotate</span>}
        {stage && (
          <nav className="harbor-shortcuts" aria-label="Harbor scenes">
            <button ref={close} className="harbor-back" onClick={overview}><span aria-hidden="true">← </span>All scenes</button>
            {STAGES.map((item, i) => (
              <button key={item.id} aria-pressed={i === active} onClick={() => setActive(i)}>{item.name}</button>
            ))}
          </nav>
        )}
      </div>
      {stage ? (
        <aside className="harbor-pane" aria-label={stage.name}>
          <StageText stage={stage} />
        </aside>
      ) : (
        <div className="harbor-intro">
          <h2 className="e2e-text-title">{INTRO.title}</h2>
          <p>{INTRO.body}</p>
        </div>
      )}
    </div>
  );
}
