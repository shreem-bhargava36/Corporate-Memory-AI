import { useEffect, useState } from 'react';
import { Activity, ArrowRight, Archive, BrainCircuit, BriefcaseBusiness, Check, Download, FileSearch, GitBranch, Lightbulb, LockKeyhole, MessageSquareText, Network, ShieldCheck, Sparkles } from 'lucide-react';

const APP_URL = import.meta.env.VITE_APP_URL || '/';

const features = [
  { icon: FileSearch, title: 'Search company knowledge', copy: 'Ask questions in plain language and trace answers to the records that support them.' },
  { icon: Archive, title: 'Knowledge vault', copy: 'Upload and organize PDF, DOCX, TXT, and Markdown records with ownership and access settings.' },
  { icon: BriefcaseBusiness, title: 'Projects & memory', copy: 'Keep objectives, decisions, challenges, outcomes, and lessons beside each project.' },
  { icon: MessageSquareText, title: 'AI knowledge assistant', copy: 'Get evidence-grounded answers, follow up, and see the source excerpts used.' },
  { icon: Network, title: 'Knowledge graph', copy: 'Explore the links between stored projects and their related documents.' },
  { icon: Lightbulb, title: 'Intelligence & insights', copy: 'Find recurring themes and metadata gaps from accessible stored documents.' },
  { icon: Activity, title: 'Activity & audit logs', copy: 'Administrators can review recorded sign-ins, uploads, project changes, and AI queries.' },
  { icon: ShieldCheck, title: 'Privacy controls', copy: 'Hashed passwords, signed sessions, role checks, and workspace/private document access are implemented.' },
];

export default function GetAppPage() {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as any).standalone);
    const onBeforeInstall = (event: any) => { event.preventDefault(); setInstallPrompt(event); };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); setShowInstructions(false); };
    setInstalled(isStandalone());
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    window.addEventListener('beforeinstallprompt', onBeforeInstall as EventListener);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onBeforeInstall as EventListener); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  async function install() {
    if (installed) return;
    if (installPrompt) {
      await installPrompt.prompt();
      const result = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (result?.outcome === 'accepted') setInstalled(true);
    }
    setShowInstructions(true);
  }

  return <div className="getapp-page">
    <header className="getapp-nav">
      <a className="getapp-brand" href="/get-app" aria-label="Corporate Memory AI home"><span className="getapp-brand-mark"><BrainCircuit size={20}/></span><span><b>Corporate Memory AI</b><small>ORGANIZATIONAL KNOWLEDGE, CONNECTED</small></span></a>
      <div className="getapp-nav-actions"><a className="getapp-link" href="#features">Explore features</a><a className="getapp-nav-cta" href={APP_URL}>Launch app <ArrowRight size={15}/></a></div>
    </header>

    <main>
      <section className="getapp-hero">
        <div className="getapp-hero-copy">
          <div className="getapp-kicker"><span className="kicker-dot"/> COMPANY MEMORY · BUILT TO BE SEARCHED</div>
          <h1>Every decision has a history.<br/><em>Make it easy to find.</em></h1>
          <p>Corporate Memory AI brings project records, documents, and lessons into one searchable workspace, then answers with the evidence behind it.</p>
          <div className="getapp-hero-actions"><a className="getapp-primary" href={APP_URL}>Launch app <ArrowRight size={16}/></a><a className="getapp-secondary" href={APP_URL}>Get started</a></div>
          <div className="getapp-trustline"><span><Check size={13}/> Source-linked answers</span><span><Check size={13}/> Private document access</span><span><Check size={13}/> Works in your browser</span></div>
        </div>
        <div className="product-preview" aria-label="Illustrative product preview">
          <div className="preview-top"><div className="preview-dots"><i/><i/><i/></div><span>ILLUSTRATIVE PRODUCT PREVIEW</span><span className="preview-live"><i/> KNOWLEDGE WORKSPACE</span></div>
          <div className="preview-app">
            <aside className="preview-sidebar"><div className="preview-logo"><BrainCircuit size={16}/></div><span className="preview-active"><Archive size={13}/></span><span><BriefcaseBusiness size={13}/></span><span><Network size={13}/></span><span><Activity size={13}/></span><div className="preview-avatar">CM</div></aside>
            <div className="preview-content"><div className="preview-heading"><div><small>KNOWLEDGE ASSISTANT</small><h2>Ask your company memory</h2></div><span className="preview-mode">GROUNDED MODE</span></div>
              <div className="preview-question"><span>What should we learn from the last AI pilot?</span><span className="preview-send"><ArrowRight size={13}/></span></div>
              <div className="preview-answer"><div className="preview-answer-icon"><Sparkles size={14}/></div><div><b>Answer based on retrieved records</b><p>Reviewers struggled to trace answers back to precise policy passages. The retrospective recommends a shared evaluation set and clearer source ownership before expanding access.</p><div className="preview-citations"><span><FileSearch size={11}/> Pilot retrospective · excerpt</span><span><FileSearch size={11}/> Evaluation notes · excerpt</span></div></div></div>
              <div className="preview-bottom"><span>Retrieved evidence is shown with each answer.</span><span><LockKeyhole size={11}/> Workspace access checked</span></div>
            </div>
          </div>
          <div className="preview-caption"><span>01 / COMPANY KNOWLEDGE</span><span>Answers stay connected to their sources.</span></div>
        </div>
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
      </section>

      <section className="getapp-strip"><span>ONE WORKSPACE FOR</span><b>Documents</b><i/><b>Projects</b><i/><b>Decisions</b><i/><b>Lessons learned</b><i/><b>AI answers</b></section>

      <section className="getapp-features" id="features">
        <div className="section-intro"><div className="getapp-kicker">A SHARED MEMORY, NOT ANOTHER SILO</div><h2>Knowledge that moves<br/>with the work.</h2><p>Bring scattered records together, preserve why decisions were made, and help teams build on what they already know.</p></div>
        <div className="feature-grid">{features.map(({icon:Icon,title,copy},index)=><article className="feature-card" key={title}><div className="feature-card-top"><span className="feature-icon"><Icon size={18}/></span><span className="feature-number">0{index+1}</span></div><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="getapp-security"><div className="security-mark"><ShieldCheck size={23}/></div><div><div className="getapp-kicker">SECURITY & PRIVACY</div><h2>Controls are real.<br/>Claims stay measured.</h2><p>The app uses PBKDF2 password hashing, signed 12-hour bearer sessions, Admin/Employee role checks, user-scoped chat history, and workspace/private document permissions. Gemini keys remain on the backend.</p><p className="security-limit">This portfolio build has not had an independent security review. It does not yet provide full tenant isolation, malware scanning, or configured encryption at rest. Avoid confidential production data.</p></div><div className="security-checks"><span><Check size={14}/> Passwords are hashed</span><span><Check size={14}/> Role-protected endpoints</span><span><Check size={14}/> Private documents are access-checked</span><span><Check size={14}/> API keys are not shipped to the browser</span></div></section>

      <section className="getapp-install"><div className="install-copy"><div className="getapp-kicker">TAKE IT WITH YOU</div><h2>Use it like an app.<br/><em>Install it from your browser.</em></h2><p>Corporate Memory AI is a Progressive Web App. Install it on supported devices for a standalone window and home-screen icon. No APK or Windows installer is provided.</p><div className="install-actions"><button className="getapp-primary" onClick={install} disabled={installed}><Download size={16}/>{installed?'App installed':installPrompt?'Install app':'Install options'}</button><a className="getapp-secondary" href={APP_URL}>Open in browser</a></div>{showInstructions&&<div className="install-guide" role="status">{installed?<><b>Corporate Memory AI is installed.</b><span>Open it from your device’s apps or home screen.</span></>:ios?<><b>Install on iPhone or iPad</b><span>Open this page in Safari, tap Share, then choose “Add to Home Screen”.</span></>:<><b>Install from your browser</b><span>Use your browser’s menu and choose “Install app” or “Add to Home Screen”. The option appears when your browser supports PWA installation.</span></>}</div>}</div><div className="install-device"><div className="device-frame"><div className="device-notch"/><div className="device-screen"><div className="device-brand"><span><BrainCircuit size={15}/></span><b>Memory, at hand.</b></div><div className="device-mini-card"><small>PROJECT MEMORY</small><b>Decisions, lessons, outcomes</b><span>Connected to source records</span></div><div className="device-mini-card device-highlight"><small>AI KNOWLEDGE ASSISTANT</small><b>Search beyond folders.</b><span>Follow every answer back to evidence.</span></div><div className="device-nav"><span/><span/><span/><span/></div></div></div><div className="install-note"><Sparkles size={14}/><span>One installable experience<br/><b>Desktop · Android · iPhone/iPad</b></span></div></div></section>

      <section className="getapp-final"><div className="final-icon"><BrainCircuit size={22}/></div><div><div className="getapp-kicker">YOUR TEAM’S MEMORY STARTS HERE</div><h2>Bring the next question<br/>back to what you already know.</h2></div><a className="getapp-primary" href={APP_URL}>Launch Corporate Memory AI <ArrowRight size={16}/></a></section>
    </main>
    <footer className="getapp-footer"><a className="getapp-brand" href="/get-app"><span className="getapp-brand-mark"><BrainCircuit size={18}/></span><span><b>Corporate Memory AI</b><small>PROJECT MEMORY, MADE USEFUL</small></span></a><span>Evidence-grounded knowledge for teams.</span><a href={APP_URL}>Launch workspace <ArrowRight size={13}/></a></footer>
  </div>;
}
