type SectionBarProps = {
  mark: string;
  title: string;
  subtitle: string;
};

export default function SectionBar({ mark, title, subtitle }: SectionBarProps) {
  return (
    <div className="e2e-bar" data-breakable>
      <span className="header-mark" aria-hidden="true">{mark}</span>
      <h2 className="header-name">{title}</h2>
      <span className="header-meta">· {subtitle}</span>
    </div>
  );
}
