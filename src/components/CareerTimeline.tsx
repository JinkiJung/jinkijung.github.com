import { useState, useEffect, useRef, type CSSProperties } from "react";

interface CareerNode {
  id: string;
  label: string;
  col: number;
  y: number;
  role: string;
  period: string;
  url: string;
}

const PHASES: string[][] = [
  ["Academy"],
  ["Research"],
  ["Open source /", "Standard"],
  ["Product Strategy", "& Commercialization"],
];

const NODES: CareerNode[] = [
  { id: "univ",  label: "Soongsil University", col: 0, y: 90,  role: "B.Sc. Media Science",         period: "2003 – 2007",    url: "https://www.ssu.ac.kr/" },
  { id: "grad",  label: "KAIST",               col: 0, y: 124, role: "M.Sc./Ph.D Computer Science", period: "2007 – 2015",    url: "https://www.kaist.ac.kr/" },
  { id: "kaist", label: "KAIST",               col: 1, y: 150, role: "Postdoc Researcher",          period: "2015 – 2016",    url: "https://www.kaist.ac.kr/" },
  { id: "kriso", label: "KRISO",               col: 1, y: 180, role: "Postdoc Researcher",          period: "2016 – 2019",    url: "https://www.kriso.re.kr/" },
  { id: "dmc",   label: "DMC",                 col: 2, y: 210, role: "Senior SW developer",         period: "2019 – 2025",    url: "https://dmc.international/" },
  { id: "aiven", label: "AIVeNautics",         col: 3, y: 232, role: "Technical director",          period: "2025 – present", url: "https://www.aivenautics.com/" },
];

const CONNECTIONS = [
  { from: "univ",  to: "grad"  },
  { from: "kaist", to: "kriso" },
  { from: "grad",  to: "kaist" },
  { from: "kriso", to: "dmc"   },
  { from: "dmc",   to: "aiven" },
];

// ── Layout constants ─────────────────────────────────────────────────────────
const VW       = 1000;
const VH       = 280;   // desktop viewBox height
const COL_W = VW / 4;
const NODE_X_OFF = 44;
const COL_GAP = 5;
const R = 8;
const bgY = 46;
const bgH = VH - bgY - COL_GAP;

function CareerList() {
  return (
    <ol className="career-list">
      {PHASES.map((lines, i) => (
        <li key={lines[0]} className="career-phase career-game-region">
          <h3>{lines.join(" ")}</h3>
          {NODES.filter(node => node.col === i).map(node => (
            <a key={node.id} className="career-entry" href={node.url} target="_blank" rel="noreferrer">
              <span className="career-entry-name">{node.label}</span>
              <span className="career-entry-period">{node.period}</span>
              <span className="career-entry-role">{node.role}</span>
            </a>
          ))}
        </li>
      ))}
    </ol>
  );
}

function nodeX(col: number) { return col * COL_W + NODE_X_OFF; }
// SVG text scales with viewBox; compensate so apparent size stays fixed in CSS px.
// fs(targetPx) = targetPx / (containerW / VW)
function makeFsHelper(containerW: number) {
  const scale = containerW > 0 ? containerW / VW : 1;
  return (px: number) => px / scale;
}

export default function CareerTimeline() {
  const [hovered, setHovered]       = useState<string | null>(null);
  const [selected, setSelected]     = useState<string | null>(null);
  const sectionRef                  = useRef<HTMLElement>(null);
  const [containerW, setContainerW] = useState(1200);

  // Real-time width tracking via ResizeObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setContainerW(entry.contentRect.width)
    );
    ro.observe(el);
    setContainerW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);

  if (containerW < 800) {
    return (
      <section id="career" className="career" data-breakable ref={sectionRef}>
        <span className="career-eyebrow">Career:</span>
        <CareerList />
      </section>
    );
  }

  // Compensate SVG text scaling: keep font sizes fixed in CSS px
  const fs = makeFsHelper(containerW);

  const activeId   = hovered ?? selected;
  const activeNode = NODES.find((n) => n.id === activeId);

  const isConnHighlighted = (from: string, to: string) =>
    hovered === from || hovered === to || selected === from || selected === to;

  const nodeHandlers = (id: string) => ({
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
    onClick:      () => setSelected(selected === id ? null : id),
    style: { cursor: "pointer" } as CSSProperties,
  });

  return (
    <section id="career" className="career" data-breakable ref={sectionRef}>
      {/* ── Header ── */}
      <div className="career-head">
        <span className="career-eyebrow">Career: </span>
        <div className={`career-meta ${activeNode ? "is-visible" : ""}`}>
          {activeNode && (
            <>
              <a className="career-meta-name" href={activeNode.url} target="_blank" rel="noreferrer">
                {activeNode.label} →
              </a>
              <span className="career-meta-dot">·</span>
              <span className="career-meta-role">{activeNode.role}</span>
              <span className="career-meta-dot">·</span>
              <span className="career-meta-period">{activeNode.period}</span>
            </>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="career-svg"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Each background doubles as its game region. */}
        {PHASES.map((_, i) => (
          <rect
            key={`bg-d-${i}`}
            x={i * COL_W + COL_GAP}
            y={bgY}
            width={COL_W - COL_GAP * 2}
            height={bgH}
            rx={8}
            className="career-col-bg career-game-region"
          />
        ))}

        {/* Desktop column labels */}
        {PHASES.map((lines, i) => (
          <text
            key={`lbl-d-${i}`}
            textAnchor="middle"
            className="career-col-label"
            style={{ fontSize: fs(11) }}
          >
            {lines.map((line, j) => (
              <tspan key={j} x={i * COL_W + COL_W / 2} y={j === 0 ? 18 : 34}>
                {line}
              </tspan>
            ))}
          </text>
        ))}

        {/* Connections */}
        {CONNECTIONS.map(({ from, to }) => {
          const fNode = NODES.find((n) => n.id === from)!;
          const tNode = NODES.find((n) => n.id === to)!;
          const hi   = isConnHighlighted(from, to);
          const cls  = `career-conn${hi ? " is-active" : ""}`;
          const sameCol = fNode.col === tNode.col;

          if (sameCol) {
            const x = nodeX(fNode.col);
            return (
              <line
                key={`${from}-${to}`}
                x1={x} y1={fNode.y + R}
                x2={x} y2={tNode.y - R}
                className={cls}
              />
            );
          }

          // M x1,y1  V cornerY  H x2
          const x1      = nodeX(fNode.col);
          const y1      = fNode.y + R;
          const cornerY = tNode.y;
          const x2      = nodeX(tNode.col) - R;
          return (
            <path
              key={`${from}-${to}`}
              d={`M ${x1},${y1} V ${cornerY} H ${x2}`}
              fill="none"
              className={cls}
            />
          );
        })}

        {/* Nodes */}
        {NODES.map((node) => {
          const x        = nodeX(node.col);
          const y        = node.y;
          const isActive = hovered === node.id || selected === node.id;
          return (
            <g key={node.id} {...nodeHandlers(node.id)}>
              <circle cx={x} cy={y} r={R + 10} fill="transparent" />
              <circle cx={x} cy={y} r={R + 5}  className={`career-node-ring${isActive ? " is-visible" : ""}`} />
              <circle cx={x} cy={y} r={R}       className={`career-node-dot${isActive ? " is-active" : ""}`} />
              <text   x={x + R + 9} y={y + 4}  className={`career-node-label${isActive ? " is-active" : ""}`} style={{ fontSize: fs(13) }}>
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
