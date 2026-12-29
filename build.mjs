// Makes the HTML pages in public/. Run it after changing anything here:  node build.mjs
import {writeFileSync} from 'node:fs';

/* ---- Fill these in before you publish ---- */
const NAME = 'UnderLimit';      // site name
const SITE = '';                // your address, e.g. 'https://example.com' (adds the sitemap)
const CONTACT = '';             // contact email shown on the privacy page

const faq = items => `<section><h2>Common questions</h2>${items.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>`;
const PRIVATE = ['Is my file uploaded?', 'No. Your own device does the work, and the file never leaves it.'];
const SLOW = ['How long does a video take?', 'It depends on your device and the length of the video. Keep the tab open and in front while it works, because browsers slow down tabs in the background.'];
const BROWSER = ['Which browsers work?', 'Use an up-to-date version of Chrome, Edge or Safari for video. Photos work in any modern browser.'];

const pages = [
  {
    file: 'index.html', nav: '', kind: '', accept: 'video/*,image/*',
    title: 'Make a photo or video small enough to upload',
    h1: 'Make your file small enough to upload',
    lead: 'Pick a size limit and get a photo or video that fits under it. Free, no sign-up, and your file stays on your device.',
    body: `<section><h2>Pick the limit you were given</h2>
<ul class="links"><li><a href="compress-video-for-email.html">Video for email</a></li><li><a href="compress-video-for-whatsapp.html">Video for WhatsApp</a></li><li><a href="compress-video.html">Video to any size</a></li><li><a href="compress-photo-to-100kb.html">Photo to 100 KB</a></li><li><a href="resize-photo.html">Photo to any size</a></li><li><a href="resize-photo.html">UK passport photo check</a></li></ul></section>`
      + faq([PRIVATE, ['Will the quality drop?', 'Some detail is always lost when a file gets smaller. The tool uses as much of your limit as it can, so you keep as much quality as possible.'], SLOW, BROWSER])
  },
  {
    file: 'compress-video.html', nav: 'Video', kind: 'video', target: 18, accept: 'video/*',
    title: 'Compress a video to an exact size in MB',
    h1: 'Compress a video to the size you need',
    lead: 'Choose a limit in MB. The tool works out the best quality that fits, and you download an MP4.',
    body: `<section><h2>How much video fits?</h2><p>The longer the video, the less detail each second can keep. These are rough guides for ordinary phone video.</p>
<div class="scroll"><table><tr><th>Limit</th><th>Sharp (about 720p)</th><th>Soft but watchable (about 360p)</th></tr>
<tr><td>10 MB</td><td>Up to 35 seconds</td><td>Up to 2 minutes</td></tr><tr><td>18 MB</td><td>Up to 1 minute</td><td>Up to 4 minutes</td></tr><tr><td>60 MB</td><td>Up to 3½ minutes</td><td>Up to 13 minutes</td></tr></table></div>
<p>If your video is longer, open “Keep part of the video” and save only the section you need. A shorter clip looks much better than a long one squeezed into the same size.</p></section>`
      + faq([PRIVATE, SLOW, BROWSER, ['Which video files can I use?', 'MP4, MOV, WebM and MKV files work if your browser can play the video inside them.']])
  },
  {
    file: 'compress-video-for-email.html', nav: 'Email', kind: 'video', target: 18, accept: 'video/*',
    title: 'Compress a video for email: fit the 25 MB limit',
    h1: 'Compress a video for email',
    lead: 'Email makes attachments bigger when it sends them. An 18 MB video is a safe fit for a 25 MB limit.',
    body: `<section><h2>Why 18 MB and not 25 MB?</h2><p>Email turns attachments into text before sending, which adds about a third to their size. A 25 MB video becomes about 34 MB and can be refused, even though the limit says 25 MB.</p>
<div class="scroll"><table><tr><th>Email service</th><th>Stated limit</th><th>Safe video size</th></tr><tr><td>Gmail</td><td>25 MB</td><td>18 MB</td></tr><tr><td>Yahoo Mail</td><td>25 MB</td><td>18 MB</td></tr><tr><td>Outlook</td><td>20 or 25 MB, depending on the account</td><td>14 MB</td></tr><tr><td>iCloud Mail</td><td>20 MB</td><td>14 MB</td></tr></table></div>
<p>For 14 MB, choose “Other” and type 14. The person receiving it may have a lower limit, and work email often does, so go smaller if it bounces.</p></section>`
      + faq([['What if my video is still too long?', 'Keep only the part that matters, or send a link from Google Drive, OneDrive or iCloud instead.'], PRIVATE, SLOW, BROWSER])
  },
  {
    file: 'compress-video-for-whatsapp.html', nav: 'WhatsApp', kind: 'video', target: 60, accept: 'video/*',
    title: 'Compress a video for WhatsApp',
    h1: 'Compress a video for WhatsApp',
    lead: 'Get a long video under WhatsApp’s limit and keep more control over how it looks.',
    body: `<section><h2>Which size should I choose?</h2><p>WhatsApp’s video limit is usually reported as 64 MB or 100 MB, depending on your connection and app version. 60 MB is a safe choice for both. For slow connections or older phones, try 10 MB.</p>
<p>WhatsApp may compress the video again when you send it. To avoid that, send it as a document: tap attach, choose Document, then pick your saved video. Documents can be much larger, up to 2 GB.</p></section>`
      + faq([['How do I send it from my phone?', 'When the video is ready, press Share if you see it and choose WhatsApp. Otherwise, press Download and attach the saved file in your chat.'], PRIVATE, SLOW, BROWSER])
  },
  {
    file: 'resize-photo.html', nav: 'Photo', kind: 'photo', target: 200, accept: 'image/*',
    title: 'Resize a photo to an exact KB size or pixel size',
    h1: 'Resize a photo to fit any form',
    lead: 'Set a limit in KB, exact pixels, or both. You can also check a photo against the UK passport upload rules.',
    body: `<section><h2>UK passport photos</h2><p>GOV.UK asks for a digital photo at least 600 pixels wide and 750 pixels tall, between 50 KB and 10 MB. Include your head, shoulders and upper body, and do not crop it, because the passport service does that for you.</p>
<p>This tool checks the file only. It cannot judge your background, lighting or expression, so read the <a href="https://www.gov.uk/photos-for-passports">GOV.UK photo rules</a> too. This site is not connected to any government.</p></section>`
      + faq([PRIVATE, ['How do I get exact pixels?', 'Open “Set the size in pixels”. If you enter both width and height, drag the photo to choose the part to keep.'], ['Why did the pixels change when I only set KB?', 'The tool lowers JPEG quality first. If that is not enough, it reduces the pixel size too, which looks better than very heavy compression.'], ['My iPhone photo will not open', 'It is probably a HEIC file. Open this page in Safari, which can read it.']])
  },
  {
    file: 'compress-photo-to-100kb.html', nav: '', kind: 'photo', target: 100, accept: 'image/*',
    title: 'Compress a photo to 100 KB',
    h1: 'Compress a photo to 100 KB',
    lead: 'Get a JPEG just under 100 KB for a job application, school form or online account.',
    body: `<section><h2>Does 100 KB still look good?</h2><p>Yes, for most forms. A head-and-shoulders photo about 800 pixels wide usually looks clear at 100 KB. Detailed photos, such as landscapes, lose more.</p>
<p>If the form also asks for a size in pixels, open “Set the size in pixels” and enter it. If the form says 50 KB or 200 KB, choose that instead.</p></section>`
      + faq([PRIVATE, ['Can I use a PNG?', 'Yes. It is saved as a JPEG, which is much smaller for photos. Any see-through areas become white.'], ['Is location data removed?', 'Yes, whenever the tool makes a new file. If your photo already fits, it is left unchanged, including any location data.']])
  }
];

const tool = p => `<div id="tool" data-kind="${p.kind}" data-target="${p.target || ''}">
  <div class="stage" id="stage">
    <label class="drop" id="drop"><input type="file" id="file" accept="${p.accept}"><span class="btn">Choose a ${p.kind || 'photo or video'}</span><span>or drop it here</span></label>
    <video id="video" controls playsinline hidden></video>
    <canvas id="view" hidden></canvas>
    <div class="under" id="under" hidden><label id="zoomBox" hidden>Zoom <input type="range" id="zoom" min="1" max="4" step="0.01" value="1"></label><button class="btn plain small" id="change" type="button">Choose another file</button></div>
  </div>
  <div class="panel">
    <p id="empty">Choose a file and its size options will appear here.</p>
    <p id="err" role="alert" hidden></p>
    <div id="controls" class="panel" style="padding:0" hidden>
      <p class="fname"><strong id="fname"></strong></p>
      <fieldset id="goals" hidden><legend>What is it for?</legend><div class="chips"><label><input type="radio" name="goal" value="kb" checked>A size limit</label><label><input type="radio" name="goal" value="uk">UK passport</label></div></fieldset>
      <fieldset id="sizeBox"><legend>Largest size allowed</legend><div class="chips" id="chips"></div></fieldset>
      <div class="row" id="customBox" hidden><label><span id="customUnit"></span><input type="number" id="custom" min="0" step="any" inputmode="decimal"></label></div>
      <details id="videoOpts"><summary>Keep part of the video, or remove sound</summary><div class="row"><label>Start, in seconds<input type="number" id="from" min="0" step="any" placeholder="0" inputmode="decimal"></label><label>End, in seconds<input type="number" id="to" min="0" step="any" placeholder="end" inputmode="decimal"></label></div><label id="muteBox"><input type="checkbox" id="mute">Remove the sound</label></details>
      <details id="photoOpts"><summary>Set the size in pixels</summary><div class="row"><label>Width<input type="number" id="w" min="1" max="6000" placeholder="any" inputmode="numeric"></label><label>Height<input type="number" id="h" min="1" max="6000" placeholder="any" inputmode="numeric"></label></div></details>
      <p id="plan" class="note"></p>
      <button class="btn" id="go" type="button">Compress video</button>
    </div>
    <div id="working" hidden><progress id="bar" max="1" value="0"></progress><p class="row" style="justify-content:space-between;align-items:center"><span id="pct"></span><button class="btn plain small" id="stop" type="button">Stop</button></p></div>
    <div id="result" class="panel" style="padding:0" aria-live="polite" hidden>
      <p class="sizes"><s id="was"></s> <span id="arrow">to</span> <span id="now"></span></p>
      <div class="scale" aria-hidden="true"><div id="b1"></div><div id="b2"></div><span id="limit" class="limit"><b id="limitText"></b></span></div>
      <ul id="checks"></ul>
    </div>
    <div id="done" class="row" hidden><a class="btn" id="save" style="flex:1 1 180px">Download</a><button class="btn plain" id="share" type="button" hidden>Share</button></div>
  </div>
</div>`;

const shell = (p, main) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title} | ${NAME}</title>
<meta name="description" content="${p.lead}">
${SITE ? `<link rel="canonical" href="${SITE}/${p.file === 'index.html' ? '' : p.file}">\n` : ''}<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23ffc72c'/%3E%3Cpath d='M9 5h14l-7 8zM9 27h14l-7-8z' fill='%2317191e'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/style.css">
<script type="importmap">{"imports":{"mediabunny":"./assets/vendor/mediabunny.min.mjs"}}</script>
</head><body${p.plain ? ' class="plainpage"' : ''}>
<header class="top"><div class="wrap"><div class="bar1"><a class="brand" href="index.html">${NAME}</a><nav aria-label="Tools">${pages.filter(x => x.nav).map(x => `<a href="${x.file}"${x === p ? ' aria-current="page"' : ''}>${x.nav}</a>`).join('')}</nav></div>
<h1>${p.h1}</h1><p class="lead">${p.lead}</p></div></header>
<main class="wrap">${main}</main>
<footer><div class="wrap"><span>${NAME}</span><a href="compress-photo-to-100kb.html">Photo to 100 KB</a><a href="privacy.html">Privacy</a></div></footer>
<script type="module" src="assets/ads.js"></script>${p.plain ? '' : '\n<script type="module" src="assets/app.js"></script>'}
</body></html>
`;
const AD = '<aside class="ad" aria-label="Advertisement" hidden><small>Advertisement</small></aside>';

for (const p of pages) {
  const cut = p.body.indexOf('</section>') + 10;
  writeFileSync(`public/${p.file}`, shell(p, tool(p) + AD + p.body.slice(0, cut) + AD + p.body.slice(cut)));
}
const privacy = {
  file: 'privacy.html', plain: true, title: 'Privacy', h1: 'Privacy',
  lead: 'Your photos and videos are never sent to us. Your own device does all the work.'
};
writeFileSync('public/privacy.html', shell(privacy, `<section><h2>Your files</h2><p>When you choose a file, your browser opens it and makes the smaller copy on your device. We never receive the file, its name or its contents.</p></section>
<section><h2>Website visits</h2><p>Like most websites, our hosting company may keep short-term logs that include IP addresses and the pages requested, to keep the site secure and working.</p></section>
<section><h2>Ads and cookies</h2><p>This site may show ads from Adsterra to pay for the free tools. Ads load only if you accept them. Adsterra and its partners may then set cookies and process data such as your IP address, browser details and the pages you visit. Read <a href="https://adsterra.com/privacy-policy/">Adsterra’s privacy policy</a>.</p>
<p>Your answer is saved in this browser so we do not ask on every page. It is the only thing this site itself stores.</p>
<p id="adChoice" hidden><button class="btn plain small" type="button">Change my ad choice</button></p></section>
${CONTACT ? `<section><h2>Contact</h2><p>For privacy questions, or to use your data rights, email <a href="mailto:${CONTACT}">${CONTACT}</a>.</p></section>` : ''}`));
if (SITE) {
  writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${SITE}/${p.file === 'index.html' ? '' : p.file}</loc></url>`).join('')}</urlset>\n`);
  writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}
console.log(`Built ${pages.length + 1} pages.`);
if (!SITE) console.log('Still to fill in: SITE (your address).');
if (!CONTACT) console.log('Still to fill in: CONTACT (privacy email).');
