/* Omar's HUD, shared by every view: one pill with Switch view and Ask Omar, plus the small touches.
   Built from one file so every view gets every improvement at once. Plain JavaScript, no server. */
(() => {
  if (window.__omarHud) return; window.__omarHud = true;
  const SCRIPT = document.currentScript;
  const ROOT = new URL('../../', SCRIPT.src).href;
  const VIEW = SCRIPT.dataset.view || 'hub';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  /* ---------- the eight views ---------- */
  const VIEWS = [
    { v:'pro', name:'Professional', c:'#1f5bb5', d:'Clean and quick to read' },
    { v:'cinematic', name:'Cinematic 3D', c:'#e8c98f', d:'14,000 particles, playable apps' },
    { v:'os', name:'OmarOS', c:'#2fc7a7', d:'A working desktop and terminal' },
    { v:'board', name:'The Board', c:'#f2a65a', d:'An infinite canvas to explore' },
    { v:'arcade', name:"Omar's Quest", c:'#d94f4f', d:'Play through my story' },
    { v:'storybook', name:'Storybook', c:'#f4c46b', d:'A cartoon me tells the story' },
    { v:'egypt', name:'5,000 Years', c:'#c99a3b', d:'From the pyramids to Cairo in 2100' },
    { v:'og', name:'The OG', c:'#8a7f6e', d:'The original portfolio' },
  ];
  const href = v => ROOT + (v === 'hub' ? 'index.html' : v + '/index.html');
  const SOUND_VIEWS = ['cinematic', 'arcade'];
  const PROG_VIEWS = ['pro', 'cinematic', 'og'];

  /* ---------- small storage helpers that never throw ---------- */
  const mk = area => ({ get(k, d){ try { const v = area().getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v){ try { area().setItem(k, JSON.stringify(v)); } catch {} } });
  const LS = mk(() => localStorage), SS = mk(() => sessionStorage);

  /* ---------- analytics: privacy-friendly, no cookies. Off until a GoatCounter code is set ---------- */
  const GOAT = '';  // e.g. 'omartamer' once omartamer.goatcounter.com exists
  const track = (name, title) => { try { if (GOAT && window.goatcounter?.count) window.goatcounter.count({ path: name, title: title || name, event: true }); } catch {} };
  if (GOAT && !/^(localhost|127\.)/.test(location.hostname)){ const g = document.createElement('script'); g.async = true; g.dataset.goatcounter = `https://${GOAT}.goatcounter.com/count`; g.src = '//gc.zgo.at/count.js'; document.head.appendChild(g); }
  window.__track = track;

  /* ---------- visits: which views you've already seen ---------- */
  const seen = new Set(LS.get('omar-seen', []));
  if (VIEW !== 'hub'){ seen.add(VIEW); LS.set('omar-seen', [...seen]); try { localStorage.setItem('omar-view', VIEW); } catch {} }

  /* ---------- toast ---------- */
  function toast(text){ document.querySelectorAll('.hud-toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'hud-toast'; t.setAttribute('role', 'status'); t.textContent = text; document.body.appendChild(t); setTimeout(() => t.remove(), 2500); }
  async function copy(text, done){ try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); } toast(done); }

  /* ---------- Ask Omar: what I know ---------- */
  const CV = ROOT + 'assets/Omar-Tamer-CV.pdf', GH = 'https://github.com/omartamerr10', LI = 'https://linkedin.com/in/omar-tamer-farouk', EMAIL = 'omartamer1009@gmail.com', MAIL = 'mailto:' + EMAIL;
  const L = (t, u) => [t, u];
  const askReal = q => `mailto:${EMAIL}?subject=${encodeURIComponent('A question from your portfolio')}&body=${encodeURIComponent((q ? 'Hi Omar,\n\n' + q + '\n\n' : 'Hi Omar,\n\n'))}`;
  let lastQ = '';
  /* ---------- what I know: every answer comes from the portfolio ---------- */
  const KB = [
    { id:'about', k:'who are you about yourself introduce tell me omar background summary', q:'Who are you?',
      a:"I'm Omar Tamer, a software engineer from Cairo. I graduated in Computer Science and Engineering from the German University in Cairo in 2026, and I build full-stack apps and AI systems. Today I'm an ERP Support Engineer and Software Developer at Powerline, an Egyptian maker of electrical panels, and I'm open to new opportunities.",
      links:[L('My CV', CV), L('GitHub', GH)], next:['powerline','thesis','skills'] },
    { id:'edu', k:'education university study studied degree guc german university cairo graduate graduated grade gpa bachelor school', q:'Where did you study?',
      a:"I studied Computer Science and Engineering at the German University in Cairo (2021 to 2026). I graduated with a Very Good grade, and my bachelor thesis was graded Excellent.", next:['thesis','work'] },
    { id:'thesis', k:'thesis bachelor cartoon cartoonize cartoonizing anime animegan genetic algorithm ga ssim portrait face landmarks caricature mediapipe pygad proud strongest project', q:'Tell me about your thesis',
      a:"My thesis is a web app that turns a portrait into a cartoon. A pretrained AnimeGANv2 model does the style, a genetic algorithm tunes colour and contrast so the face keeps its structure, and 468 face landmarks drive a caricature effect on the eyes and face. The tuning raised structural similarity (SSIM) by about 0.15. It's the project I'm proudest of.",
      links:[L('Read the code', GH + '/Cartoonizing-Images')], next:['why_ga','hotel','ai'] },
    { id:'why_ga', k:'why genetic algorithm instead grid search optimisation optimization fitness', q:'Why a genetic algorithm?',
      a:"The settings I tune pass through image filters, so there's no gradient to follow. A genetic algorithm only needs a score, so I used SSIM against the original as the fitness. It found good settings in about 30 runs, where a grid search would need around a thousand.", next:['thesis','ai'] },
    { id:'hotel', k:'hotel travel assistant chatbot graph rag graphrag neo4j cypher llm groq faiss knowledge graph embeddings semantic search streamlit intent', q:'What is the Hotel Assistant?',
      a:"A Graph-RAG travel assistant I built with a team of four. An LLM sorts each question into one of ten intents, Cypher queries on a Neo4j knowledge graph and vector search find the hotels, FAISS looks up visa rules, and the answer is written only from what was found. My part was the review, location and comparison flows: how their results are merged and how their prompts are built.",
      links:[L('Read the code', GH + '/hotel-travel-assistant')], next:['ai','duck'] },
    { id:'duck', k:'ducksplorer duck travel tourism mern booking stripe payments wallet amadeus tripadvisor flights mongodb express node', q:'What is Ducksplorer?',
      a:"Ducksplorer is a MERN tourism platform for tourists, tour guides, advertisers, sellers and admins. Flights and transfers come from Amadeus, hotels from TripAdvisor, and tourists pay by card through Stripe or from an in-app wallet with loyalty points.",
      links:[L('Read the code', GH + '/ducksplorer-travel-planner')], next:['maze','backend'] },
    { id:'maze', k:'maze runner game opengl c++ cpp 3d graphics labyrinth lighting glut', q:'Tell me about the 3D game',
      a:"A two-level 3D maze game in C++ and OpenGL. The maze is carved with a randomised depth-first search, the second level is lit only by a torch that follows you, and it has 3D models, a skybox, a day-cycle sun and first- and third-person cameras.",
      links:[L('Read the code', GH + '/3d-maze-runner-opengl')], next:['db','projects'] },
    { id:'db', k:'javaxsql database engine b+ tree btree index java sql pages storage', q:'What is JavaXSQL?',
      a:"A database engine I wrote in Java. Tables live in pages on disk, queries use an SQL-like syntax, and B+ tree indexes find rows in a few steps instead of scanning the whole table. The code isn't public, but I'm happy to walk through it.", next:['databases','projects'] },
    { id:'small', k:'last of us legacy joal charity java oop game requirements user stories', q:'Any other projects?',
      a:"Two smaller ones: The Last of Us: Legacy, a turn-based Java game built around a clean class hierarchy, and JOAL, a charity platform where our team of six wrote 150 user stories and the requirements behind them.",
      links:[L('Last of Us: Legacy', GH + '/last-of-us-legacy'), L('JOAL', GH + '/joal-charity-platform')], next:['projects'] },
    { id:'projects', k:'projects portfolio built build work show examples what have you made', q:'What have you built?',
      a:"Seven projects: my cartoonizing thesis, a Graph-RAG hotel assistant, Ducksplorer (a MERN travel platform), a 3D maze game in OpenGL, JavaXSQL (a database engine with B+ trees), a Java survival game and JOAL, a charity platform. Ask me about any of them.",
      next:['thesis','hotel','duck'] },
    { id:'powerline', k:'powerline current currently nowadays today panels electrical erpnext frappe helpdesk tickets support engineer agents automate automation order factory', q:'Where do you work now?',
      a:"Since September 2026 I'm an ERP Support Engineer and Software Developer at Powerline, an Egyptian maker of electrical panels. I look after its ERPNext system on the Frappe Framework, handle user tickets through Frappe Helpdesk, and help automate the path from customer order to factory floor with AI agents.",
      next:['seafood','work','erp'] },
    { id:'seafood', k:'seafood factory seafoodfactory launch testing tester test qa quality website admin panel apps sister', q:'What do you do at Seafood Factory?',
      a:"Seafood Factory is a Powerline sister company, and I'm part of the team launching its new website, admin panel and mobile apps. I handle quality assurance: I test every flow end to end across the website, the apps and the admin side, so issues get fixed before customers see them.",
      next:['powerline','work'] },
    { id:'work', k:'experience work job worked internship intern iaxiom i-axiom erp company employer career bsh pathfinder', q:'Where have you worked?',
      a:"Right now I'm an ERP Support Engineer and Software Developer at Powerline (since September 2026), and I handle QA for the launch of its sister company Seafood Factory's new website and apps. Before that, at I-Axiom Cloud ERP in 2025, I built ERP modules for client companies in C#, .NET and Oracle: SQL, stored procedures, CRUD flows and Razor Pages screens with pagination and filtering. Before that, in summer 2024, I did BSH Home Appliances Egypt's Pathfinder rotation across IT, logistics, marketing and HR.",
      links:[L('My CV', CV)], next:['powerline','erp','hire'] },
    { id:'erp', k:'erp oracle stored procedures razor pages dotnet .net c# csharp enterprise', q:'What did you do in ERP?',
      a:"I worked across the stack: Oracle SQL and stored procedures on the back end, C# on .NET, and Razor Pages screens on the front end, including pagination and filtering. We worked in sprints with planning, testing and releases through Git.", next:['work','skills'] },
    { id:'ai', k:'ai artificial intelligence machine learning ml deep learning llm models train trained data science', q:'What AI work have you done?',
      a:"I build systems around models: a GAN pipeline tuned by a genetic algorithm in my thesis, and a Graph-RAG assistant with LLMs, sentence embeddings, FAISS and Neo4j. To be straight with you: I've used pretrained models rather than trained large ones myself.", next:['thesis','hotel'] },
    { id:'skills', k:'skills stack tech technologies tools languages programming know use good at', q:'What is your tech stack?',
      a:"Languages: Python, Java, JavaScript, C#, C++ and SQL. Building: React, Node and Express, Flask, Spring Boot and .NET. Data: PostgreSQL, Oracle, MongoDB, Neo4j, Redis, Cassandra and Elasticsearch. AI and graphics: PyTorch, LLMs with RAG, FAISS and OpenGL. Plus Git and Docker.", next:['databases','ai'] },
    { id:'databases', k:'databases database data sql nosql', q:'Which databases do you know?',
      a:"Oracle at I-Axiom, MongoDB in Ducksplorer, Neo4j in the Hotel Assistant, and PostgreSQL, Redis, Cassandra and Elasticsearch in a multi-database Spring Boot platform at university. I also wrote my own database engine with B+ trees.", next:['db','skills'] },
    { id:'backend', k:'backend back end api rest server', q:'Are you more frontend or backend?',
      a:"Both, but I lean backend: APIs, databases and the logic between them. I've built back ends in Flask, Node and Express, Spring Boot and .NET, and front ends in React and Razor Pages.", next:['skills','hire'] },
    { id:'hire', k:'hire hiring available availability open to work opportunities job role position looking freelance remote contract', q:'Are you open to work?',
      a:"Yes, I'm open to new opportunities: full-stack, backend or applied AI roles, in Cairo or remote. The fastest way to reach me is email, omartamer1009@gmail.com, and I usually reply within a day.",
      links:[L('Email me', MAIL), L('My CV', CV), L('LinkedIn', LI)], next:['why','contact'] },
    { id:'why', k:'why should we hire you strengths strength good fit value bring', q:'Why should we hire you?',
      a:"I can take something from the database to the screen, I've shipped ERP features for real client companies, and my thesis shows I can turn a research idea into a working app. I also learn new stacks fast and I'm honest about what I don't know yet.", next:['hire','projects'] },
    { id:'contact', k:'contact email reach phone linkedin github message talk', q:'How can I contact you?',
      a:"Email is best: omartamer1009@gmail.com. You can also find me on LinkedIn and GitHub.", links:[L('Email', MAIL), L('LinkedIn', LI), L('GitHub', GH), L('CV', CV)] },
    { id:'cv', k:'cv resume résumé download pdf', q:'Can I see your CV?', a:"Of course, here it is.", links:[L('Open my CV', CV)] },
    { id:'where', k:'where based live location city country cairo egypt relocate', q:'Where are you based?', a:"I'm based in Cairo, Egypt.", next:['hire'] },
    { id:'langs', k:'speak spoken languages arabic english french german spanish', q:'Which languages do you speak?',
      a:"Arabic is my first language, I'm fluent in English and French, and I have a fair level of German and Spanish.", next:['about'] },
    { id:'handball', k:'handball sport sports hobby hobbies free time play athlete', q:'What do you do outside work?',
      a:"I've played professional handball since 2013. It taught me most of what I know about teams: train the boring parts, and pass when someone else has the better angle.", next:['about'] },
    { id:'site', k:'this site website portfolio built build how made design designed eight versions views storybook cartoon avatar egypt timeline', q:'How did you make this site?',
      a:"I designed it as eight different versions of the same portfolio, from a clean résumé view to a game and a trip through 5,000 years of Egypt, and built it with an AI coding assistant. It's plain HTML, CSS and JavaScript on GitHub Pages, with WebGL for the 3D parts. The cartoon of me was drawn with an AI image tool and animated here.", next:['projects','bot'] },
    { id:'bot', k:'are you ai bot real human chatgpt how do you work you work', q:'Are you a real AI?',
      a:"I'm a small search engine that runs in your browser. I match your question to what's actually in Omar's portfolio, so I never make things up. If I don't know something, I'll say so.", next:['about','hire'] },
    { id:'salary', k:'salary pay rate expected compensation money', q:'What salary do you expect?', a:"Happy to talk about that directly. Drop me an email and we'll find a fit.", links:[L('Email me', MAIL)] },
  ];
  KB.push(
    { id:'terminal', k:'terminal command commands shell sudo omaros desktop windows window how use type typing', q:'What can the terminal do?',
      a:"Type help to see everything. ls lists my projects, cat thesis opens one, neofetch shows the system (it's me), skills and experience do what they say, and open maze or open hotel launches an app. There's also a command for recruiters: try sudo hire omar.", next:['projects','skills','hire'] },
    { id:'boardhow', k:'board canvas pan zoom tour cards card strings string move drag pinch how use navigate lost', q:'How do I use the board?',
      a:"Drag any empty space to pan, pinch or use the plus and minus buttons to zoom, and throw the cards around. Fit all shows everything at once, and Take the tour walks you through it in order.", next:['projects','work','hire'] },
    { id:'play', k:'play game controls control how quest arcade keys key move jump pause win block blocks coins coin bugs bug level', q:'How do I play?',
      a:"Use the arrow keys to move, Space or the up arrow to jump, and Esc to pause. On a phone, use the buttons at the bottom. Hit the glowing blocks to find my projects, grab coins to collect skills, and stomp a few bugs. One block is a secret: it hides three more builds.", next:['projects','skills','hire'] },
  );
  const HELLO = { a:"Hi! I'm Omar, or at least the version of me that lives on this page. Ask me about my projects, my skills, or whether I'm open to work." };

  /* tech I can point to a real project for; anything else, I won't claim */
  const TECH = {
    python:'my thesis and the Hotel Assistant', java:'JavaXSQL, the Last of Us game and a Spring Boot platform', javascript:'Ducksplorer and this site', js:'Ducksplorer and this site',
    'c#':'ERP modules at I-Axiom', csharp:'ERP modules at I-Axiom', 'c++':'my 3D maze game', cpp:'my 3D maze game', sql:'Oracle at I-Axiom and my own database engine',
    react:'Ducksplorer and my thesis front end', node:'Ducksplorer\'s back end', nodejs:'Ducksplorer\'s back end', express:'Ducksplorer\'s back end', flask:'my thesis back end',
    'spring':'a multi-database e-commerce platform at university', springboot:'a multi-database e-commerce platform at university', '.net':'ERP modules at I-Axiom', dotnet:'ERP modules at I-Axiom',
    mongodb:'Ducksplorer', mongo:'Ducksplorer', postgresql:'a Spring Boot platform at university', postgres:'a Spring Boot platform at university', oracle:'ERP work at I-Axiom',
    redis:'a Spring Boot platform at university', cassandra:'a Spring Boot platform at university', elasticsearch:'a Spring Boot platform at university', neo4j:'the Hotel Assistant\'s knowledge graph',
    cypher:'the Hotel Assistant', docker:'a multi-service Spring Boot project', git:'every project', pytorch:'my thesis (AnimeGANv2)', torch:'my thesis', opengl:'my 3D maze game',
    faiss:'the Hotel Assistant (visa search)', llm:'the Hotel Assistant (Groq-hosted Llama and Qwen)', llms:'the Hotel Assistant', rag:'the Hotel Assistant', mediapipe:'my thesis (468 face landmarks)', erpnext:'my job at Powerline', frappe:'my job at Powerline (Frappe Framework and Helpdesk)',
    streamlit:'the Hotel Assistant\'s interface', stripe:'Ducksplorer\'s payments', html:'every web project', css:'every web project', vhdl:'university coursework', blender:'university coursework', maya:'university coursework'
  };
  const NOPE = ['kubernetes','k8s','aws','azure','gcp','terraform','angular','vue','svelte','swift','kotlin','flutter','golang','rust','php','laravel','ruby','rails','scala','tensorflow','keras','langchain','langgraph','kafka','graphql','typescript','next.js','nextjs','salesforce','sap'];

  /* ---------- the matcher: tokens, a little stemming, fuzzy spelling, then scoring ---------- */
  const STOP = new Set('a an the is are was were be been do does did you your yours i me my we our to of in on at for with and or but what whats which who whom how can could would should will tell about please any some it its this that there have has had as by from so just also more much very'.split(' '));
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/,'') : w;
  const toks = s => s.toLowerCase().replace(/[“”"'’?!.,;:()]/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean);
  const keyTok = s => toks(s).filter(w => !STOP.has(w)).map(stem);
  const DOCS = KB.map(e => ({ e, set: new Set(keyTok(e.k + ' ' + e.q)) }));
  const VOCAB = new Set(DOCS.flatMap(d => [...d.set]));
  const DF = {}; DOCS.forEach(d => d.set.forEach(w => DF[w] = (DF[w] || 0) + 1));
  function lev(a, b){ if (Math.abs(a.length - b.length) > 1) return 9; const m = a.length, n = b.length, d = Array.from({ length:m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[m][n]; }
  function fix(w){ if (VOCAB.has(w) || w.length < 5) return w; for (const v of VOCAB) if (lev(w, v) === 1) return v; return w; }
  function best(q){
    const qs = keyTok(q).map(fix); if (!qs.length) return null;
    let top = null, score = 0;
    for (const d of DOCS){ let s = 0; for (const w of qs) if (d.set.has(w)) s += Math.log(1 + DOCS.length / DF[w]); if (s > score){ score = s; top = d.e; } }
    return score >= 1.2 ? top : null;
  }
  function techAnswer(q){
    const low = ' ' + q.toLowerCase().replace(/[?!,]/g, ' ') + ' ';
    if (!/\b(use|used|using|know|experience|worked|work with|familiar|tried|skill)\b/.test(low) && !/\b(do you|have you|can you)\b/.test(low)) return null;
    const hits = Object.keys(TECH).filter(t => low.includes(' ' + t + ' ') || low.includes(' ' + t + '?'));
    if (hits.length){ const t = hits[0]; const NICE = { js:'JavaScript', erpnext:'ERPNext', frappe:'Frappe', 'c#':'C#', csharp:'C#', '.net':'.NET', dotnet:'.NET', mongodb:'MongoDB', postgresql:'PostgreSQL', neo4j:'Neo4j', faiss:'FAISS', llm:'LLMs', llms:'LLMs', rag:'RAG', pytorch:'PyTorch', opengl:'OpenGL', mediapipe:'MediaPipe', javascript:'JavaScript', nodejs:'Node.js', node:'Node.js', sql:'SQL' };
      return { a:`Yes. I've used ${NICE[t] || t.replace(/^./, c => c.toUpperCase())} in ${TECH[t]}.`, next:['skills','projects'] }; }
    const miss = NOPE.find(t => low.includes(' ' + t + ' '));
    if (miss) return { a:`I haven't used ${miss.replace(/^./, c => c.toUpperCase())} in a project yet, so I won't claim it. I pick things up fast, though: I learned C#, .NET and Oracle on the job.`, next:['skills','hire'] };
    return null;
  }
  function answer(q){
    const low = q.toLowerCase().trim();
    if (/^(hi|hey|hello|salam|salam alaikum|ahlan|yo|good (morning|evening|afternoon))\b/.test(low)) return HELLO;
    if (/\b(thanks|thank you|shukran|merci|cheers)\b/.test(low)) return { a:"Anytime! If you want to talk properly, email me at omartamer1009@gmail.com.", links:[L('Email me', MAIL)] };
    if (/\b(food|eat|eating|drink|movie|movies|film|music|song|songs|colou?r|girlfriend|boyfriend|wife|married|age|old are you|birthday|religion|politics|zodiac)\b/.test(low)) return { id:'personal', a:"I keep this chat about my work, so I'll save that one for a real conversation. Ask me in person, I'm friendlier than this bot.", links:[L('Ask the real Omar', askReal(q))], next:['about','handball','projects'] };
    if (/\b(konami|cheat ?code|easter ?egg)\b/.test(low)) return { id:'konami', a:"Cheat code accepted. Watch the screen. (On a keyboard, it's up up down down left right left right B A, on any page.)", fx: () => pixelMode(), next:['site','projects'] };
    if (/\b(joke|funny)\b/.test(low)) return { a:"Why did the B+ tree never get lost? Every leaf knows its next neighbour.", next:['db'] };
    const exact = KB.find(e => e.q.toLowerCase() === low); if (exact) return exact;
    if (/\b(who are you|who r u|about you|yourself|introduce)\b/.test(low)) return byId.about;
    if (/\b(work now|working now|current job|currently work|where do you work)\b/.test(low)) return byId.powerline;
    const t = techAnswer(q); if (t) return t;
    const e = best(q); if (e) return e;
    return { a:"I don't have a good answer for that one, and I'd rather not guess. Send it to the real me and I'll answer it myself, usually within a day.", links:[L('Ask the real Omar', askReal(q))], next:['projects','skills','hire'] };
  }


  /* ---------- each view has its own voice ---------- */
  const VOICE = {
    hub:{ hello:HELLO.a, chips:['about','projects','hire','thesis'] },
    pro:{ hello:"Hi! Short on time? Ask me anything about my work, or grab my CV.", chips:['about','work','cv','hire'] },
    cinematic:{ hello:"Hi! Everything you're scrolling past is real work. Ask me about any of it.", chips:['thesis','maze','site','hire'] },
    os:{ hello:"omar@cairo:~$ hello. I'm the friendliest process on this system. Ask me anything.", chips:['terminal','skills','db','hire'] },
    board:{ hello:"Hi! Lost on the board? Ask me how it works, or about anything pinned here.", chips:['boardhow','projects','work','hire'] },
    arcade:{ hello:"PLAYER 2 HAS JOINED. Ask me how to play, or about anything you find on the way.", chips:['play','projects','skills','hire'] },
    storybook:{ hello:"Hi! I'm the cartoon you just met. Ask me about any chapter of the book.", chips:['thesis','hotel','about','hire'] },
    egypt:{ hello:"Traveller, I am the Sphinx. I answer only from Omar's real work, never from legend. Ask.", chips:['about','projects','hire','why'] },
    og:{ hello:HELLO.a, chips:['about','projects','contact','cv'] },
  };
  const voice = VOICE[VIEW] || VOICE.hub;
  const NAME = VIEW === 'egypt' ? 'Ask the Sphinx' : 'Ask Omar';

  /* ---------- build the pill ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const hud = document.createElement('div');
  hud.className = 'ohud'; hud.dataset.view = VIEW; hud.setAttribute('role', 'region'); hud.setAttribute('aria-label', 'Views and chat');
  const face = `<span class="oc-face" aria-hidden="true"><img src="${ROOT}assets/img/story/center.webp" alt="" width="64" height="64"></span>`;
  const sw = VIEW === 'hub' ? '' : `<div class="ovs">
      <button class="ovs-pill hud-btn" type="button" aria-expanded="false" aria-controls="ovsPanel" aria-label="Switch view"><span class="ovs-dots" aria-hidden="true">${VIEWS.map(x => `<i style="--c:${x.c}" class="${x.v === VIEW ? 'here' : seen.has(x.v) ? 'seen' : ''}"></i>`).join('')}</span><span class="hud-t">Switch view</span></button>
      <div class="ovs-panel" id="ovsPanel" role="menu" aria-label="Eight views" hidden>
        <div class="ovs-head"><p class="ovs-h">Eight ways to meet Omar</p><p class="ovs-prog"><span>${seen.size} of 8 explored</span><i aria-hidden="true"><b style="--p:${seen.size/8*100}%"></b></i></p></div>
        ${VIEWS.map(x => `<a class="ovs-v${seen.has(x.v) && x.v !== VIEW ? ' seen' : ''}" role="menuitem" href="${href(x.v)}" data-v="${x.v}" style="--c:${x.c}"${x.v === VIEW ? ' aria-current="page"' : ''}><b>${x.name}</b><span>${x.d}</span><em></em></a>`).join('')}
        <div class="ovs-foot"><a role="menuitem" href="${href('hub')}" data-v="hub">See all eight</a><button type="button" class="ovs-share" aria-label="Copy a link to this part of the page"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 005 0l3-3a3.5 3.5 0 00-5-5l-1 1M11.5 8.5a3.5 3.5 0 00-5 0l-3 3a3.5 3.5 0 005 5l1-1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>Copy link</button></div>
      </div>
    </div><span class="hud-sep" aria-hidden="true"></span>`;
  const snd = SOUND_VIEWS.includes(VIEW) ? `<button class="hud-btn hud-snd" type="button" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor"/><path class="off" d="M13 7.5l4.5 5M17.5 7.5l-4.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="on" d="M13 7.2a4 4 0 010 5.6M15.2 5a7 7 0 010 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><span class="hud-sep" aria-hidden="true"></span>` : '';
  hud.innerHTML = `${sw}${snd}<div class="oc" data-view="${VIEW}">
      <button class="oc-fab hud-btn" type="button" aria-expanded="false" aria-controls="ocPanel" aria-label="${NAME}">${face}<span class="oc-label">${NAME}</span><span class="oc-ping" aria-hidden="true"></span></button>
      <div class="oc-panel" id="ocPanel" role="dialog" aria-label="${NAME}" hidden>
        <div class="oc-head">${face.replace('oc-face', 'oc-face lg')}<div><b>${NAME}</b><small><i></i>Answers from my real work</small></div>
          <button class="oc-clear" type="button" aria-label="Start over" title="Start over"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10a6 6 0 101.8-4.3M4 3.5v3.2h3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="oc-x" type="button" aria-label="Close chat"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
        <div class="oc-log" role="log" aria-live="polite"></div>
        <div class="oc-chips"></div>
        <form class="oc-form" autocomplete="off"><label class="sr-hud" for="ocIn">Ask a question</label><input id="ocIn" type="text" maxlength="200" enterkeyhint="send" placeholder="${VIEW === 'egypt' ? 'Ask the Sphinx about Omar…' : 'Ask me anything about my work…'}"><button type="submit" aria-label="Send"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10h12M10 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>
        <div class="oc-foot"><span>Usually replies within a day</span><button type="button" class="oc-copy"><svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><rect x="6.5" y="6.5" width="10" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13.5 6.5V5a1.5 1.5 0 00-1.5-1.5H5A1.5 1.5 0 003.5 5v7A1.5 1.5 0 005 13.5h1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>Copy email</button></div>
      </div>
    </div>`;
  document.body.appendChild(hud);

  /* ---------- Switch view ---------- */
  const pill = hud.querySelector('.ovs-pill'), vpanel = hud.querySelector('.ovs-panel');
  const fab = hud.querySelector('.oc-fab'), panel = hud.querySelector('.oc-panel');
  function closeAll(except){ if (vpanel && except !== vpanel && !vpanel.hidden){ vpanel.hidden = true; pill.setAttribute('aria-expanded', 'false'); } if (except !== panel && !panel.hidden) openChat(false, true); }
  if (pill){
    const fit = () => { const r = hud.getBoundingClientRect(); vpanel.style.maxHeight = Math.max(200, r.top - 24) + 'px'; };
    const toggle = open => { if (open){ closeAll(vpanel); fit(); } vpanel.hidden = !open; pill.setAttribute('aria-expanded', String(open)); if (open) vpanel.querySelector('[aria-current], a')?.focus({ preventScroll:true }); };
    pill.addEventListener('click', e => { e.stopPropagation(); toggle(vpanel.hidden); if (!vpanel.hidden) track('switch-open'); });
    document.addEventListener('click', e => { if (!vpanel.hidden && !vpanel.contains(e.target) && e.target !== pill) toggle(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !vpanel.hidden){ toggle(false); pill.focus(); } });
    addEventListener('resize', () => { if (!vpanel.hidden) fit(); });
    vpanel.querySelector('.ovs-share').addEventListener('click', () => {
      // link to the section in view, so a recruiter can send exactly what they saw
      let id = window.__deepLink ? window.__deepLink().replace('#', '') : null;
      if (id == null){ id = ''; const my = innerHeight * .35, mx = innerWidth / 2;
        for (const el of document.querySelectorAll('section[id], article[id], header[id], footer[id], .chapter[id], .scene[id]')){ const r = el.getBoundingClientRect(); if (r.top <= my && r.bottom > my && r.left <= mx && r.right > mx && !['top','home','hd'].includes(el.id)) id = el.id; } }
      const url = location.origin + location.pathname.replace(/index\.html$/, '') + (id ? '#' + id : '');
      copy(url, id ? 'Link to this section copied' : 'Link to this view copied'); track('copy-link');
    });
    // a colour wipe out of the page, in the colour of where you're going
    const veil = document.createElement('div'); veil.className = 'ovs-veil'; document.body.appendChild(veil);
    vpanel.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
      if (a.getAttribute('aria-current') === 'page'){ e.preventDefault(); toggle(false); return; }
      track('switch-to-' + a.dataset.v);
      if (reduce) return;
      e.preventDefault(); const r = pill.getBoundingClientRect();
      veil.style.setProperty('--x', (r.left + r.width/2) + 'px'); veil.style.setProperty('--y', (r.top + r.height/2) + 'px');
      veil.style.background = a.style.getPropertyValue('--c') || '#0f1a2a';
      veil.classList.add('on'); setTimeout(() => { location.href = a.href; }, 520);
    }));
    addEventListener('pageshow', () => veil.classList.remove('on'));
  }

  /* ---------- Ask Omar: the chat ---------- */
  const log = hud.querySelector('.oc-log'), chips = hud.querySelector('.oc-chips'), form = hud.querySelector('.oc-form'), input = hud.querySelector('#ocIn');
  const byId = Object.fromEntries(KB.map(e => [e.id, e]));
  const saved = SS.get('omar-chat', null);  // the conversation follows you from view to view
  let history = saved?.log || [];
  let nextChips = saved?.next || null;
  const save = next => { if (next) nextChips = next; history = history.slice(-40); SS.set('omar-chat', { log: history, next: nextChips, view: VIEW }); };
  function add(who, html, old){ const m = document.createElement('div'); m.className = 'oc-m ' + who + (old ? ' old' : ''); m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function chipBtns(ids){ chips.replaceChildren(...ids.map(id => byId[id]).filter(Boolean).map(e => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e.q; b.addEventListener('click', () => ask(e.q)); return b; })); }
  function linksHTML(links){ if (!links?.length) return ''; const hasMail = links.some(([, u]) => u.startsWith('mailto')); return `<div class="oc-links">${links.map(([t, u]) => `<a href="${esc(u)}"${u.startsWith('mailto') ? '' : ' target="_blank" rel="noopener"'}>${esc(t)}</a>`).join('')}${hasMail ? '<button type="button" data-copy>Copy email</button>' : ''}</div>`; }
  log.addEventListener('click', e => { if (e.target.closest('[data-copy]')){ copy(EMAIL, 'Email copied: ' + EMAIL); track('copy-email'); } });
  let busy = false; const queue = [];
  function reply(r, nextDefault){
    const dots = add('bot', '<span class="oc-dots"><i></i><i></i><i></i></span>');
    const wait = reduce ? 0 : Math.min(1000, 360 + r.a.length*2.5);
    setTimeout(() => {
      dots.innerHTML = '<p></p>'; const p = dots.querySelector('p'); const text = r.a; let i = 0;
      const finish = () => { const lh = linksHTML(r.links); if (lh) dots.insertAdjacentHTML('beforeend', lh);
        const next = r.next || nextDefault || ['projects','hire','contact']; chipBtns(next);
        history.push({ who:'bot', html: '<p>' + esc(text) + '</p>' + lh }); save(next);
        busy = false; log.scrollTop = log.scrollHeight; if (r.fx) r.fx(); if (queue.length) ask(queue.shift()); };
      if (reduce){ p.textContent = text; finish(); return; }
      const step = () => { i = Math.min(text.length, i + 4); p.textContent = text.slice(0, i); log.scrollTop = log.scrollHeight; if (i < text.length) requestAnimationFrame(step); else finish(); };
      step();
    }, wait);
  }
  function ask(q){ q = q.trim(); if (!q) return; if (busy){ queue.push(q); return; } busy = true; lastQ = q; add('me', '<p>' + esc(q) + '</p>'); history.push({ who:'me', html:'<p>' + esc(q) + '</p>', q }); save(); hud.classList.add('talked'); const r = answer(q); track('ask-' + (r.id || 'other')); reply(r); }
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
  let started = false;
  function start(){
    if (started) return; started = true;
    if (history.length){
      history.forEach(m => add(m.who, m.html, true));
      const from = VIEWS.find(x => x.v === saved?.view), here = VIEWS.find(x => x.v === VIEW);
      if (from && saved.view !== VIEW) log.insertAdjacentHTML('beforeend', `<p class="oc-sep">From ${esc(from.name)} to ${esc(here ? here.name : 'the lobby')}. Carrying on.</p>`);
      chipBtns(nextChips || voice.chips); log.scrollTop = log.scrollHeight;
      const last = history[history.length - 1];  // you left before I answered: answer now
      if (last?.who === 'me' && last.q){ busy = true; reply(answer(last.q)); }
    } else { reply({ a: voice.hello }, voice.chips); }
  }
  function openChat(on, quiet){
    if (on) closeAll(panel);
    panel.hidden = !on; hud.classList.toggle('chat-open', on); fab.setAttribute('aria-expanded', String(on));
    if (on){ start(); track('chat-open'); if (!coarse) setTimeout(() => input.focus({ preventScroll:true }), 60); }
    else if (!quiet) fab.focus({ preventScroll:true });
  }
  fab.addEventListener('click', e => { e.stopPropagation(); openChat(panel.hidden); });
  hud.querySelector('.oc-x').addEventListener('click', () => openChat(false));
  hud.querySelector('.oc-clear').addEventListener('click', () => { history = []; SS.set('omar-chat', null); log.replaceChildren(); started = false; start(); });
  hud.querySelector('.oc-copy').addEventListener('click', () => { copy(EMAIL, 'Email copied: ' + EMAIL); track('copy-email'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) openChat(false); });
  document.addEventListener('click', e => { if (!panel.hidden && !hud.contains(e.target) && !e.target.closest('[data-ask]') && innerWidth > 560) openChat(false, true); });
  window.__askOmar = { open: () => openChat(true), ask: q => { openChat(true); setTimeout(() => ask(q), started && history.length ? 50 : 1300); } };

  /* ---------- sound (Cinematic and the Quest): off until you turn it on ---------- */
  let AC = null, soundOn = false, pad = null;
  const sndBtn = hud.querySelector('.hud-snd');
  const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
  function tone(f1, f2, dur, type = 'square', vol = .06, delay = 0){
    const c = ac(), t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .08){ const c = ac(), b = c.createBuffer(1, c.sampleRate*dur, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random()*2 - 1)*(1 - i/d.length); const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(); }
  const SFX = {
    coin: () => { tone(988, 0, .07, 'square', .05); tone(1319, 0, .22, 'square', .05, .07); },
    jump: () => tone(300, 720, .16, 'square', .035),
    block: () => { tone(523, 0, .08, 'triangle', .08); tone(784, 0, .16, 'triangle', .08, .08); },
    stomp: () => { noise(.12, .12); tone(220, 90, .14, 'square', .05); },
    hurt: () => tone(400, 120, .3, 'sawtooth', .05),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, .18, 'square', .05, i*.12)),
    tick: () => tone(1800, 1200, .04, 'sine', .025),
  };
  const BUZZ = { coin:8, block:14, stomp:22, hurt:[30, 40, 30], win:[20, 30, 20, 30, 60] };
  window.__sfx = name => {
    if (coarse && navigator.vibrate && BUZZ[name]) try { navigator.vibrate(BUZZ[name]); } catch {}
    if (soundOn && SFX[name]) try { SFX[name](); } catch {}
  };
  function ambient(on){ // Cinematic: a soft, slow pad under the particles
    if (VIEW !== 'cinematic') return;
    if (on && !pad){ const c = ac(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0; g.connect(c.destination); f.connect(g);
      const oscs = [110, 164.81, 220.5, 329.6].map((fr, i) => { const o = c.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = fr; o.detune.value = (i - 1.5)*6; o.connect(f); o.start(); return o; });
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .07; lg.gain.value = 180; lfo.connect(lg).connect(f.frequency); lfo.start();
      g.gain.linearRampToValueAtTime(.045, c.currentTime + 2.5); pad = { g, oscs:[...oscs, lfo] }; }
    if (!on && pad){ const c = ac(), p = pad; pad = null; p.g.gain.cancelScheduledValues(c.currentTime); p.g.gain.setValueAtTime(p.g.gain.value, c.currentTime); p.g.gain.linearRampToValueAtTime(0, c.currentTime + .6); setTimeout(() => p.oscs.forEach(o => o.stop()), 700); }
  }
  if (sndBtn){
    const set = on => { soundOn = on; sndBtn.setAttribute('aria-pressed', String(on)); sndBtn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); LS.set('omar-sound', on); };
    sndBtn.addEventListener('click', () => { const on = !soundOn; set(on); if (on){ ac().resume(); SFX.coin(); } ambient(on); toast(on ? 'Sound on' : 'Sound off'); track(on ? 'sound-on' : 'sound-off'); });
    if (LS.get('omar-sound', false)){ sndBtn.setAttribute('aria-pressed', 'true'); // browsers need a tap before audio, so resume on the first one
      const wake = () => { set(true); ac().resume(); ambient(true); removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); };
      addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true); }
    if (VIEW === 'cinematic') document.addEventListener('click', e => { if (soundOn && e.target.closest('a,button')) SFX.tick(); }, true);
  }

  /* ---------- Konami code: ↑ ↑ ↓ ↓ ← → ← → B A ---------- */
  const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']; let kpos = 0;
  function pixelMode(){
    if (document.documentElement.classList.contains('pixel-mode')) return;
    document.documentElement.classList.add('pixel-mode'); window.__sfx('win');
    toast(VIEW === 'arcade' ? 'CHEAT ACCEPTED: you were already 8-bit. +1 life' : 'CHEAT CODE ACCEPTED: 8-bit mode'); track('konami');
    setTimeout(() => document.documentElement.classList.remove('pixel-mode'), 6500);
  }
  window.__pixelMode = pixelMode;
  addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0); if (kpos === KONAMI.length){ kpos = 0; pixelMode(); } });

  /* ---------- a note for the developers who open the console ---------- */
  if (!window.__omarHello){ window.__omarHello = 1;
    console.log('%c omar@cairo ~ $ sudo hire omar ', 'background:#0d1117;color:#7ee2a8;font:600 13px ui-monospace,Menlo,monospace;padding:8px 4px;border-radius:6px');
    console.log("%cHi, fellow developer 👋\nYou're reading the source, so we'd probably get along.\nNo frameworks here: plain HTML, CSS and JavaScript, eight times over.\n\nEmail: " + EMAIL + "\nGitHub: " + GH + "\nTry the Konami code on any page.", 'font:13px/1.6 system-ui,sans-serif;color:inherit');
  }

  /* ---------- small touches: magnetic buttons, springy presses, menus that grow out of their buttons, reading progress ---------- */
  (() => {
  const sel = document.createElement('style'); sel.textContent = `::selection{background:${getComputedStyle(hud).getPropertyValue('--oc-accent')};color:${getComputedStyle(hud).getPropertyValue('--oc-on')}}`; document.head.appendChild(sel);

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const PROG = PROG_VIEWS.includes(VIEW);
  if (reduce) return;
  document.documentElement.classList.add('tx');
  // the grow-from-button effect only on desktop browsers that fully support it; phones keep the plain open
  const GROW = fine && innerWidth > 760 && window.CSS && CSS.supports('translate', '1px') && CSS.supports('clip-path', 'inset(0px round 1px)');
  if (GROW) document.documentElement.classList.add('tx-grow');

  /* ---------- springs: every moving thing eases toward a target, so nothing jumps ---------- */
  const live = new Set();
  const st = el => el.__tx || (el.__tx = { x:0, y:0, vx:0, vy:0, tx:0, ty:0, s:1, vs:0, ts:1 });
  function loop(){
    for (const el of live){
      const s = st(el);
      s.vx += ((s.tx - s.x)*220 - s.vx*20)/60; s.vy += ((s.ty - s.y)*220 - s.vy*20)/60; s.vs += ((s.ts - s.s)*520 - s.vs*24)/60;
      s.x += s.vx/60; s.y += s.vy/60; s.s += s.vs/60;
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`; el.style.scale = s.s.toFixed(4);
      if (Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < .05 && Math.abs(s.ts - s.s) + Math.abs(s.vs) < .001){ if (!s.tx && !s.ty) el.style.translate = ''; if (s.ts === 1) el.style.scale = ''; live.delete(el); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- magnetic buttons and springy presses ---------- */
  const MAG = 'a.btn,button.btn,.enter,.pill,.ovs-pill,.oc-fab,.start,a.go,.skip,.welcome,.choose button,.icon-btn,.read,a.cta,.btn-o,.btn-l,.mbtn,.term-btn,.oc-chips button,.oc-form button,.oc-x,.turn,.links a,.list-link,.alt';
  const PRESS = MAG + ',button,[role=button]';
  const isMag = el => el && !el.closest('.mag,[data-no-magnet],.ohud') && el.getBoundingClientRect().width < 420;
  if (fine){
    addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest(MAG);
      if (cur && cur !== el){ const s = st(cur); s.tx = s.ty = 0; live.add(cur); cur = null; }
      if (el && isMag(el)){
        cur = el; const r = el.getBoundingClientRect(), s = st(el), k = r.width > 240 ? .14 : .3;
        s.tx = Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width/2 - s.x))*k)); s.ty = Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height/2 - s.y))*k*1.2)); live.add(el);
      }
    }, { passive:true });
    document.addEventListener('pointerleave', () => { if (cur){ const s = st(cur); s.tx = s.ty = 0; live.add(cur); cur = null; } });
  }
  let cur = null;
  addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest(PRESS); if (!el || el.closest('.mag,canvas')) return; if (el.getBoundingClientRect().width > 420) return; const s = st(el); s.ts = .93; live.add(el);
    const up = () => { s.ts = 1; live.add(el); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }, { passive:true });

  /* ---------- menus grow out of the button that opened them ---------- */
  function grow(panel, btn){
    if (!GROW) return;
    const now = performance.now(); if (now - (panel.__gt || 0) < 300) return; panel.__gt = now;
    const p = panel.getBoundingClientRect(), b = btn.getBoundingClientRect(); if (!p.width || !b.width) return;
    const w = Math.min(b.width, p.width), h = Math.min(b.height, p.height);
    const x0 = Math.max(0, Math.min(p.width - w, b.left - p.left)), y0 = Math.max(0, Math.min(p.height - h, b.top - p.top));
    const dx = (b.left - p.left) - x0, dy = (b.top - p.top) - y0, rr = getComputedStyle(panel).borderTopLeftRadius || '16px';
    panel.animate([
      { clipPath:`inset(${y0}px ${p.width - x0 - w}px ${p.height - y0 - h}px ${x0}px round ${h/2}px)`, translate:`${dx}px ${dy}px`, opacity:.4 },
      { clipPath:`inset(0px 0px 0px 0px round ${rr})`, translate:'0px 0px', opacity:1 }
    ], { duration:560, easing:'cubic-bezier(.2,.9,.1,1)' });
    [...panel.querySelectorAll('a,[role=menuitem],.oc-m,.oc-chips button,.oc-head,.oc-form,li')].slice(0, 14).forEach((el, i) => el.animate([{ opacity:0, translate:'0 10px' }, { opacity:1, translate:'0 0' }], { duration:420, delay:140 + i*38, easing:'cubic-bezier(.2,.9,.1,1)', fill:'backwards' }));
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('[aria-controls][aria-expanded]'); if (!btn) return;
    requestAnimationFrame(() => { if (btn.getAttribute('aria-expanded') !== 'true') return; const panel = document.getElementById(btn.getAttribute('aria-controls')); if (panel && !panel.hidden && panel.getClientRects().length) grow(panel, btn); });
  }, true);
  // the chat can also be opened from page buttons (the Sphinx, "Ask" buttons): grow those from the chat button
  if (window.MutationObserver){ const oc = document.querySelector('.oc-panel'); if (oc) new MutationObserver(() => { if (!oc.hidden && !oc.__grown){ oc.__grown = 1; requestAnimationFrame(() => { if (!oc.getAnimations().length) grow(oc, document.querySelector('.oc-fab')); }); } if (oc.hidden) oc.__grown = 0; }).observe(oc, { attributes:true, attributeFilter:['hidden'] }); }

  /* ---------- reading progress on long pages ---------- */
  if (PROG){
    const bar = document.createElement('div'); bar.className = 'tx-prog'; bar.style.background = getComputedStyle(hud).getPropertyValue('--oc-accent'); bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    const upd = () => { const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY/m) : 0})`; };
    addEventListener('scroll', upd, { passive:true }); upd();
  }
})();

  })();
})();
