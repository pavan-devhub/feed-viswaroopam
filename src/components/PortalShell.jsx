/*
 * The portal frame shown after login (#app): top bar, side menu, Back button, breadcrumb,
 * title and view. Hidden until login. The V4 engine fills #who, #side, #crumb, #ttl and
 * #view, and runs the Back button (#back): it remembers every screen opened since login.
 */
export default function PortalShell() {
  return (
    <div id="app" hidden>
      <header className="top">
        <span className="logo">FEED</span>
        <div className="brand">
          <b id="bt">VISWAROOPAM</b>
          <small>FEED · V4</small>
        </div>
        <span className="sp"></span>
        <span className="demo">DEMO</span>
        <span id="who"></span>
        <button type="button" className="out" id="lo">
          Logout
        </button>
      </header>
      <div className="shell">
        <nav className="side" id="side" aria-label="Main menu"></nav>
        <main>
          <div className="pagenav">
            <button type="button" className="back" id="back" disabled>
              <span aria-hidden="true">←</span> Back
            </button>
            <nav className="crumb" id="crumb" aria-label="Breadcrumb"></nav>
          </div>
          <h1 id="ttl"></h1>
          <div id="view"></div>
        </main>
      </div>
    </div>
  );
}
