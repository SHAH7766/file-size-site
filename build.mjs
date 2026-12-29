// Makes the HTML pages in public/. Run it after changing anything here:  node build.mjs
import {writeFileSync} from 'node:fs';

/* ---- Fill these in before you publish ---- */
const NAME = 'MBFits';          // site name
const SITE = 'https://underlimit.vercel.app';  // your address, no slash at the end. Change it when you buy a domain
const CONTACT = '';             // contact email shown on the privacy page (everyone can see it)
const OWNER = '';               // your name or business name, shown on the privacy page
const POLICY_DATE = '29 December 2026';  // change this when you change the privacy page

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
    body: () => `<section><h2>Pick the limit you were given</h2>
<ul class="links">${pages.filter(p => p.short).map(p => `<li><a href="${p.file}">${p.short}</a></li>`).join('')}</ul></section>`
      + faq([PRIVATE, ['Will the quality drop?', 'Some detail is always lost when a file gets smaller. The tool uses as much of your limit as it can, so you keep as much quality as possible.'], SLOW, BROWSER])
  },
  {
    file: 'compress-video.html', short: 'Video to any size', nav: 'Video', kind: 'video', target: 18, accept: 'video/*',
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
    file: 'compress-video-for-email.html', short: 'Video for email', nav: 'Email', kind: 'video', target: 18, accept: 'video/*',
    title: 'Compress a video for email: fit the 25 MB limit',
    h1: 'Compress a video for email',
    lead: 'Email makes attachments bigger when it sends them. An 18 MB video is a safe fit for a 25 MB limit.',
    body: `<section><h2>Why 18 MB and not 25 MB?</h2><p>Email turns attachments into text before sending, which adds about a third to their size. A 25 MB video becomes about 34 MB and can be refused, even though the limit says 25 MB.</p>
<div class="scroll"><table><tr><th>Email service</th><th>Stated limit</th><th>Safe video size</th></tr><tr><td>Gmail</td><td>25 MB</td><td>18 MB</td></tr><tr><td>Yahoo Mail</td><td>25 MB</td><td>18 MB</td></tr><tr><td>Outlook</td><td>20 or 25 MB, depending on the account</td><td>14 MB</td></tr><tr><td>iCloud Mail</td><td>20 MB</td><td>14 MB</td></tr></table></div>
<p>For 14 MB, choose “Other” and type 14. The person receiving it may have a lower limit, and work email often does, so go smaller if it bounces.</p></section>`
      + faq([['What if my video is still too long?', 'Keep only the part that matters, or send a link from Google Drive, OneDrive or iCloud instead.'], PRIVATE, SLOW, BROWSER])
  },
  {
    file: 'compress-video-for-whatsapp.html', short: 'Video for WhatsApp', nav: 'WhatsApp', kind: 'video', target: 60, accept: 'video/*',
    title: 'Compress a video for WhatsApp',
    h1: 'Compress a video for WhatsApp',
    lead: 'Get a long video under WhatsApp’s limit and keep more control over how it looks.',
    body: `<section><h2>Which size should I choose?</h2><p>WhatsApp’s video limit is usually reported as 64 MB or 100 MB, depending on your connection and app version. 60 MB is a safe choice for both. For slow connections or older phones, try 10 MB.</p>
<p>WhatsApp may compress the video again when you send it. To avoid that, send it as a document: tap attach, choose Document, then pick your saved video. Documents can be much larger, up to 2 GB.</p></section>`
      + faq([['How do I send it from my phone?', 'When the video is ready, press Share if you see it and choose WhatsApp. Otherwise, press Download and attach the saved file in your chat.'], PRIVATE, SLOW, BROWSER])
  },
  {
    file: 'resize-photo.html', short: 'Photo to any size', nav: 'Photo', kind: 'photo', target: 200, accept: 'image/*',
    title: 'Resize a photo to an exact KB size or pixel size',
    h1: 'Resize a photo to fit any form',
    lead: 'Set a limit in KB, exact pixels, or both. You can also check a photo against UK and US passport upload rules.',
    body: `<section><h2>Passport and visa photos</h2><p>Choose the document under “What is it for?” to check your photo against its upload rules. Each one is different, so see the full rules for a <a href="uk-passport-photo-size.html">UK passport</a>, a <a href="uk-visa-photo-size.html">UK visa</a> or a <a href="us-passport-photo-size.html">US passport renewal</a>.</p><p>This site is not connected to any government.</p></section>`
      + faq([PRIVATE, ['How do I get exact pixels?', 'Open “Set the size in pixels”. If you enter both width and height, drag the photo to choose the part to keep.'], ['Why did the pixels change when I only set KB?', 'The tool lowers JPEG quality first. If that is not enough, it reduces the pixel size too, which looks better than very heavy compression.'], ['My iPhone photo will not open', 'It is probably a HEIC file. Open this page in Safari, which can read it.']])
  },
  {
    file: 'compress-photo-to-100kb.html', short: 'Photo to 100 KB', nav: '', kind: 'photo', target: 100, accept: 'image/*',
    title: 'Compress a photo to 100 KB',
    h1: 'Compress a photo to 100 KB',
    lead: 'Get a JPEG just under 100 KB for a job application, school form or online account.',
    body: `<section><h2>Does 100 KB still look good?</h2><p>Yes, for most forms. A head-and-shoulders photo about 800 pixels wide usually looks clear at 100 KB. Detailed photos, such as landscapes, lose more.</p>
<p>If the form also asks for a size in pixels, open “Set the size in pixels” and enter it. If the form says 50 KB or 200 KB, choose that instead.</p></section>`
      + faq([PRIVATE, ['Can I use a PNG?', 'Yes. It is saved as a JPEG, which is much smaller for photos. Any see-through areas become white.'], ['Is location data removed?', 'Yes, whenever the tool makes a new file. If your photo already fits, it is left unchanged, including any location data.']])
  },
  {
    file: 'compress-iphone-video.html', short: 'iPhone video', nav: '', kind: 'video', target: 18, accept: 'video/*',
    title: 'Compress an iPhone video to send or upload',
    h1: 'Compress an iPhone video',
    lead: 'iPhone videos get large quickly. Shrink one to the size you need in your browser, with no app to install.',
    body: `<section><h2>Why are iPhone videos so big?</h2><p>It depends on your camera settings. These are approximate sizes for one minute in the default High Efficiency format.</p>
<div class="scroll"><table><tr><th>Camera setting</th><th>Size of 1 minute</th></tr><tr><td>1080p at 30 fps</td><td>About 60 MB</td></tr><tr><td>1080p at 60 fps</td><td>About 90 MB</td></tr><tr><td>4K at 30 fps</td><td>170 to 190 MB</td></tr><tr><td>4K at 60 fps</td><td>400 to 440 MB</td></tr></table></div>
<p>To make future videos smaller, open Settings, then Camera, then Record Video, and choose 1080p at 30 fps. The same screen shows the sizes for your own iPhone.</p></section>
<section><h2>How to do it on your iPhone</h2><ol><li>Open this page in Safari and tap “Choose a video”.</li><li>Pick the video from your photo library and wait for it to load.</li><li>Choose a size and tap “Compress video”. Keep Safari open until it finishes.</li><li>Tap Share to send it or save it, or tap Download to keep it in the Files app.</li></ol></section>`
      + faq([PRIVATE, ['Will it work with a long 4K video?', 'It can, but a long video may take several minutes and use a lot of battery. If it stops, open “Keep part of the video” and save a shorter section.'], ['Does it change my original?', 'No. Your original stays in your photo library, and you get a new, smaller copy.']])
  },
  {
    file: 'compress-video-to-10mb.html', short: 'Video to 10 MB', nav: '', kind: 'video', target: 10, accept: 'video/*',
    title: 'Compress a video to 10 MB',
    h1: 'Compress a video to 10 MB',
    lead: 'Get an MP4 just under 10 MB for an upload form, app or message with a tight limit.',
    body: `<section><h2>How good will 10 MB look?</h2><p>That depends mostly on the length. These are rough guides for ordinary phone video.</p>
<div class="scroll"><table><tr><th>Video length</th><th>What to expect at 10 MB</th></tr><tr><td>Up to 35 seconds</td><td>Sharp, about 720p</td></tr><tr><td>35 seconds to 2 minutes</td><td>Softer, but clear enough to follow</td></tr><tr><td>2 to 5 minutes</td><td>Noticeably blurry. Removing the sound or cutting it shorter helps.</td></tr><tr><td>Over 5 minutes</td><td>Too long for most uses. Keep only the part you need.</td></tr></table></div></section>
<section><h2>Check your limit first</h2><p>You may have more room than you think, and a larger limit means a better picture. Discord, for example, <a href="https://support.discord.com/hc/en-us/articles/25444343291031-File-Attachments-FAQ">raised its free limit from 10 MB to 20 MB</a> in 2026. For 20 MB, choose “Other” and type 19.</p></section>`
      + faq([['Will the file be exactly 10 MB?', 'It will be a little under, so it is not refused for being slightly too large.'], PRIVATE, SLOW, BROWSER])
  },
  {
    file: 'uk-passport-photo-size.html', short: 'UK passport photo', nav: '', kind: 'photo', target: 200, goal: 'uk', accept: 'image/*',
    title: 'UK passport photo size: check your digital photo',
    h1: 'Check your UK passport photo size',
    lead: 'See if your digital photo meets the GOV.UK size rules, and shrink it if the file is too large.',
    body: `<section><h2>UK digital passport photo size</h2><div class="scroll"><table><tr><th>Rule</th><th>What GOV.UK asks for</th></tr><tr><td>Smallest size</td><td>600 pixels wide and 750 pixels tall</td></tr><tr><td>File size</td><td>Between 50 KB and 10 MB</td></tr><tr><td>Cropping</td><td>Do not crop it. The passport service does that for you.</td></tr><tr><td>What to include</td><td>Your head, shoulders and upper body</td></tr><tr><td>Age of photo</td><td>Taken in the last month</td></tr><tr><td>Background</td><td>Plain and light-coloured, with no other people or objects</td></tr></table></div>
<p>This page checks the file size and pixels only. It cannot judge your background, lighting or expression, so read the <a href="https://www.gov.uk/photos-for-passports">full GOV.UK rules</a> before you apply. This site is not connected to the UK government.</p></section>`
      + faq([['Can I take the photo on my phone?', 'Yes. GOV.UK says photos from a booth or shop are more likely to be accepted, so take care with the light and background. Ask someone else to take it.'], ['Can I wear glasses?', 'Only if you have to. They cannot be sunglasses or tinted, and there must be no glare or frame covering your eyes.'], ['My photo is under 50 KB. What can I do?', 'Use the original from your camera. Photos sent through chat apps are often shrunk, which makes them too small.'], PRIVATE])
  },
  {
    file: 'uk-visa-photo-size.html', short: 'UK visa photo', nav: '', kind: 'photo', target: 200, goal: 'ukvisa', accept: 'image/*',
    title: 'UK visa photo size: 50 KB to 6 MB, 600 × 750 pixels',
    h1: 'Check your UK visa photo size',
    lead: 'See if your photo meets the GOV.UK size rules for a visa application, and shrink it if it is over 6 MB.',
    body: `<section><h2>UK visa digital photo size</h2><div class="scroll"><table><tr><th>Rule</th><th>What GOV.UK asks for</th></tr><tr><td>Smallest size</td><td>600 pixels wide and 750 pixels tall</td></tr><tr><td>File size</td><td>Between 50 KB and 6 MB</td></tr><tr><td>File type</td><td>JPG or JPEG</td></tr><tr><td>Shape</td><td>Upright, so taller than it is wide</td></tr><tr><td>What to include</td><td>Your whole head and the top of your shoulders only</td></tr><tr><td>Editing</td><td>No filters or edits, and not mirrored or flipped</td></tr></table></div>
<p>A visa photo has a lower limit than a UK passport photo, which can be up to 10 MB. This page checks the file only, so read the <a href="https://www.gov.uk/guidance/how-to-take-a-photo-for-a-visa-application-or-permission">full GOV.UK visa photo rules</a> too. This site is not connected to the UK government.</p></section>`
      + faq([['My photo is a PNG. Will it work?', 'GOV.UK asks for a JPG. Choose your PNG here and download the JPG it makes.'], ['Can I use a selfie?', 'It is better to ask someone else. Many phones flip selfies like a mirror, and GOV.UK does not accept flipped photos.'], ['Can I use a photo of a printed photo?', 'No. GOV.UK does not accept a photo of another photo.'], PRIVATE])
  },
  {
    file: 'us-passport-photo-size.html', short: 'US passport photo', nav: '', kind: 'photo', target: 200, goal: 'us', accept: 'image/*',
    title: 'US passport photo file size for online renewal',
    h1: 'Check your US passport photo size',
    lead: 'Renewing online? See if your digital photo is between 54 KB and 10 MB, and shrink it if it is too large.',
    body: `<section><h2>Digital photo rules for online renewal</h2><div class="scroll"><table><tr><th>Rule</th><th>What the State Department asks for</th></tr><tr><td>File size</td><td>Between 54 KB and 10 MB</td></tr><tr><td>File type</td><td>JPG, PNG, HEIC or HEIF</td></tr><tr><td>Age of photo</td><td>Taken in the last 6 months</td></tr><tr><td>Background</td><td>Plain white or off-white, with no shadows or objects</td></tr><tr><td>Editing</td><td>No filters or retouching that change how you look</td></tr><tr><td>Source</td><td>An original digital photo, not a scan or a photo of a print</td></tr></table></div>
<p>This page checks the file size and type only. Read the <a href="https://travel.state.gov/content/travel/en/passports/how-apply/online-renewal-photo.html">full State Department photo rules</a> before you upload. This site is not connected to the US government.</p></section>
<section><h2>Applying for a US visa instead?</h2><p>Visa photos have different rules, including a square shape and a much smaller file size limit. Use the <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html">State Department’s visa photo page</a>, not the limits shown here.</p></section>`
      + faq([['Can I upload an iPhone photo?', 'Yes. HEIC, the usual iPhone photo type, is accepted, so you may not need to convert it. To check one here, open this page in Safari.'], ['My photo is under 54 KB. What can I do?', 'Use the original from your camera. Photos sent by text or chat apps are often shrunk.'], PRIVATE])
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
    <noscript><p class="warn">This tool needs JavaScript. Turn it on in your browser settings, then reload the page.</p></noscript>
    <p id="err" role="alert" hidden></p>
    <div id="controls" class="panel" style="padding:0" hidden>
      <p class="fname"><strong id="fname"></strong></p>
      <fieldset id="goals" hidden><legend>What is it for?</legend><div class="chips">${[['kb', 'A size limit'], ['uk', 'UK passport'], ['ukvisa', 'UK visa'], ['us', 'US passport']].map(([v, t]) => `<label><input type="radio" name="goal" value="${v}"${v === (p.goal || 'kb') ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>
      <fieldset id="sizeBox"><legend>Largest size allowed</legend><div class="chips" id="chips"></div></fieldset>
      <div class="row" id="customBox" hidden><label><span id="customUnit"></span><input type="number" id="custom" min="0" step="any" inputmode="decimal"></label></div>
      <details id="videoOpts"><summary>Keep part of the video, or remove sound</summary><div class="row"><label>Start, in seconds<input type="number" id="from" min="0" step="any" placeholder="0" inputmode="decimal"></label><label>End, in seconds<input type="number" id="to" min="0" step="any" placeholder="end" inputmode="decimal"></label></div><label id="muteBox"><input type="checkbox" id="mute">Remove the sound</label></details>
      <details id="photoOpts"><summary>Set the size in pixels</summary><div class="row"><label>Width<input type="number" id="w" min="1" max="6000" placeholder="any" inputmode="numeric"></label><label>Height<input type="number" id="h" min="1" max="6000" placeholder="any" inputmode="numeric"></label></div></details>
      <p id="plan" class="note"></p>
      <p id="making" class="note" role="status" hidden>Making your photo smaller…</p>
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
${SITE ? `<link rel="canonical" href="${SITE}/${p.file === 'index.html' ? '' : p.file}">\n` : ''}<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/style.css">
<script type="importmap">{"imports":{"mediabunny":"./assets/vendor/mediabunny.min.mjs"}}</script>
</head><body${p.plain ? ' class="plainpage"' : ''}>
<header class="top"><div class="wrap"><div class="bar1"><a class="brand" href="index.html">${NAME}</a><nav aria-label="Tools">${pages.filter(x => x.nav).map(x => `<a href="${x.file}"${x === p ? ' aria-current="page"' : ''}>${x.nav}</a>`).join('')}</nav></div>
<h1>${p.h1}</h1><p class="lead">${p.lead}</p></div></header>
<main class="wrap">${main}</main>
<footer><div class="wrap"><span>${NAME}</span>${pages.filter(x => x.short && x !== p).map(x => `<a href="${x.file}">${x.short}</a>`).join('')}<a href="privacy.html">Privacy</a></div></footer>
<script type="module" src="assets/ads.js"></script>${p.plain ? '' : '\n<script type="module" src="assets/app.js"></script>'}
</body></html>
`;
const AD = '<aside class="ad" aria-label="Advertisement" hidden><small>Advertisement</small></aside>';

for (const p of pages) {
  const body = typeof p.body === 'function' ? p.body() : p.body, cut = body.indexOf('</section>') + 10;
  writeFileSync(`public/${p.file}`, shell(p, tool(p) + AD + body.slice(0, cut) + AD + body.slice(cut)));
}
const privacy = {
  file: 'privacy.html', plain: true, title: 'Privacy policy', h1: 'Privacy policy',
  lead: 'Your photos and videos never leave your device. This page explains the little data that is involved in running the site.'
};
writeFileSync('public/privacy.html', shell(privacy, `
<section><p><strong>Last updated:</strong> ${POLICY_DATE}</p>
<h2>The short version</h2>
<ul><li>We never receive the photos or videos you choose.</li><li>You do not need an account, and we do not ask for your name or email.</li><li>We do not use analytics or tracking of our own.</li><li>Ads load only if you accept them.</li></ul></section>
<section><h2>Who we are</h2><p>${OWNER ? `${NAME} is run by ${OWNER}, who is` : `The operator of ${NAME} is`} responsible for the personal data described on this page. “We” and “us” mean the operator of this site.</p></section>
<section><h2>Your photos and videos</h2><p>When you choose a file, your browser opens it and makes the smaller copy on your own device. The file, its name and its contents are not sent to us or to anyone else. When you close the page, the site keeps no copy.</p>
<p>If you press Share, your device passes the new file to the app you choose. That app’s own privacy policy then applies.</p></section>
<section><h2>Data we do handle</h2>
<div class="scroll"><table><tr><th>Data</th><th>Why</th><th>Legal basis in the UK and EU</th><th>How long</th></tr>
<tr><td>Server logs, such as IP address, browser type, page and time. Our hosting provider records these.</td><td>To deliver the site and protect it from abuse</td><td>Legitimate interests: a secure, working site</td><td>For the period set by our hosting provider</td></tr>
<tr><td>Your ad choice, saved in your browser</td><td>So we do not ask you on every page</td><td>Needed to remember the choice you made</td><td>Until you clear your browser’s site data</td></tr>
<tr><td>Data used by our ad partner, if you accept ads</td><td>To show and measure ads that pay for the free tools</td><td>Your consent</td><td>Set by the ad partner</td></tr>
${CONTACT ? '<tr><td>Your email address and message, if you contact us</td><td>To answer you</td><td>Legitimate interests: replying to you</td><td>As long as needed to deal with your question</td></tr>' : ''}</table></div></section>
<section><h2>Ads and cookies</h2><p>This site does not set any cookies of its own. It may show ads from Adsterra. No ads load, and Adsterra receives nothing from this site, unless you press “Accept ads”.</p>
<p>If you accept, Adsterra and its partners may use cookies or similar technology and process data such as your IP address, browser and device details, approximate location and the pages you visit. They may use it to choose, limit and measure ads. Read <a href="https://adsterra.com/privacy-policy-managed/">Adsterra’s privacy policy</a> and <a href="https://adsterra.com/cookies/">cookie policy</a>.</p>
<p>The tools work the same if you reject ads. Changing to “Reject ads” stops new ads from loading. To remove cookies that are already set, clear them in your browser settings.</p>
<p id="adChoice" hidden><button class="btn plain small" type="button">Change my ad choice</button></p></section>
<section><h2>Who receives data</h2><p>Our hosting provider receives the server log data above. Adsterra and its partners receive data only if you accept ads. We may also share data if the law requires it. These companies may process data outside your country, including outside the UK and EU, under their own legal safeguards.</p></section>
<section><h2>Your rights in the UK and EU</h2><p>You can ask for a copy of your personal data, or ask for it to be corrected, deleted, restricted or moved to another service. You can object to our use of it, and you can withdraw your consent to ads at any time.</p>
<p>We usually cannot tell which log entries belong to you, so we may need more details to help. You can also complain to your data protection authority. In the UK, that is the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a>.</p></section>
<section><h2>Your rights in the US</h2><p>We do not sell personal data for money. If you accept ads, some state laws, including California’s, may treat passing data to an ad partner as “selling” or “sharing” it. You can opt out by choosing “Reject ads”. You may also have the right to see, correct or delete your data, and we will not treat you differently for using your rights.</p></section>
<section><h2>Children</h2><p>This site is for a general audience and is not aimed at children under 13. We do not knowingly collect their personal data.</p></section>
<section><h2>Links and changes</h2><p>This site links to others, such as government photo rules. Their own privacy policies apply there. If we change this policy, we will update this page and the date at the top.</p></section>
${CONTACT ? `<section><h2>Contact us</h2><p>For privacy questions, or to use your rights, email <a href="mailto:${CONTACT}">${CONTACT}</a>.</p></section>` : ''}`));
// Shown for a wrong address. Its links start with / because the wrong address can be at any depth.
const lost = {file: '404.html', plain: true, title: 'Page not found', h1: 'Page not found', lead: 'That page is not here. Pick a tool below, or start from the home page.'};
writeFileSync('public/404.html', shell(lost, `<section><h2>Tools</h2><ul class="links">${pages.filter(p => p.short).map(p => `<li><a href="${p.file}">${p.short}</a></li>`).join('')}</ul></section>`)
  .replace(/<link rel="canonical"[^>]*>\n/, '').replace(/(href|src)="(?!https?:|\/|#|data:)/g, '$1="/').replace('"./assets', '"/assets'));
if (SITE) {
  writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages, privacy].map(p => `<url><loc>${SITE}/${p.file === 'index.html' ? '' : p.file}</loc></url>`).join('')}</urlset>\n`);
  writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}
console.log(`Built ${pages.length + 1} pages.`);
if (!SITE) console.log('Still to fill in: SITE (your address).');
if (!OWNER) console.log('Still to fill in: OWNER (your name or business name).');
if (!CONTACT) console.log('Still to fill in: CONTACT (privacy email).');
