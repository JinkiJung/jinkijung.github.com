const build = new Date(__BUILD_TIME__);
const kst = { timeZone: 'Asia/Seoul' };
const date = build.toLocaleDateString('sv-SE', kst).replace(/-/g, '.');
const time = build.toLocaleTimeString('en-GB', { ...kst, hour: '2-digit', minute: '2-digit' });

export default function VisitorLog() {
  return (
    <footer className="footer" data-breakable>
      <div className="footer-bottom">
        <span>© {date.slice(0, 4)} jinki jung</span>
        <time dateTime={__BUILD_TIME__}>last build · {date} · {time} kst</time>
      </div>
    </footer>
  );
}
