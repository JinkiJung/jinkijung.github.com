import { PAGE_ARCHIVES } from '../main';

export default function ArchiveLinks() {
  return (
    <section id="previous-versions" data-breakable>
      <h3>Previous versions of my personal website</h3>
      <div className="version-list">
        {PAGE_ARCHIVES.map(item => (
          <a key={item.years} href={item.url} target="_blank" rel="noreferrer">
            {item.years}<span className="external" aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
