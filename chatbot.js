
(() => {
  const API_URL = "/api/chat";

  const styles = `
    #cognix-chat-button {
      position: fixed;
      right: 25px;
      bottom: 25px;
      z-index: 99999;
      width: 62px;
      height: 62px;
      border: 0;
      border-radius: 50%;
      background: linear-gradient(135deg,#2563eb,#7c3aed);
      color: white;
      font-size: 26px;
      cursor: pointer;
      box-shadow: 0 8px 30px #2563eb66;
    }
    #cognix-chat {
      position: fixed;
      right: 25px;
      bottom: 100px;
      z-index: 99999;
      width: min(370px,calc(100vw - 30px));
      height: 510px;
      max-height: calc(100dvh - 125px);
      display: none;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid #34436a;
      border-radius: 20px;
      background: #10182c;
      color: #f8fafc;
      font-family: Arial,sans-serif;
      box-shadow: 0 20px 65px #0009;
    }
    #cognix-chat.open { display:flex; }
    .cx-header {
      padding: 18px;
      background: linear-gradient(120deg,#172e65,#48247b);
      display:flex;
      justify-content:space-between;
      align-items:center;
    }
    .cx-header strong { font-size:17px; }
    .cx-header small { display:block;margin-top:5px;color:#cbd5e1; }
    #cx-close {
      border:0;background:transparent;color:white;
      font-size:25px;cursor:pointer;
    }
    #cx-messages {
      flex:1;overflow-y:auto;padding:16px;
      display:flex;flex-direction:column;gap:12px;
    }
    .cx-message {
      max-width:85%;padding:11px 13px;border-radius:14px;
      font-size:13px;line-height:1.55;white-space:pre-wrap;
      overflow-wrap:anywhere;
    }
    .cx-bot { align-self:flex-start;background:#202d49; }
    .cx-user {
      align-self:flex-end;
      background:linear-gradient(135deg,#2563eb,#6841c7);
    }
    .cx-form {
      display:flex;gap:8px;padding:12px;
      border-top:1px solid #34415b;
    }
    #cx-input {
      flex:1;min-width:0;padding:12px;border-radius:12px;
      border:1px solid #42516d;background:#1b2740;
      color:white;outline:none;font-size:13px;
    }
    #cx-send {
      border:0;border-radius:12px;padding:0 16px;
      color:white;background:#3867ed;cursor:pointer;
    }
    #cx-send:disabled { opacity:.5;cursor:wait; }
    .cx-footer {
      padding:0 12px 10px;text-align:center;
      color:#94a3b8;font-size:10px;
    }
  `;

  const style = document.createElement("style");
  style.textContent = styles;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "cognix-chat-button";
  button.type = "button";
  button.setAttribute("aria-label", "Open Cognix assistant");
  button.textContent = "✦";

  const panel = document.createElement("section");
  panel.id = "cognix-chat";
  panel.setAttribute("aria-label", "Cognix AI assistant");
  panel.innerHTML = `
    <div class="cx-header">
      <div>
        <strong>✦ Cognix Assistant</strong>
        <small>AI Business Solutions · Online</small>
      </div>
      <button id="cx-close" type="button" aria-label="Close chat">×</button>
    </div>
    <div id="cx-messages" aria-live="polite">
      <div class="cx-message cx-bot">
        Hello! Welcome to Cognix. 👋
        I can help you discover how AI automation could improve your business.
        What challenge are you currently facing?
      </div>
    </div>
    <form class="cx-form" id="cx-form">
      <input id="cx-input" maxlength="1500" placeholder="Ask about business automation..." autocomplete="off" required>
      <button id="cx-send" type="submit">Send</button>
    </form>
    <div class="cx-footer">Powered by Cognix AI</div>
  `;

  document.body.append(button, panel);

  const messages = panel.querySelector("#cx-messages");
  const input = panel.querySelector("#cx-input");
  const send = panel.querySelector("#cx-send");

  function addMessage(text, type) {
    const message = document.createElement("div");
    message.className = `cx-message cx-${type}`;
    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }

  button.addEventListener("click", () => {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) input.focus();
  });

  panel.querySelector("#cx-close").addEventListener("click", () => {
    panel.classList.remove("open");
  });

  panel.querySelector("#cx-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = input.value.trim();
    if (!message || send.disabled) return;

    addMessage(message, "user");
    input.value = "";
    send.disabled = true;
    send.textContent = "...";

    const loading = document.createElement("div");
    loading.className = "cx-message cx-bot";
    loading.textContent = "Thinking...";
    messages.appendChild(loading);
    messages.scrollTop = messages.scrollHeight;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });

      const data = await response.json();
      loading.remove();

      if (!response.ok) {
        throw new Error(data.error || "The assistant is temporarily unavailable.");
      }

      addMessage(data.reply || "I couldn't generate a response. Please try again.", "bot");
    } catch (error) {
      loading.remove();
      addMessage(error.message || "Connection problem. Please try again.", "bot");
    } finally {
      send.disabled = false;
      send.textContent = "Send";
      input.focus();
    }
  });
})();

