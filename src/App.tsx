import { useEffect, useState } from "react";
import { Github, Linkedin, Mail, Phone, Sun, Moon, Menu, X, ArrowUpRight, Copy, Check, FileText, Download } from "lucide-react";
import { projects, metrics, skills, type Project } from "./data";
import { parseHash, type Route } from "./routing";

const nav = [["about", "About"], ["build", "What I Build"], ["projects", "Projects"], ["numbers", "Engineering by the Numbers"], ["skills", "Skills"], ["journey", "Journey"], ["education", "Education"], ["contact", "Contact"]] as const;
const legalPages = ["privacy", "terms", "cookies"] as const;

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem("theme", theme); } catch { /* ignore */ } }, [theme]);
  return [theme, () => setTheme(theme === "dark" ? "light" : "dark")] as const;
}

function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="project">
      <div className="project-head">
        <h3>{p.name}</h3>
        <div className="project-links">
          <a href={p.repo} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} /></a>
          {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Live <ArrowUpRight size={14} /></a>}
        </div>
      </div>
      <p className="tagline">{p.tagline}</p>
      <p className="stack">{p.stack.join("  ·  ")}</p>
      <button className="toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide case study" : "Read case study"}</button>
      {open && (
        <div className="case">
          <h4>Problem</h4><p>{p.problem}</p>
          <h4>Solution</h4><p>{p.solution}</p>
          <h4>My contribution</h4><p>{p.contribution}</p>
          <h4>Architecture</h4><p>{p.architecture}</p>
          <h4>Engineering highlights</h4>
          <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <h4>Security</h4><p>{p.security}</p>
          <h4>Testing</h4><p>{p.testing}</p>
          <h4>Deployment</h4><p>{p.deployment}</p>
        </div>
      )}
    </article>
  );
}

function Legal({ page }: { page: string }) {
  const common = "This is a personal portfolio website. It sells no products or services, so there is no refund policy and no commercial transaction of any kind.";
  if (page === "privacy") return (<main className="legal"><h1>Privacy Policy</h1><p>{common}</p><p>The site itself collects no personal information, sets no analytics or advertising trackers, and has no contact form. The only browser storage used is your light or dark theme preference in local storage, which never leaves your device.</p><p>If you email or call using the contact links, the information you choose to share is used only to respond to you. GitHub Pages, the hosting provider, may log standard request data such as IP addresses under its own privacy policy.</p><p>To ask about or request deletion of any information you have sent, email eswarbabuettaligalla@gmail.com.</p><p><a href="#/">Back to portfolio</a></p></main>);
  if (page === "terms") return (<main className="legal"><h1>Terms and Conditions</h1><p>{common}</p><p>Content on this site describes personal engineering projects for recruitment and collaboration purposes. Project descriptions are accurate to the best of my knowledge and link to source repositories for verification. External links lead to third-party sites governed by their own terms.</p><p><a href="#/">Back to portfolio</a></p></main>);
  return (<main className="legal"><h1>Cookie Policy</h1><p>This site sets no cookies. It stores one local storage value, your theme preference, on your own device. Because there are no cookies and no non-essential tracking, no consent banner is required or shown.</p><p><a href="#/">Back to portfolio</a></p></main>);
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const sectionIds = nav.map(([id]) => id);
  const [route, setRoute] = useState<Route>(() => parseHash(location.hash, sectionIds, legalPages));
  const [active, setActive] = useState(route.kind === "home" && route.section ? route.section : "about");
  useEffect(() => {
    const onHash = () => setRoute(parseHash(location.hash, sectionIds, legalPages));
    addEventListener("hashchange", onHash);
    addEventListener("popstate", onHash);
    return () => { removeEventListener("hashchange", onHash); removeEventListener("popstate", onHash); };
    // sectionIds is derived from the constant nav list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (route.kind !== "home") return;
    // Scroll to the target section. Needed on first load with a section
    // hash and when returning from a legal page, where the section was
    // not in the DOM when the browser processed the anchor.
    if (route.section) {
      setActive(route.section);
      const el = document.getElementById(route.section);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    } else if (location.hash === "#/") {
      scrollTo({ top: 0 });
    }
    const obs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-40% 0px -55% 0px" });
    nav.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [route]);
  const goToSection = (e: React.MouseEvent, id: string) => {
    // Let modified clicks (new tab/window) use the real href.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMenu(false);
    setActive(id);
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
    // Wait a frame so the mobile menu closing does not shift the target.
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  if (route.kind === "legal") return <Legal page={route.page} />;
  if (route.kind === "not-found") return (<main className="legal"><h1>Page not found</h1><p>The page you requested does not exist.</p><p><a href="#/">Back to portfolio</a></p></main>);
  const copyEmail = async () => { try { await navigator.clipboard.writeText("eswarbabuettaligalla@gmail.com"); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ } };
  return (
    <div className="layout">
      <header className="mobile-bar">
        <a href="#about" className="wordmark" onClick={(e) => goToSection(e, "about")}>Eswar Babu Ettaligalla</a>
        <button aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </header>
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <div>
          <img className="profile-photo" src="/profile.jpg" alt="Portrait of Eswar Babu Ettaligalla" width="112" height="123" />
          <h1>Eswar Babu<br />Ettaligalla</h1>
          <p className="role">Software Engineer and AI Developer</p>
          <p className="intro">Building intelligent software systems. Computer Science undergraduate at IIIT Sri City, expected graduation 2027.</p>
          <nav aria-label="Sections">
            {nav.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? "active" : ""} aria-current={active === id ? "true" : undefined} onClick={(e) => goToSection(e, id)}>{label}</a>)}
          </nav>
        </div>
        <div className="side-foot">
          <button className="theme-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light" : "Dark"} theme</button>
          <div className="resume-actions">
            <a className="resume-btn" href="/Eswar_Babu_Ettaligalla_Resume.pdf" target="_blank" rel="noopener noreferrer"><FileText size={15} /> View Resume</a>
            <a className="resume-btn" href="/Eswar_Babu_Ettaligalla_Resume.pdf" download="Eswar_Babu_Ettaligalla_Resume.pdf"><Download size={15} /> Download Resume</a>
          </div>
          <div className="socials">
            <a href="https://github.com/EswarbabuEttaligalla" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github /></a>
            <a href="https://www.linkedin.com/in/eswar-babu-ettaligalla-646452384/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin /></a>
            <a href="mailto:eswarbabuettaligalla@gmail.com" aria-label="Email"><Mail /></a>
            <a href="tel:+919063980608" aria-label="Phone"><Phone /></a>
          </div>
        </div>
      </aside>
      <main className="content">
        <section id="about">
          <h2>About</h2>
          <p>I am a B.Tech Computer Science and Engineering student at the Indian Institute of Information Technology, Sri City. I build AI-powered applications, backend systems and full-stack products, focusing on turning complex technical problems into reliable software.</p>
          <p>My project work spans intelligent retrieval, agentic workflows, secure APIs and deployed web platforms. I care about the parts of engineering that are easy to skip: authentication and tenant isolation, deterministic logic where scores must be explainable, automated tests, CI pipelines, honest documentation and deployment on real infrastructure.</p>
          <p>I am looking for software engineering internships, particularly at Microsoft, and other opportunities where strong systems engineering matters.</p>
        </section>
        <section id="build">
          <h2>What I Build</h2>
          <div className="build-grid">
            <div><h3>AI-powered applications</h3><p>Agentic workflows, career guidance and code review systems built with LangGraph and FastAPI, with deterministic guardrails around model output.</p></div>
            <div><h3>Intelligent retrieval and RAG</h3><p>Hybrid dense and lexical retrieval, reranking, citation validation and owner-scoped document question answering.</p></div>
            <div><h3>Backend and secure systems</h3><p>REST APIs with RBAC, tenant isolation, rotating refresh tokens, rate limiting and audited security controls.</p></div>
            <div><h3>Full-stack web applications</h3><p>React and TypeScript frontends connected to tested backends, deployed through GitHub Actions to Vercel, Render, AWS and GitHub Pages.</p></div>
          </div>
        </section>
        <section id="projects">
          <h2>Featured Projects</h2>
          {projects.filter((p) => p.featured).map((p) => <ProjectCard key={p.name} p={p} />)}
          <h2 className="sub">More Projects</h2>
          {projects.filter((p) => !p.featured).map((p) => <ProjectCard key={p.name} p={p} />)}
          <p className="note">Collaborative repositories are attributed accurately on GitHub and are not presented here as individual work.</p>
        </section>
        <section id="numbers">
          <h2>Engineering by the Numbers</h2>
          <div className="metrics">{metrics.map(([n, d]) => <div key={d} className="metric"><span>{n}</span><p>{d}</p></div>)}</div>
          <p className="note">Every figure comes from repository code, CI results or the portfolio audit. Historical numbers from older documents were re-verified before use.</p>
        </section>
        <section id="skills">
          <h2>Technical Skills</h2>
          {skills.map(([cat, items]) => <div key={cat} className="skill-row"><h3>{cat}</h3><p>{items.join(", ")}</p></div>)}
        </section>
        <section id="journey">
          <h2>Engineering Journey</h2>
          <div className="timeline">
            <div><span>2023 to 2027</span><p>B.Tech Computer Science and Engineering at IIIT Sri City, with project work in retrieval systems, security and full-stack development.</p></div>
            <div><span>Research</span><p>Implemented a published ECC authentication protocol for wireless medical sensor networks and studied hybrid cryptographic approaches.</p></div>
            <div><span>AI systems</span><p>Built RAG pipelines from first principles, then agentic systems with corrective retrieval, graph data and tool use.</p></div>
            <div><span>Production engineering</span><p>Shipped SkillBridge AI to production with CI, migrations, security audits, remediation and a prepared student pilot.</p></div>
          </div>
        </section>
        <section id="education">
          <h2>Education</h2>
          <p><strong>Indian Institute of Information Technology, Sri City</strong>, Andhra Pradesh, India.</p>
          <p>B.Tech in Computer Science and Engineering, August 2023 to expected graduation 2027.</p>
          <p>GitHub: <a href="https://github.com/EswarbabuEttaligalla" target="_blank" rel="noopener noreferrer">github.com/EswarbabuEttaligalla</a>. LeetCode: <a href="https://leetcode.com/u/eswarbabue/" target="_blank" rel="noopener noreferrer">leetcode.com/u/eswarbabue</a>.</p>
        </section>
        <section id="contact">
          <h2>Contact</h2>
          <p>The fastest way to reach me is email. I am open to software engineering internships and collaboration on intelligent systems.</p>
          <ul className="contact-list">
            <li><Mail size={16} /> <a href="mailto:eswarbabuettaligalla@gmail.com">eswarbabuettaligalla@gmail.com</a> <button className="copy" onClick={copyEmail} aria-label="Copy email address">{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}</button></li>
            <li><Phone size={16} /> <a href="tel:+919063980608">+91 9063980608</a></li>
            <li><Linkedin size={16} /> <a href="https://www.linkedin.com/in/eswar-babu-ettaligalla-646452384/" target="_blank" rel="noopener noreferrer">LinkedIn profile</a></li>
            <li><Github size={16} /> <a href="https://github.com/EswarbabuEttaligalla" target="_blank" rel="noopener noreferrer">GitHub profile</a></li>
          </ul>
        </section>
        <footer>
          <p>© {new Date().getFullYear()} Eswar Babu Ettaligalla. Built with React, TypeScript and Vite. Hosted on GitHub Pages.</p>
          <p><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms</a> · <a href="#/cookies">Cookie Policy</a></p>
        </footer>
      </main>
    </div>
  );
}
