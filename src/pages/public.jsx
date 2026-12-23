import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Check, ClipboardList, Factory, Gauge, ShieldCheck } from "lucide-react";
import { Brand, Button } from "../components/ui.jsx";
import { asset } from "../lib/api.js";

function PublicHeader({ user }) {
  return (
    <header className="public-header wrap">
      <Brand dark />
      <nav>
        <a href="#how">How it works</a>
        <a href="#capabilities">Capabilities</a>
        <a href="#about">About</a>
      </nav>
      <div className="header-actions">
        {user ? (
          <Link
            className="button button-primary"
            to={user.role === "maker" ? "/maker-dashboard" : "/dashboard"}
          >
            Open workspace <ArrowRight size={16} />
          </Link>
        ) : (
          <>
            <Link className="login-link" to="/login">
              Log in
            </Link>
            <Link className="button button-primary" to="/signup">
              Get started <ArrowRight size={16} />
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

function Home({ user }) {
  return (
    <>
      <PublicHeader user={user} />
      <main>
        <section className="hero-machining">
          <img
            className="machining-backdrop"
            src={asset("modern-cnc-shop.png")}
            alt="Modern industrial CNC machine shop"
          />
          <div className="machine-shade" />
          <div className="technical-overlay" aria-hidden="true" />
          <div className="hero-machining-inner wrap">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              THE MANUFACTURING NETWORK
            </div>
            <h1>
              Precision.
              <br />
              <em>Made possible.</em>
            </h1>
            <p className="hero-lede">
              Bring your manufacturing brief to life with the right partners,
              clear quotations and one connected workspace.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to={
                  user
                    ? user.role === "maker"
                      ? "/maker-dashboard"
                      : "/dashboard/projects/new"
                    : "/signup"
                }
              >
                Post a project <ArrowRight size={17} />
              </Link>
              <a className="text-action" href="#how">
                Discover MachMate <ArrowDown size={16} />
              </a>
            </div>
            <div className="trust-row">
              <div className="avatar-stack">
                <b>R</b>
                <b>M</b>
                <b>A</b>
                <b>+</b>
              </div>
              <span>
                Built for buyers and makers
                <br />
                <strong>working better together</strong>
              </span>
            </div>
          </div>
          <div className="hero-spec">
            <span>SHOP FLOOR / 01</span>
            <b>
              DESIGNED TO MAKE
              <br />
              BETTER CONNECTIONS
            </b>
            <i>⌀ 24.00&nbsp;&nbsp; ±0.02</i>
          </div>
        </section>
        <section className="logo-strip">
          <div className="wrap strip-inner">
            <span>MADE FOR THE PEOPLE BEHIND</span>
            <b>PRECISION PARTS</b>
            <i />
            <b>BETTER SUPPLY CHAINS</b>
            <i />
            <b>REAL ENGINEERING</b>
          </div>
        </section>
        <section className="section wrap" id="capabilities">
          <div className="section-heading">
            <div>
              <div className="eyebrow">ONE PLACE TO MOVE WORK FORWARD</div>
              <h2>
                Less chasing.
                <br />
                <em>More making.</em>
              </h2>
            </div>
            <p>
              MachMate brings project briefs, supplier responses and decisions
              into one clear view.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card feature-dark">
              <div className="feature-top">
                <span>01 / FOR BUYERS</span>
                <ClipboardList />
              </div>
              <h3>
                Turn a requirement
                <br />
                into real options.
              </h3>
              <p>
                Share a project once. Review clear quotations from makers and
                choose the right fit for your timeline and budget.
              </p>
              <Link
                to={
                  user
                    ? user.role === "maker"
                      ? "/maker-dashboard"
                      : "/dashboard/projects/new"
                    : "/signup"
                }
              >
                Start a project <ArrowRight size={15} />
              </Link>
              <div className="mini-project">
                <span className="mini-label">ACTIVE PROJECT</span>
                <b>Aluminium housing · CNC</b>
                <div className="mini-progress">
                  <span />
                </div>
                <small>3 partner responses</small>
              </div>
            </article>
            <article className="feature-card feature-cream">
              <div className="feature-top">
                <span>02 / FOR MAKERS</span>
                <Factory />
              </div>
              <h3>
                Find work that fits
                <br />
                your capability.
              </h3>
              <p>
                Discover live opportunities, understand what buyers need and
                send thoughtful quotations from one workspace.
              </p>
              <Link to={user?.role === "maker" ? "/maker-dashboard" : user ? "/dashboard" : "/signup"}>
                {user?.role === "buyer" ? "Open your workspace" : "Explore maker tools"} <ArrowRight size={15} />
              </Link>
              <div className="maker-chip">
                <span className="chip-icon">
                  <Gauge size={17} />
                </span>
                <span>
                  <b>Built around your shop</b>
                  <small>Capability-first opportunities</small>
                </span>
                <ArrowRight size={16} />
              </div>
            </article>
            <article className="feature-card feature-blue">
              <div className="feature-top">
                <span>03 / BUILT TO BE CLEAR</span>
                <ShieldCheck />
              </div>
              <h3>
                Know what happens
                <br />
                at every step.
              </h3>
              <p>
                Keep project details, responses, updates and next steps together
                without losing the thread.
              </p>
              <Link to="#how">
                See the process <ArrowRight size={15} />
              </Link>
              <div className="steps-mini">
                <span>
                  <Check size={13} />
                </span>
                <span>
                  <Check size={13} />
                </span>
                <span>03</span>
                <small>
                  Brief&nbsp;&nbsp; → &nbsp;&nbsp;Quotes&nbsp;&nbsp; →
                  &nbsp;&nbsp;Decision
                </small>
              </div>
            </article>
          </div>
        </section>
        <section className="process-band" id="how">
          <div className="wrap process-inner">
            <div>
              <div className="eyebrow">A GOOD PROCESS, MADE SIMPLE</div>
              <h2>
                From brief to
                <br />
                <em>better outcomes.</em>
              </h2>
              <p>
                Everything you need to move a manufacturing project forward,
                thoughtfully organized.
              </p>
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="button button-light"
              >
                Get started <ArrowRight size={16} />
              </Link>
            </div>
            <div className="process-list">
              <div>
                <span>01</span>
                <div>
                  <b>Share the brief</b>
                  <small>Describe the work, timeline and budget.</small>
                </div>
                <ArrowRight />
              </div>
              <div>
                <span>02</span>
                <div>
                  <b>Compare responses</b>
                  <small>Get quotations from capable makers.</small>
                </div>
                <ArrowRight />
              </div>
              <div>
                <span>03</span>
                <div>
                  <b>Choose your partner</b>
                  <small>Make the next step with confidence.</small>
                </div>
                <ArrowRight />
              </div>
            </div>
          </div>
        </section>
        <section className="cta-section wrap" id="about">
          <div className="cta-panel">
            <div>
              <div className="eyebrow">MAKE THE NEXT CONNECTION</div>
              <h2>
                Good work deserves
                <br />a good <em>match.</em>
              </h2>
              <p>Join a network built to help manufacturing move forward.</p>
            </div>
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="button button-primary button-large"
            >
              Join MachMate <ArrowRight size={17} />
            </Link>
            <div className="cta-watermark">M</div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-main">
        <div>
          <Brand dark />
          <p>
            Helping great manufacturing work
            <br />
            find the right people to make it.
          </p>
        </div>
        <div>
          <b>EXPLORE</b>
          <Link to="/signup">Get started</Link>
          <Link to="/login">Log in</Link>
          <a href="/#how">How it works</a>
        </div>
        <div>
          <b>INFORMATION</b>
          <Link to="/contact">Contact</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
        <div>
          <b>POLICIES</b>
          <Link to="/shipping">Shipping policy</Link>
          <Link to="/cancellation">Cancellation & refunds</Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} MachMate. Built for better making.
        </span>
        <span>
          Made for manufacturing in India <span className="flag">✦</span>
        </span>
        <span className="footer-credit">
          Crafted &amp; Engineered By{" "}
          <a
            href="https://nishitkumawat.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nishit Kumawat
          </a>
        </span>
      </div>
    </footer>
  );
}

export { PublicHeader, Home, Footer };
