/* ==========================================================================
   AgriConnect — messaging.js
   Chat interface: conversation list, message window, sending, emoji picker.
   Messages persist in localStorage for demonstration.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('chatApp');
  if (!root) return;

  /* Load or seed conversations */
  let conversations = AC.store.get('conversations', AC.data.conversations.map((c) => ({ ...c, initialMsgs: undefined })));
  let activeId = conversations[0] ? conversations[0].id : null;

  const listEl = document.getElementById('chatList');
  const mainEl = document.getElementById('chatMain');

  /* ----------------------------------------------------------------------
     Render conversation list
     ---------------------------------------------------------------------- */
  function renderList(filter = '') {
    const list = conversations.filter((c) => c.name.toLowerCase().includes(filter.toLowerCase()));
    listEl.innerHTML = list.map((c) => {
      const last = c.msgs[c.msgs.length - 1] || { text: '', time: '' };
      return `
        <div class="chat-item ${c.id === activeId ? 'active' : ''}" data-cid="${c.id}">
          <img src="${AC.img(c.avatar, 'square')}" alt="${AC.escape(c.name)}">
          <div class="ci-body">
            <div class="ci-top"><b>${AC.escape(c.name)}</b><small>${AC.escape(last.time || '')}</small></div>
            <div class="ci-preview">${AC.escape(last.text || '')}</div>
          </div>
          ${c.unread ? `<span class="ci-unread">${c.unread}</span>` : ''}
        </div>`;
    }).join('') || '<p class="text-muted" style="padding:20px">No conversations found.</p>';

    listEl.querySelectorAll('.chat-item').forEach((item) =>
      item.addEventListener('click', () => {
        activeId = Number(item.getAttribute('data-cid'));
        const conv = conversations.find((c) => c.id === activeId);
        if (conv) { conv.unread = 0; save(); }
        renderList(document.getElementById('contactSearch').value);
        renderChat();
        root.classList.remove('view-list');
      }));
  }

  /* ----------------------------------------------------------------------
     Render active conversation
     ---------------------------------------------------------------------- */
  function renderChat() {
    const conv = conversations.find((c) => c.id === activeId);
    if (!conv) { mainEl.innerHTML = '<div class="state-box"><div class="state-ico"><i class="fa-solid fa-comments"></i></div><h3>Select a conversation</h3><p>Choose a contact from the list to start messaging.</p></div>'; return; }

    mainEl.innerHTML = `
      <div class="chat-head">
        <img src="${AC.img(conv.avatar, 'square')}" alt="${AC.escape(conv.name)}">
        <div><b>${AC.escape(conv.name)}</b><small>Online</small></div>
        <div class="ch-actions">
          <button class="btn-icon" title="Call" data-demo-action data-demo-title="Call feature" data-demo-msg="Voice calling is a demonstration only."><i class="fa-solid fa-phone"></i></button>
          <button class="btn-icon" title="View profile" onclick="window.location.href='farmer-profile.html'"><i class="fa-solid fa-circle-info"></i></button>
        </div>
      </div>
      <div class="chat-scroll" id="chatScroll">
        <span class="day-sep">Today</span>
        ${conv.msgs.map((m) => `
          <div class="msg ${m.me ? 'out' : 'in'}">
            <div class="bubble">${AC.escape(m.text)}</div>
            <span class="msg-time">${AC.escape(m.time)}</span>
          </div>`).join('')}
      </div>
      <div class="chat-input">
        <button class="ci-btn" id="emojiBtn" title="Emoji"><i class="fa-regular fa-face-smile"></i></button>
        <button class="ci-btn" title="Attach" data-demo-action data-demo-title="Attachments" data-demo-msg="File attachments are a demonstration only."><i class="fa-solid fa-paperclip"></i></button>
        <textarea id="msgInput" placeholder="Type your message..."></textarea>
        <button class="ci-btn ci-send" id="sendBtn" title="Send"><i class="fa-solid fa-paper-plane"></i></button>
      </div>`;

    const scroll = document.getElementById('chatScroll');
    scroll.scrollTop = scroll.scrollHeight;

    // Send message
    const send = () => {
      const input = document.getElementById('msgInput');
      const text = input.value.trim();
      if (!text) return;
      conv.msgs.push({ me: true, text, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) });
      save();
      input.value = '';
      renderChat();
      renderList(document.getElementById('contactSearch').value);
      // Simulated auto-reply
      setTimeout(() => {
        conv.msgs.push({ me: false, text: 'Thanks for your message! I will get back to you shortly.', time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) });
        save(); renderChat(); renderList(document.getElementById('contactSearch').value);
        if (AC.toast) AC.toast(conv.name, 'New reply received.', 'info', 2000);
      }, 1600);
    };
    document.getElementById('sendBtn').addEventListener('click', send);
    document.getElementById('msgInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

    // Emoji picker
    const emojis = ['😀', '😊', '👍', '🙏', '🌱', '🌾', '🚜', '🐔', '💚', '🙌', '📦', '💰'];
    document.getElementById('emojiBtn').addEventListener('click', () => {
      const existing = document.querySelector('.emoji-panel');
      if (existing) { existing.remove(); return; }
      const panel = document.createElement('div');
      panel.className = 'emoji-panel';
      panel.innerHTML = emojis.map((e) => `<button type="button">${e}</button>`).join('');
      panel.querySelectorAll('button').forEach((b) =>
        b.addEventListener('click', () => { const i = document.getElementById('msgInput'); i.value += b.textContent; i.focus(); }));
      document.querySelector('.chat-main').style.position = 'relative';
      document.querySelector('.chat-main').appendChild(panel);
    });
  }

  function save() { AC.store.set('conversations', conversations); }

  /* ----------------------------------------------------------------------
     Search contacts
     ---------------------------------------------------------------------- */
  const search = document.getElementById('contactSearch');
  search && search.addEventListener('input', (e) => renderList(e.target.value));

  /* Mobile: back to list */
  const backBtn = document.getElementById('chatBack');
  backBtn && backBtn.addEventListener('click', () => root.classList.add('view-list'));

  /* ----------------------------------------------------------------------
     Initial render
     ---------------------------------------------------------------------- */
  if (window.matchMedia('(max-width: 1024px)').matches) root.classList.add('view-list');
  renderList();
  renderChat();
});
