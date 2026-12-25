"use strict";
var CATEGORIES=["Input Validation","Authentication","Session Management","Cryptography","Access Control","Error Handling","Logging and Monitoring","Data Protection"];
var ITEMS=[
{id:"iv1",cat:"Input Validation",title:"Use parameterized queries for every database call",dont:"query = \"SELECT * FROM users WHERE name = '\" + name + \"'\"",doText:"db.query(\"SELECT * FROM users WHERE name = ?\", [name])"},
{id:"iv2",cat:"Input Validation",title:"Validate input on the server, not only in the browser",dont:"// only checked in JavaScript on the page\nsave(req.body.age)",doText:"age = Number(req.body.age);\nif (!Number.isInteger(age) || age < 0 || age > 120) reject();"},
{id:"iv3",cat:"Input Validation",title:"Escape output before putting user text into HTML",dont:"el.innerHTML = userComment;",doText:"el.textContent = userComment;"},
{id:"iv4",cat:"Input Validation",title:"Allowlist file types and rename uploaded files",dont:"save(upload.originalName) // could be shell.php",doText:"if (!['jpg','png','pdf'].includes(ext)) reject();\nsave(randomId() + '.' + ext);"},
{id:"au1",cat:"Authentication",title:"Hash passwords with bcrypt, scrypt or Argon2 plus salt",dont:"store(md5(password))",doText:"hash = await bcrypt.hash(password, 12);\nstore(hash);"},
{id:"au2",cat:"Authentication",title:"Rate-limit login attempts and lock or delay after failures",dont:"// unlimited password guesses allowed",doText:"if (failures > 5) delay(30 seconds) and require captcha;"},
{id:"au3",cat:"Authentication",title:"Offer two-factor authentication for important accounts",dont:"login = password only, forever",doText:"after password ok: verify TOTP code from authenticator app"},
{id:"au4",cat:"Authentication",title:"Use generic login errors that do not reveal which field failed",dont:"\"No account with that email\" / \"Wrong password\"",doText:"\"Invalid email or password\" for both cases"},
{id:"se1",cat:"Session Management",title:"Set HttpOnly, Secure and SameSite on session cookies",dont:"Set-Cookie: session=abc123",doText:"Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax"},
{id:"se2",cat:"Session Management",title:"Regenerate the session ID after login",dont:"keep the pre-login session ID after login",doText:"session.regenerate() right after successful login"},
{id:"se3",cat:"Session Management",title:"Expire idle sessions and offer a real logout",dont:"session never expires, logout only clears the page",doText:"idle timeout 30 minutes; logout destroys server session"},
{id:"se4",cat:"Session Management",title:"Protect state-changing forms with a CSRF token",dont:"POST /transfer with cookie auth and no token",doText:"include csrfToken field; server verifies it on every POST"},
{id:"cr1",cat:"Cryptography",title:"Use vetted libraries and standard algorithms, never invent crypto",dont:"myXorCipher(data, key) // home-made encryption",doText:"crypto library AES-GCM with a random IV per message"},
{id:"cr2",cat:"Cryptography",title:"Generate tokens and IDs with a secure random source",dont:"token = Math.random().toString(36)",doText:"token = crypto.randomBytes(32).toString('hex')"},
{id:"cr3",cat:"Cryptography",title:"Serve everything over HTTPS and redirect HTTP",dont:"login form posts over plain http",doText:"https everywhere plus HSTS header"},
{id:"cr4",cat:"Cryptography",title:"Keep secrets in environment variables, never in code or git",dont:"const API_KEY = \"sk-live-123456\"; // committed to repo",doText:"const API_KEY = process.env.API_KEY;"},
{id:"ac1",cat:"Access Control",title:"Check permissions on the server for every request",dont:"hide the admin button and trust the browser",doText:"if (user.role !== 'admin') return 403;"},
{id:"ac2",cat:"Access Control",title:"Verify the user owns the record they are asking for",dont:"GET /invoice/123 returns any invoice by ID",doText:"invoice = find(id); if (invoice.ownerId !== user.id) return 404;"},
{id:"ac3",cat:"Access Control",title:"Deny by default: new routes start locked, then open up",dont:"new endpoint is public until someone notices",doText:"default middleware requires auth; opt out explicitly"},
{id:"ac4",cat:"Access Control",title:"Apply least privilege to database and service accounts",dont:"app connects to the database as root",doText:"app user can only SELECT and INSERT on its own tables"},
{id:"eh1",cat:"Error Handling",title:"Show users generic errors, log details on the server",dont:"res.send(err.stack) // paths and versions leaked",doText:"res.status(500).send('Something went wrong');\nlog.error(err);"},
{id:"eh2",cat:"Error Handling",title:"Never expose stack traces or debug pages in production",dont:"debug mode on in the live deployment",doText:"debug off in production; errors go to the log file"},
{id:"eh3",cat:"Error Handling",title:"Fail closed: on error, deny rather than allow",dont:"catch (e) { allowAccess(); }",doText:"catch (e) { denyAccess(); log(e); }"},
{id:"eh4",cat:"Error Handling",title:"Handle invalid input with a clean 400, not a crash",dont:"server crashes on a missing field",doText:"validate fields; return 400 with a clear message"},
{id:"lg1",cat:"Logging and Monitoring",title:"Log login successes, failures and permission denials",dont:"no record of who tried to get in",doText:"log(time, userId, event, ip) for auth events"},
{id:"lg2",cat:"Logging and Monitoring",title:"Never log passwords, tokens or full card numbers",dont:"log('login attempt', username, password)",doText:"log('login failed', username) // no secrets"},
{id:"lg3",cat:"Logging and Monitoring",title:"Protect log files from tampering and review them",dont:"logs writable by the app user and never read",doText:"append-only log storage; weekly review or alerts"},
{id:"lg4",cat:"Logging and Monitoring",title:"Alert on spikes of failed logins or 403 responses",dont:"attack runs for days, nobody notices",doText:"alert when failures pass a threshold in 10 minutes"},
{id:"dp1",cat:"Data Protection",title:"Collect and store only the personal data you truly need",dont:"store full date of birth, address and ID for a newsletter",doText:"store email only; delete data when purpose ends"},
{id:"dp2",cat:"Data Protection",title:"Encrypt sensitive data at rest, with keys kept separate",dont:"plain-text Aadhaar or card numbers in the database",doText:"AES-GCM encryption; key in a secrets manager"},
{id:"dp3",cat:"Data Protection",title:"Back up data and test that restores actually work",dont:"backup job exists, restore never tried",doText:"scheduled backups plus a monthly test restore"},
{id:"dp4",cat:"Data Protection",title:"Keep dependencies updated and remove unused packages",dont:"libraries from 3 years ago with known holes",doText:"monthly dependency audit and updates; drop unused code"}
];
var KEY="tousi248securecoding";
var state={done:{}};
function load(){try{var raw=localStorage.getItem(KEY);if(raw){var p=JSON.parse(raw);if(p&&p.done)state.done=p.done;}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function pctOf(items){if(!items.length)return 0;var d=items.filter(function(i){return state.done[i.id];}).length;return Math.round(d/items.length*100);}
function renderBars(){
  var wrap=document.getElementById("catBars");wrap.innerHTML="";
  CATEGORIES.forEach(function(cat){
    var pct=pctOf(ITEMS.filter(function(i){return i.cat===cat;}));
    var row=document.createElement("div");row.className="barRow";
    var name=document.createElement("span");name.textContent=cat;
    var track=document.createElement("div");track.className="barTrack";
    var fill=document.createElement("div");fill.className="barFill";fill.style.width=pct+"%";
    track.appendChild(fill);
    var val=document.createElement("span");val.textContent=pct+"%";
    row.appendChild(name);row.appendChild(track);row.appendChild(val);
    wrap.appendChild(row);
  });
}
function matches(it,q,cat,status){
  if(cat!=="all"&&it.cat!==cat)return false;
  if(status==="done"&&!state.done[it.id])return false;
  if(status==="pending"&&state.done[it.id])return false;
  if(q){var hay=(it.title+" "+it.cat+" "+it.doText+" "+it.dont).toLowerCase();if(hay.indexOf(q)===-1)return false;}
  return true;
}
function render(){
  var overall=pctOf(ITEMS);
  document.getElementById("overallPct").textContent=overall+"%";
  var doneN=ITEMS.filter(function(i){return state.done[i.id];}).length;
  document.getElementById("overallCount").textContent=doneN+" of "+ITEMS.length+" done";
  renderBars();
  var q=document.getElementById("search").value.trim().toLowerCase();
  var cat=document.getElementById("catFilter").value;
  var status=document.getElementById("statusFilter").value;
  var list=document.getElementById("list");list.innerHTML="";
  var shown=0;var lastCat="";
  ITEMS.forEach(function(it){
    if(!matches(it,q,cat,status))return;
    shown++;
    if(it.cat!==lastCat){lastCat=it.cat;var h=document.createElement("h3");h.className="catHead";h.textContent=it.cat;list.appendChild(h);}
    var art=document.createElement("article");art.className="item"+(state.done[it.id]?" done":"");art.setAttribute("data-cat",it.cat);
    var head=document.createElement("div");head.className="itemHead";
    var cb=document.createElement("input");cb.type="checkbox";cb.className="chk";cb.setAttribute("data-id",it.id);cb.checked=!!state.done[it.id];
    cb.setAttribute("aria-label",it.title);
    cb.addEventListener("change",function(){state.done[it.id]=cb.checked;save();render();});
    var mid=document.createElement("div");
    var t=document.createElement("div");t.className="itemTitle";t.textContent=it.title;
    var tag=document.createElement("span");tag.className="tag";tag.textContent=it.cat;
    mid.appendChild(t);mid.appendChild(tag);
    head.appendChild(cb);head.appendChild(mid);
    var det=document.createElement("details");
    var sum=document.createElement("summary");sum.textContent="Code example: do and do not";
    var grid=document.createElement("div");grid.className="codeGrid";
    var dontBox=document.createElement("div");dontBox.className="codeBox dont";
    var dh=document.createElement("h4");dh.textContent="Do not";
    var dpre=document.createElement("pre");dpre.textContent=it.dont;
    dontBox.appendChild(dh);dontBox.appendChild(dpre);
    var doBox=document.createElement("div");doBox.className="codeBox do";
    var oh=document.createElement("h4");oh.textContent="Do";
    var opre=document.createElement("pre");opre.textContent=it.doText;
    doBox.appendChild(oh);doBox.appendChild(opre);
    grid.appendChild(dontBox);grid.appendChild(doBox);
    det.appendChild(sum);det.appendChild(grid);
    art.appendChild(head);art.appendChild(det);
    list.appendChild(art);
  });
  document.getElementById("emptyMsg").hidden=shown!==0;
}
var catFilter=document.getElementById("catFilter");
CATEGORIES.forEach(function(cat){var o=document.createElement("option");o.value=cat;o.textContent=cat;catFilter.appendChild(o);});
document.getElementById("search").addEventListener("input",render);
catFilter.addEventListener("change",render);
document.getElementById("statusFilter").addEventListener("change",render);
document.getElementById("btnReset").addEventListener("click",function(){state.done={};save();render();});
load();render();
window.SecureCoding={items:ITEMS,categories:CATEGORIES,pctOf:pctOf,matches:matches};
