
const routes = [["/","Home"],["/articles","Articles"],["/commerce","Commerce"],["/videos","Videos"],["/updates","Updates"],["/services","Services"],["/about","About"]];
const sources = [["GST Portal","https://www.gst.gov.in/"],["CBIC Tax Information Portal","https://taxinformation.cbic.gov.in/"],["Income Tax Department","https://www.incometax.gov.in/"],["Ministry of Corporate Affairs","https://www.mca.gov.in/"],["Reserve Bank of India","https://www.rbi.org.in/"],["ICAI","https://www.icai.org/"],["The Economic Times","https://economictimes.indiatimes.com/"],["Business Standard","https://www.business-standard.com/"],["ICAI Journal","https://www.icai.org/post/icai-journal"]];
const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const signIn = path => "/signin-with-chatgpt?return_to=" + encodeURIComponent(/^\/(?![\/\\])/.test(path) ? path : "/");
const privateHeaders = {"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"};
const reply = (message, status = 200) => Response.json({message},{status,headers:privateHeaders});
const card = (tag,title,desc,url,label) => `<article class="card"><span class="tag">${tag}</span><h3>${title}</h3><p class="sub">${desc}</p><a href="${url}">${label}</a></article>`;
const difficulty = id => ["business-law","standards"].includes(id) ? "Intermediate" : "Beginner";
const cards = list => list.map(([id,tag,title,desc,body,exercise]) => card(escape(tag),escape(title),escape(desc),"/articles/"+id,"Read article").replace('<article class="card">', `<article class="card" data-subject="${escape(tag)}" data-difficulty="${difficulty(id)}" data-search="${escape([title,tag,desc,body,exercise].join(" ").replace(/<[^>]*>/g," "))}">`)).join("");
const articleFilters = `<div class="search"><label for="search">Search articles</label><input id="search" type="search" placeholder="Try working capital"><div class="filters"><label>Subject<select id="subject"><option value="">All subjects</option>${[...new Set(topics.map(entry=>entry[1]))].map(tag=>`<option>${escape(tag)}</option>`).join("")}</select></label><label>Difficulty<select id="difficulty"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option></select></label></div></div>`;
const section = (title,body,cls="") => `<section class="section ${cls}"><div class="wrap"><h2>${title}</h2>${body}</div></section>`;
const intro = (title,desc,content="") => `<section class="section"><div class="wrap bodycopy"><h1>${title}</h1><p class="sub">${desc}</p>${content}</div></section>`;
const form = (kind, available) => {
  if (!available) return '<p class="card" role="status">Online submissions are currently unavailable.</p>';
  const business = kind === "Business enquiry";
  return `<form class="card" action="/api/inquiry" method="post" data-async><input type="hidden" name="kind" value="${kind}"><p class="annot">${business?"We use your email to respond about the requested service.":"Submit a topic or question and keep the reference number to check for a reply. If you are under 18, ask a parent or guardian to submit on your behalf."} Please omit tax identifiers, account details and other confidential information. <a href="/privacy">Privacy</a></p>${business?'<label for="email">Work email</label><input id="email" name="email" type="email" required maxlength="254"><label for="area">Service</label><select id="area" name="area"><option>Accounting</option><option>Taxation</option><option>Finance</option></select>':""}<label for="message">${business?"What would you like help with?":"Your commerce question"}</label><textarea id="message" name="message" required minlength="12" maxlength="1500"></textarea><div class="honeypot" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div><p><button class="btn red">Submit ${business?"enquiry":"question"}</button></p><p class="status" role="status"></p></form>`;
};
const paths = [
  ["School commerce","Class 11","Journal entries, ledgers, trial balances and final accounts.","class-11"],
  ["School commerce","Class 12","Partnership accounts, company accounts and financial analysis.","class-12"],
  ["University commerce","B.Com","Working capital, financial accounting and business law.","bcom"]
];
const practiceCards = paths.map(([tag,title,desc,id])=>card(tag,title,desc,"/practice/"+id,"Try a practice question")).join("");
const fields = ["Board","Class","Academic session","University","Programme","Semester","Syllabus version","Chapter","Difficulty"];
const commerceFilters = `<div class="filters" id="course-filters">${fields.map(field=>`<label>${field}<select data-field="${escape(field)}"><option value="">Any</option>${[...new Set(Object.values(curriculum).map(course=>course[field]).filter(Boolean))].map(value=>`<option>${escape(value)}</option>`).join("")}</select></label>`).join("")}</div>`;
const courseCards = paths.map(([tag,title,desc,id])=>{
  const {syllabus,...metadata} = curriculum[id];
  return `<article class="card" data-course="${escape(JSON.stringify(metadata))}"><span class="tag">${tag} · Sample</span><h3>${title}</h3><p>${desc}</p><p><a href="/practice/${id}">Open sample paper</a></p><p><a href="${syllabus}">Official ${id === "bcom" ? "programme syllabus" : "syllabus"} reference</a></p><small>Sample version 1.0 · Initial release</small></article>`;
}).join("");
const home = `<section class="hero"><div class="wrap"><div><div class="eyebrow">India · Accounts, Finance, Tax &amp; Law</div><h1>Build confidence in commerce.</h1><p>Practical lessons for junior accountants and commerce students. Work through real examples, test what you know and get help with the topics you find difficult.</p><div class="actions"><a class="btn red" href="/articles">Explore articles</a><a class="btn light" href="/commerce">Practise commerce</a></div></div><div class="heroArt" aria-label="Worked example showing net working capital of three lakh rupees"><b>Worked example · Finance</b><strong>₹3 lakh</strong><div class="graph" aria-hidden="true"><i style="--bar:31%"></i><i style="--bar:52%"></i><i style="--bar:46%"></i><i style="--bar:70%"></i><i style="--bar:91%"></i></div><small>Current assets ₹8 lakh − current liabilities ₹5 lakh</small></div></div></section>`
  + section("Start with a practical lesson",`<div class="grid">${cards(topics.slice(0,3))}</div><p><a href="/articles">View all articles</a></p>`)
  + section("Choose your commerce level",`<div class="grid">${practiceCards}</div>`,"wash")
  + section("Support for small businesses",`<p class="sub">Get help with bookkeeping, finance reporting, cash-flow planning and tax compliance coordination. Share what you need for a scope and fee estimate.</p><a class="btn red" href="/services">Request a service quote</a>`);
function download(request, entry) {
  const returnPath = "/download/" + entry[0];
  if (!request.headers.get("oai-authenticated-user-id")) return new Response(null,{status:302,headers:{...privateHeaders,Location:signIn(returnPath)}});
  return new Response([entry[2],entry[3],entry[4],entry[5]].join("\n\n"),{headers:{...privateHeaders,"Content-Type":"text/plain; charset=utf-8","Content-Disposition":`attachment; filename="${entry[0]}.txt"`}});
}
const optionalOwner = (request,env) => Boolean(env.OWNER_EMAIL && request.headers.get("oai-authenticated-user-id") && request.headers.get("oai-authenticated-user-email")?.toLowerCase() === env.OWNER_EMAIL.toLowerCase());
async function api(request, env, path) {
  if (request.method !== "POST") return reply("Method not allowed.",405);
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply("Refresh the site and try again.",403);
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return reply("Unsupported form format.",415);
  if (Number(request.headers.get("content-length")) > 10000) return reply("Submission is too long.",413);
  const reader = request.body?.getReader();
  if (!reader) return reply("Submission is empty.",400);
  const decoder = new TextDecoder();
  let bytes = 0, raw = "";
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 10000) {
      await reader.cancel();
      return reply("Submission is too long.",413);
    }
    raw += decoder.decode(value,{stream:true});
  }
  raw += decoder.decode();
  if (raw.length > 10000) return reply("Submission is too long.",413);
  const data = new URLSearchParams(raw);
  if (path === "/api/grade") return reply("Automated descriptive grading is unavailable. Use the worked marking guide.",503);
  if (!env.OWNER_EMAIL) return reply("Online submissions are currently unavailable.",503);
  if (!env.DB) return reply("Submission storage is temporarily unavailable.",503);
  if (path === "/api/reply" && optionalOwner(request,env)) {
    const message = data.get("response")?.trim();
    if (!message || message.length > 1500) return reply("Enter a reply of up to 1,500 characters.",400);
    const updated = await env.DB.prepare("UPDATE enquiries SET response = ? WHERE id = ? AND kind = 'Student question' RETURNING id").bind(message,data.get("reference")).first();
    return updated ? reply("Reply saved.") : reply("Question not found.",404);
  }
  if (path === "/api/lookup") {
    const reference = data.get("reference")?.trim().toLowerCase();
    if (!/^[0-9a-f-]{36}$/.test(reference??"")) return reply("Enter the complete reference number.",400);
    const row = await env.DB.prepare("SELECT response FROM enquiries WHERE id = ? AND kind = 'Student question'").bind(reference).first();
    return row ? reply(row.response || "Your question is awaiting a reply.") : reply("Reference not found.",404);
  }
  if (path !== "/api/inquiry") return reply("Page not found.",404);
  const kind = data.get("kind");
  const message = data.get("message")?.trim();
  const email = kind === "Business enquiry" ? data.get("email")?.trim() : "";
  const area = data.get("area") || "";
  if (kind === "Student question" && env.STUDENT_DOUBTS_ENABLED !== "true") return reply("Student questions are currently unavailable.",503);
  if (data.get("website") || !["Business enquiry","Student question"].includes(kind) || !message || message.length<12 || message.length>1500 || (kind==="Business enquiry" && (!email || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["Accounting","Taxation","Finance"].includes(area)))) return reply("Check the required fields and try again.",400);
  const id = crypto.randomUUID();
  const submitted = await env.DB.prepare("INSERT INTO enquiries (id, kind, email, area, message) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM enquiries WHERE kind = ? AND email = ? AND message = ? AND created_at > datetime('now','-10 minutes')) RETURNING id").bind(id,kind,email,area,message,kind,email,message).first();
  if (!submitted) return reply("This submission has already been received recently.",429);
  return reply("Received. Your reference number is " + id + ".",201);
}
export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = url.origin;
    const siteName = escape(env.SITE_NAME || "Finance & Tax Law India");
    const ready = Boolean(env.DB && env.OWNER_EMAIL);
    const studentReady = ready && env.STUDENT_DOUBTS_ENABLED === "true";
    const page = (title,description,path,body,status=200,privatePage=false,structured=[]) => new Response(`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} | ${siteName}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${origin}${path}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin}${path}">${structured.length ? `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@graph":structured}).replace(/</g,"\\u003c")}</script>` : ""}<link rel="stylesheet" href="/styles.css"><script src="/client.js" defer></script></head><body><a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap nav"><a class="brand" href="/"><span class="mark">FT</span> ${siteName}</a><nav aria-label="Main navigation">${routes.map(([href,label])=>`<a href="${href}"${href===path?' aria-current="page"':""}>${label}</a>`).join("")}</nav><a class="btn light" target="_top" href="${signIn(path)}">Sign in</a></div></header><main id="main">${body}</main><footer><div class="wrap"><span>${siteName} · Education and small-business support</span><div><a href="/privacy">Privacy</a> · <a href="/about">About</a></div></div></footer></body></html>`,{status,headers:{"Content-Type":"text/html; charset=utf-8",...(privatePage?privateHeaders:{})}});
    try {
      if (path.startsWith("/api/")) {
        if (env.STUDENT_DOUBTS_ENABLED !== "true" && ["/api/lookup","/api/reply"].includes(path)) return reply("Student questions are currently unavailable.",503);
        return await api(request,env,path);
      }
      if (request.method !== "GET" && request.method !== "HEAD") return reply("Method not allowed.",405);
      if (path.length > 1 && path.endsWith("/") && !path.startsWith("//")) return new Response(null,{status:308,headers:{Location:path.replace(/\/+$/,"")+url.search}});
      if (path === "/styles.css") return new Response(css,{headers:{"Content-Type":"text/css; charset=utf-8"}});
      if (path === "/client.js") return new Response(client,{headers:{"Content-Type":"text/javascript; charset=utf-8"}});
      if (path === "/tiger.jpg" && portrait) return new Response(Uint8Array.from(atob(portrait),c=>c.charCodeAt(0)),{headers:{"Content-Type":"image/jpeg","Cache-Control":"public, max-age=86400"}});
      if (path === "/robots.txt") return new Response("User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /download/\nSitemap: "+origin+"/sitemap.xml\n");
      if (path === "/sitemap.xml") return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...routes.map(([href])=>href),"/privacy",...topics.map(([id])=>"/articles/"+id),...Object.keys(papers).map(id=>"/practice/"+id)].map(href=>"<url><loc>"+origin+href+"</loc></url>").join("")+"</urlset>",{headers:{"Content-Type":"application/xml"}});
      if (path === "/") return page("Practical commerce education for India","Learn accounting, Indian tax, finance and business law with lessons and practice questions.",path,home);
      if (path === "/articles") return page("Articles","Practical lessons for students and junior accountants.",path,section("Explore the article library",`${articleFilters}<p id="empty" hidden>No matching articles.</p><div class="grid" id="articles">${cards(topics)}</div>`));
      const article = topics.find(([id])=>path === "/articles/"+id || path === "/download/"+id);
      if (article) {
        if (path.startsWith("/download/")) return download(request,article);
        const [id,tag,title,desc,body,exercise] = article;
        return page(title,desc,path,intro(title,desc,`<span class="tag">${tag} · ${difficulty(id)}</span><p>${body}</p><h2>Worked example or exercise</h2><p>${exercise}</p><p class="annot">Educational material. Verify current rules before relying on it for a specific transaction.</p><a class="btn" href="/download/${id}">Download worksheet</a> <a href="/articles">All articles</a><h2>Related reading</h2><ul>${topics.filter(([other])=>other!==id).slice(0,3).map(([other,,label])=>`<li><a href="/articles/${other}">${escape(label)}</a></li>`).join("")}</ul>`),200,false,[
          {"@type":"Article",headline:title,description:desc,mainEntityOfPage:origin+path,inLanguage:"en-IN"},
          {"@type":"BreadcrumbList",itemListElement:[["Home","/"],["Articles","/articles"],[title,path]].map(([name,href],i)=>({"@type":"ListItem",position:i+1,name,item:origin+href}))}
        ]);
      }
      if (path === "/commerce") return page("Commerce practice","Practice for Class 11, Class 12 and B.Com students.",path,section("Commerce practice",`<p class="sub">Filter the sample papers by curriculum or topic. These are independent practice papers. The official syllabus references show the wider curriculum.</p>${commerceFilters}<p id="no-courses" role="status" hidden>No samples match these filters.</p><div class="grid">${courseCards}</div>`)+section("Ask a commerce question",`<div class="split">${form("Student question", studentReady)}${studentReady ? `<form class="card" action="/api/lookup" method="post" data-async><h3>Check for a reply</h3><label for="reference">Reference number</label><input id="reference" name="reference" required maxlength="36"><p><button class="btn">Check reply</button></p><p class="status" role="status"></p></form>` : ""}</div>`,"wash"));
      if (path.startsWith("/practice/") && Object.hasOwn(papers,path.slice(10))) {
        const level = path.slice(10), paper = papers[level];
        return page(paper.title,"Independent commerce practice with a versioned marking guide.",path,intro(paper.title,"Independent practice · Marking scheme 1.0",`<p>${paper.question}</p><div class="card" data-paper data-answer="${paper.check}"><p>Maximum marks 5 · Suggested time 5 minutes</p><p><button type="button" class="btn" data-timer>Start 5-minute timer</button> <span data-clock role="status">Untimed practice</span></p><label>Objective question · 1 mark<select data-choice><option value="">Choose an answer</option>${paper.options.map((option,i)=>`<option value="${i}">${option}</option>`).join("")}</select></label><label>Numerical check · 1 mark<input data-number inputmode="decimal" maxlength="24"></label><p class="annot">${paper.numberPrompt}</p><label for="answer">Write your workings and explanation · 3 marks</label><textarea id="answer" maxlength="1500"></textarea><p><button class="btn" type="button" data-check>Check objective and numerical marks</button></p><p data-result role="status"></p><p class="annot">Automated descriptive grading is currently unavailable. Use the marking guide to award the remaining marks.</p></div><details><summary>Show worked solution and marking guide</summary><p>${paper.rubric}</p><p>Objective answer: ${paper.options[0]}. Numerical answer: ${paper.check.toLocaleString("en-IN")}.</p></details>`));
      }
      if (path === "/videos") return page("Animated lessons","An animated introduction to debit and credit.",path,intro("Animated lessons","Watch a short lesson on recording a cash capital contribution.",`<div class="steps" id="lesson"><h3 id="lesson-title">Debit and credit in one minute</h3><p id="lesson-text" aria-live="polite">A proprietor starts a business with ₹10,000 in cash.</p><progress aria-label="Lesson progress" max="3" value="1"></progress></div><div class="actions"><button class="btn" id="play">Play lesson</button><button class="btn light" id="next">Next step</button></div><details><summary>Read the transcript</summary><ol><li>The proprietor introduces ₹10,000 in cash.</li><li>Cash is an asset. Debit Cash ₹10,000.</li><li>Credit Capital ₹10,000. The debit equals the credit.</li></ol></details>`));
      if (path === "/updates") return page("Tax and finance updates","Official reference links and financial publications for India.",path,section("Tax and finance updates",`<p class="sub">Use these sources for current circulars, regulatory announcements, financial reporting updates and news. Original update summaries will appear here as they are published.</p><div class="grid">${sources.map(([title,url],i)=>card(i<6?"Primary source":"Publication",title,"",url,"Open source")).join("")}</div>`));
      if (path === "/services") return page("Small-business services","Request a quote for accounting, finance and taxation support.",path,section("Small-business services",`<div class="split"><div><h3>Accounting</h3><p>Bookkeeping support, reconciliations and monthly reporting.</p><h3>Taxation</h3><p>Records preparation and compliance coordination. Work requiring professional certification or representation is subject to appropriate engagement.</p><h3>Finance</h3><p>Cash-flow planning, budgets and management reporting. Fees are agreed after the scope is discussed.</p></div>${form("Business enquiry", ready)}</div>`));
      if (path === "/about") return page("About Ajay Kumar Jha","Founder profile and finance leadership experience.",path,section("About the founder",`<div class="profile">${portrait?'<img src="/tiger.jpg" alt="Bengal tiger mascot wearing a navy coat, white shirt and red tie" width="400" height="400">':""}<div><span class="tag red">Founder</span><h3>Ajay Kumar Jha</h3><p>${profile}</p><a href="/services">Business enquiries</a></div></div>`));
      if (path === "/privacy") return page("Privacy","How the website handles submissions and sign-in.",path,intro("Privacy","ChatGPT sign-in is used for article downloads and owner access.",`<p>Business enquiries store your email, service area, message, reference and submission date so the site owner can respond. Student questions store the question and reference, which can be used to view a response. Keep the reference private.</p><p>Practice answers stay on the page. Avoid including names, school information or other personal identifiers.</p><p>Use the services form to request access to or removal of your enquiry data. This site provides educational information. Engage a qualified adviser for transaction-specific legal or tax advice.</p>`));
      if (path === "/admin") {
        if (!optionalOwner(request,env)) return page("Owner inbox","Restricted owner access.",path,intro("Owner inbox","Sign in with the configured owner account.",`<a class="btn" href="${signIn(path)}">Sign in</a>`),403,true);
        if (!env.DB) return reply("Inbox storage unavailable.",503);
        const {results} = await env.DB.prepare("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 100").all();
        return page("Owner inbox","Review submitted enquiries.",path,section("Owner inbox",`<div class="grid">${results.map(row=>`<article class="card"><h3>${escape(row.kind)}</h3><p>${escape(row.email)} ${escape(row.area)}</p><p>${escape(row.message)}</p><p>${escape(row.created_at)} · ${escape(row.id)}</p>${row.kind==="Student question"?`<form action="/api/reply" method="post" data-async><input type="hidden" name="reference" value="${escape(row.id)}"><label>Reply<textarea name="response" required maxlength="1500">${escape(row.response)}</textarea></label><button class="btn">Save reply</button><p role="status" class="status"></p></form>`:""}</article>`).join("") || "<p>No enquiries yet.</p>"}</div>`),200,true);
      }
      return page("Page not found","Browse the available sections.",path,intro("Page not found","Browse the article library or return home.",'<a href="/">Home</a>'),404,true);
    } catch {
      return reply("The site could not complete that request. Please try again shortly.",503);
    }
  }
};
