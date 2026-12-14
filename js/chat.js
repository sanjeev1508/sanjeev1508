// Xan — the portfolio's AI assistant. Same /api/chat contract and the same knowledge whichever House is chosen;
// the companion (js/companion.js) is its entry point, main.js wires the click.
export function initChat({ onToggle } = {}) {
  const raven = document.getElementById('xan-companion');
  const modal = document.getElementById('xan-chat-modal');
  const closeBtn = document.getElementById('xan-close-btn');
  const input = document.getElementById('xan-chat-input');
  const sendBtn = document.getElementById('xan-send-btn');
  const messages = document.getElementById('xan-chat-messages');
  const chips = document.getElementById('xan-chips');
  if (!raven || !modal) return null;

  const history = [];
  const open = () => { modal.classList.add('open'); raven.setAttribute('aria-expanded', 'true'); onToggle?.(true); setTimeout(() => input.focus(), 120); };
  const close = () => { modal.classList.remove('open'); raven.setAttribute('aria-expanded', 'false'); onToggle?.(false); raven.focus({ preventScroll: true }); };
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  // model output is untrusted: escape everything, then allow only **bold** and line breaks
  const safe = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  const append = (text, who) => {
    const d = document.createElement('div');
    d.className = 'xan-message ' + (who === 'user' ? 'xan-user' : 'xan-ai');
    if (who === 'user') d.textContent = text; else d.innerHTML = safe(text);
    messages.appendChild(d); messages.scrollTop = messages.scrollHeight; return d;
  };
  const typing = () => {
    const d = document.createElement('div'); d.className = 'xan-message xan-ai xan-typing-indicator';
    d.innerHTML = '<div class="xan-typing"><div class="xan-dot"></div><div class="xan-dot"></div><div class="xan-dot"></div></div>';
    messages.appendChild(d); messages.scrollTop = messages.scrollHeight; return d;
  };

  async function send() {
    const text = input.value.trim(); if (!text) return;
    append(text, 'user'); input.value = ''; input.disabled = true; sendBtn.disabled = true;
    history.push({ role: 'user', content: text });
    const t = typing();
    try {
      const local = ['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol === 'file:';
      const res = await fetch(local ? 'http://127.0.0.1:8000/api/chat' : '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
      t.remove();
      if (res.ok) { const data = await res.json(); append(data.reply, 'ai'); history.push({ role: 'assistant', content: data.reply }); }
      else { console.error('Xan API Error:', await res.text()); append('The raven could not reach the maester just now. Please try again in a moment.', 'ai'); }
    } catch (err) {
      t.remove(); console.error('Xan Chat Fetch Error:', err); append('The raven got lost on the way: a network error occurred.', 'ai');
    } finally { input.disabled = false; sendBtn.disabled = false; input.focus(); }
  }
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  chips?.querySelectorAll('.xan-chip').forEach((c) => c.addEventListener('click', () => { input.value = c.textContent; chips.classList.add('hidden'); send(); }));
  return { open, close, isOpen: () => modal.classList.contains('open'), modal };
}
