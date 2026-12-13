import { useEffect } from 'react';
import SectionBar from './SectionBar';
import BlogPosts from './BlogPosts';
import ArchiveLinks from './ArchiveLinks';
import { Waterfront, Lake } from './PersonalArt';
import '../styles/personal.css';

const requested = new URLSearchParams(window.location.search).get('layout');
const layout = requested === 'index' || requested === 'journal' ? requested : 'postcards';

export default function PersonalSections() {
  useEffect(() => {
    // The responsive career timeline above changes height after its first measurement.
    if (location.hash !== '#notes-and-essays') return;
    const frame = requestAnimationFrame(() => document.getElementById('notes-and-essays')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`personal personal-${layout}`} id="notes-and-essays">
      <SectionBar mark="n&e" title="Notes &amp; Essays" subtitle="Everyday life and technology" />
      <section className="personal-group">
        <div className="personal-story writing" data-breakable>
          <div className="personal-copy">
            <p>I spent six years in Denmark and turned those years into a collection of essays. Back in Korea, I write about everyday life and technology in Korean.</p>
          </div>
          <Waterfront />
        </div>
        <BlogPosts featured={layout === 'postcards'} />
      </section>
      <section className="personal-group">
        <div className="personal-story off-duty" id="away-from-the-keyboard" data-breakable>
          <div className="personal-copy">
            <h2>Away from the Keyboard</h2>
            <p>On a good weekend, I’m <a href="https://jinkijung.github.io/kacc-webpage/" target="_blank" rel="noreferrer">paddling a canoe</a> or sitting somewhere quiet, watching birds. I also love old games, books, travel, cooking, and a good dad joke. Or a terrible one.</p>
          </div>
          <Lake />
        </div>
        <ArchiveLinks />
      </section>
    </div>
  );
}
