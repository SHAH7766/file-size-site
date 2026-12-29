/* ADS
   Paste ONE Adsterra banner code between the backticks below. It then shows on every page.
   While it is empty there are no ads and no cookie banner.
   Once filled, ads load only after a visitor presses "Accept ads". */
const AD_CODE = ``;
const AD_WIDTH = 300, AD_HEIGHT = 250;

const slots = document.querySelectorAll('.ad');
const saved = v => { try { if (v) localStorage.setItem('ads', v); return localStorage.getItem('ads'); } catch { return v || null; } };
function show(choice) {
  for (const s of slots) {
    s.querySelector('iframe')?.remove();
    s.hidden = choice !== 'yes';
    if (choice !== 'yes') continue;
    const f = document.createElement('iframe');
    f.title = 'Advertisement'; f.width = AD_WIDTH; f.height = AD_HEIGHT;
    // The sandbox keeps ad code from reading the visitor's files on this page.
    f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
    f.srcdoc = '<body style="margin:0;text-align:center">' + AD_CODE;
    s.append(f);
  }
}
if (AD_CODE.trim()) {
  const bar = document.createElement('div');
  bar.id = 'consent'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Ad choices');
  bar.innerHTML = `<div><p>Ads keep this tool free. If you accept, Adsterra and its partners may use cookies and process your data. The tool works the same either way. <a href="privacy.html">Privacy</a></p>
    <button class="btn plain small" data-c="no">Reject ads</button><button class="btn plain small" data-c="yes">Accept ads</button></div>`;
  document.body.append(bar);
  bar.onclick = e => { const c = e.target.dataset.c; if (c) { show(saved(c)); bar.hidden = true; } };
  const c = saved();
  bar.hidden = !!c;
  if (c) show(c);
  const again = document.getElementById('adChoice');
  if (again) { again.hidden = false; again.querySelector('button').onclick = () => bar.hidden = false; }
}
