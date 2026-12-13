import { useState, useEffect } from 'react';
import type { Work } from '../data';

const blog = 'https://jinkijung.tistory.com/';

// The RSS snapshot can end mid-sentence. Finish the longer preview cleanly.
function preview(text: string) {
  if (!text.endsWith('…')) return text;
  const complete = text.match(/^.*[.!?](?=\s|…)/u)?.[0];
  return complete && complete.length >= 40 ? complete : text;
}

export default function BlogPosts({featured}: {featured:boolean}) {
  const [posts, setPosts] = useState<Work[] | null>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/posts.json', {signal:controller.signal})
      .then(res => res.ok ? res.json() : [])
      .then(data => setPosts(Array.isArray(data) ? data : []))
      .catch(() => { if (!controller.signal.aborted) setPosts([]); });
    return () => controller.abort();
  }, []);

  const count = posts?.length ?? 0;
  const entry = (post:Work) => (
    <a className="post-entry" href={`https://${post.repo}`} target="_blank" rel="noreferrer" key={post.id}>
      <span className="post-date">{post.period}</span>
      <span lang="ko" className="post-text">
        <strong>{post.title}</strong>
        {post.summary && <span className="post-summary">{featured ? preview(post.summary) : post.summary}</span>}
      </span>
      <span className="external" aria-hidden="true">↗</span>
    </a>
  );
  return (
    <section id="recent-posts" data-breakable>
      <header className="personal-heading">
        <h3>Recent Posts</h3>
        <a href={blog} target="_blank" rel="noreferrer">All posts ↗</a>
      </header>
      {!posts ? <p role="status">Loading posts…</p> : !count ? <a href={blog}>Read my blog in Korean ↗</a> :
        featured ? <>
          <div className="post-deck" aria-live="polite">
            {posts.map((post,i) => (
              <div key={post.id} style={{ visibility: i === current ? 'visible' : 'hidden' }}>
                {entry(post)}
              </div>
            ))}
          </div>
          {count > 1 && <nav className="post-steps" aria-label="Browse recent posts">
            <button aria-label="Previous post" onClick={() => setCurrent((current+count-1)%count)}>←</button>
            {posts.map((post,i) => <button key={post.id} aria-label={post.title} aria-pressed={i===current} onClick={()=>setCurrent(i)}>{i+1}</button>)}
            <button aria-label="Next post" onClick={() => setCurrent((current+1)%count)}>→</button>
          </nav>}
        </> : posts.map(entry)}
    </section>
  );
}
