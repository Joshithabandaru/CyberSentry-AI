import { useMemo, useState } from 'react';
import { ShieldCheck, Search, History, BookOpen, Trash2, Download, AlertTriangle, Plus, Link, Mail, MessageSquare } from 'lucide-react';

const samples = {
  message: 'URGENT: Your bank account will be suspended today. Verify your details immediately at http://secure-bank-verify.example.com/login to avoid permanent blocking.',
  url: 'http://secure-bank-verify.example.com/login?verify=account',
  email: 'From: Bank Security <security-alerts@bank-verify.example.net>\\nSubject: Immediate action required\\n\\nYour account will be locked in 30 minutes. Confirm your password and card details using the link below.'
};

function assess(type, input) {
  const flags = [];
  const add = (severity, title, detail) => flags.push({ severity, title, detail });
  if (/urgent|immediately|suspended|blocked|expire|act now|within \\d+ minutes/i.test(input))
    add('High', 'Urgency or pressure language', 'The message creates time pressure or threatens account loss, a common social-engineering tactic.');
  if (/password|passcode|otp|one.time|verification code|card details|bank details|login|sign in/i.test(input))
    add('High', 'Sensitive information reference', 'It mentions credentials, verification codes, payment details or account sign-in. Never share these in response to unsolicited messages.');
  if (/bank|paypal|microsoft|google|amazon|delivery|tax|government|support|security team/i.test(input))
    add('Medium', 'Trusted organization reference', 'A familiar organization is mentioned. Verify the sender independently rather than trusting the displayed name.');
  const urls = input.match(/https?:\\/\\/[^\\s<>"']+/gi) || [];
  if (urls.length) add('Medium', 'Link included', 'A link is present. Its destination has not been visited; inspect the domain carefully.');
  if (/bit\\.ly|tinyurl\\.com|t\\.co|goo\\.gl|cutt\\.ly/i.test(input))
    add('Medium', 'Shortened URL pattern', 'A URL shortener can conceal the final destination. Avoid opening unexpected shortened links.');
  if (!flags.length) add('Low', 'No strong common red flags detected', 'Basic pattern checks found no common warning signs. This does not prove the content is safe.');
  const score = Math.min(98, 12 + flags.reduce((n, f) => n + (f.severity === 'High' ? 25 : f.severity === 'Medium' ? 13 : 3), 0));
  return {
    id: crypto.randomUUID(), type, input, score,
    riskLevel: score >= 65 ? 'High' : score >= 35 ? 'Medium' : 'Low',
    attackType: /password|otp|verification code/i.test(input) ? 'Possible credential phishing' : urls.length ? 'Suspicious link review' : 'Social-engineering review',
    summary: `This preliminary assessment found ${flags.length} potential indicator(s). Treat unexpected requests for credentials, payment or urgent action cautiously and verify them through a trusted channel.`,
    indicators: flags,
    recommendations: [
      'Do not click unexpected links or open attachments from an unverified sender.',
      'Visit the organization using a bookmark or address you type yourself.',
      'Never share passwords, one-time passcodes, recovery codes or full payment details in response to an unsolicited request.',
      'Report the message using your email or messaging provider’s built-in reporting feature.'
    ],
    createdAt: new Date().toISOString()
  };
}

export default function App() {
  const [page, setPage] = useState('Overview');
  const [kind, setKind] = useState('message');
  const [content, setContent] = useState('');
  const [result, setResult] = useState(null);
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cs-history') || '[]'));
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const save = next => { setItems(next); localStorage.setItem('cs-history', JSON.stringify(next)); };
  const filtered = useMemo(() => items.filter(x => (x.input + x.attackType).toLowerCase().includes(search.toLowerCase())), [items, search]);
  function analyze() {
    if (content.trim().length < 8) { setNotice('Enter at least 8 characters to analyze.'); return; }
    const report = assess(kind, content.trim());
    setResult(report); save([report, ...items]); setNotice('');
  }
  function exportReport() {
    if (!result) return;
    const text = ['CYBERSENTRY AI INVESTIGATION REPORT', `Risk: ${result.riskLevel} (${result.score}/100)`, `Type: ${result.attackType}`, '', 'SUBMITTED CONTENT', result.input, '', 'SUMMARY', result.summary, '', 'INDICATORS', ...result.indicators.map(x => `[${x.severity}] ${x.title}: ${x.detail}`), '', 'RECOMMENDATIONS', ...result.recommendations, '', 'Preliminary text-based indicators only; not a definitive malware verdict.'].join('\\n');
    const url = URL.createObjectURL(new Blob([text], {type:'text/plain'}));
    const a = document.createElement('a'); a.href = url; a.download = 'cybersentry-report.txt'; a.click(); URL.revokeObjectURL(url);
  }
  const nav = [{name:'Overview', icon:ShieldCheck},{name:'Investigate',icon:Search},{name:'History',icon:History},{name:'Learn',icon:BookOpen}];
  return <div className="shell">
    <aside className="sidebar"><div className="brand"><ShieldCheck/><div><b>CyberSentry <i>AI</i></b><small>THREAT AWARENESS</small></div></div>
      <label>WORKSPACE</label>{nav.map(n=><button key={n.name} className={'nav '+(page===n.name?'active':'')} onClick={()=>setPage(n.name)}><n.icon size={18}/>{n.name}{n.name==='History'&&<span>{items.length}</span>}</button>)}
      <div className="side-note">Student edition · Local demo workspace</div>
    </aside>
    <main><header><span>Workspace / <b>{page}</b></span><span className="status">● Ready</span></header><section className="content">
      {notice && <div className="notice"><AlertTriangle size={16}/>{notice}<button onClick={()=>setNotice('')}>×</button></div>}
      {page==='Overview' && <><div className="intro"><div><small>SECURITY OPERATIONS CENTER</small><h1>Good day, Analyst.</h1><p>Your AI-assisted command center for reviewing suspicious messages and links.</p></div><button className="primary" onClick={()=>{setPage('Investigate');setResult(null);setContent('')}}><Plus size={16}/> New investigation</button></div>
        <div className="hero"><small>INTELLIGENCE, MADE ACCESSIBLE</small><h2>See the threat.<br/><i>Understand the risk.</i></h2><p>Review suspicious links and messages, spot social-engineering signals, and turn confusing alerts into clear next steps.</p><button className="primary" onClick={()=>setPage('Investigate')}>Start an investigation →</button></div>
        <div className="stats"><article><small>Total investigations</small><b>{items.length}</b></article><article><small>High-risk findings</small><b>{items.filter(x=>x.riskLevel==='High').length}</b></article><article><small>Latest review</small><b>{items[0]?new Date(items[0].createdAt).toLocaleDateString():'—'}</b></article></div>
        <div className="panel"><h3>Recent investigations</h3>{items.slice(0,4).map(x=><div className="history-row" key={x.id}><span>{x.attackType}</span><em className={x.riskLevel.toLowerCase()}>{x.riskLevel}</em><small>{new Date(x.createdAt).toLocaleString()}</small></div>)}{!items.length&&<p className="muted">No investigations yet. Start by reviewing a suspicious message.</p>}</div></>}
      {page==='Investigate' && <><div className="intro"><div><small>THREAT REVIEW</small><h1>New investigation</h1><p>Paste the text or URL you want to assess.</p></div></div><div className="columns"><div className="panel"><h3>Submitted content</h3><div className="tabs">{[['message','Message',MessageSquare],['email','Email',Mail],['url','URL',Link]].map(([v,t,I])=><button className={kind===v?'chosen':''} onClick={()=>setKind(v)} key={v}><I size={15}/>{t}</button>)}</div><textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="Paste suspicious content here..."/><div className="actions"><button className="secondary" onClick={()=>setContent(samples[kind])}>Load sample</button><button className="primary" onClick={analyze}>Analyze content</button></div><p className="muted">Submitted URLs are analyzed as text and are not opened.</p></div>
        <div className="panel"><h3>Assessment</h3>{result?<><div className={'riskbox '+result.riskLevel.toLowerCase()}><b>{result.riskLevel} risk</b><strong>{result.score}/100</strong><small>{result.attackType}</small></div><p>{result.summary}</p><h4>Indicators</h4>{result.indicators.map((x,i)=><div className="finding" key={i}><em className={x.severity.toLowerCase()}>{x.severity}</em><div><b>{x.title}</b><p>{x.detail}</p></div></div>)}<h4>Recommendations</h4><ul>{result.recommendations.map(x=><li key={x}>{x}</li>)}</ul><button className="secondary" onClick={exportReport}><Download size={15}/> Export report</button></>:<p className="muted empty">Your assessment will appear here.</p>}</div></div></>}
      {page==='History' && <><div className="intro"><div><small>WORKSPACE RECORDS</small><h1>Investigation history</h1></div></div><div className="panel"><input className="search" placeholder="Search investigations..." value={search} onChange={e=>setSearch(e.target.value)}/>{filtered.map(x=><div className="history-row" key={x.id}><button className="history-link" onClick={()=>{setResult(x);setPage('Investigate')}}>{x.attackType}<small>{x.input.slice(0,100)}</small></button><em className={x.riskLevel.toLowerCase()}>{x.riskLevel}</em><button className="icon-btn" aria-label="Delete" onClick={()=>save(items.filter(y=>y.id!==x.id))}><Trash2 size={16}/></button></div>)}{!filtered.length&&<p className="muted">No matching investigations.</p>}</div></>}
      {page==='Learn' && <><div className="intro"><div><small>SECURITY BASICS</small><h1>Learn to spot common threats</h1><p>Simple habits that help protect your accounts and information.</p></div></div><div className="learn-grid">{[['Phishing','Unexpected messages may imitate trusted organizations to pressure you into clicking links or sharing information.','Verify the sender and use the official website or app.'],['Social engineering','Scammers use urgency, authority or emotional pressure to influence decisions.','Pause and confirm unusual requests through a separate trusted channel.'],['Suspicious links','Lookalike domains, shortened links and misspellings can hide the real destination.','Do not open unexpected links. Type the known official address yourself.'],['Credential theft','Attackers may try to capture passwords, recovery codes or authentication approvals.','Use unique passwords and multi-factor authentication.']].map(x=><article className="panel" key={x[0]}><h3>{x[0]}</h3><p>{x[1]}</p><b>Safer action</b><p>{x[2]}</p></article>)}</div></>}
      <footer>© 2026 CyberSentry AI · Student startup MVP · Preliminary indicators only</footer>
    </section></main>
  </div>;
}
