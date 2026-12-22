
(() => {
  const API_URL = "/api/chat";

  // Conversation memory for the current browser session
  let conversationHistory = [];
  let isOpen = false;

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
      transition: transform .2s ease,box-shadow .2s ease;
    }

    #cognix-chat-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 35px #2563eb88;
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

    #cognix-chat.open {
      display: flex;
    }

    .cx-header {
      padding: 18px;
      background: linear-gradient(120deg,#172e65,#48247b);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cx-header strong {
      font-size: 17px;
    }

    .cx-header small {
      display: block;
      margin-top: 5px;
      color: #cbd5e1;
    }

    #cx-close {
      border: 0;
      background: transparent;
      color: white;
      font-size: 25px;
      cursor: pointer;
    }

    #cx-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }

    .cx-message {
      max-width: 85%;
      padding: 11px 13px;
      border-radius: 14px;
      font-size: 13px;
      line-height: 1.55;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .cx-bot {
      align-self: flex-start;
      background: #202d49;
    }

    .cx-user {
      align-self: flex-end;
      background: linear-gradient(135deg,#2563eb,#6841c7);
    }

    .cx-form {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid #34415b;
    }

    #cx-input {
      flex: 1;
      min-width: 0;
      padding: 12px;
      border-radius: 12px;
      border: 1px solid #42516d;
      background: #1b2740;
      color: white;
      outline: none;
      font-size: 13px;
    }

    #cx-input:focus {
      border-color: #5684ff;
    }

    #cx-send {
      border: 0;
      border-radius: 12px;
      padding: 0 16px;
      color: white;
      background: #3867ed;
      cursor: pointer;
    }

    #cx-send:disabled {
      opacity: .5;
      cursor: wait;
    }

    .cx-footer {
      padding: 0 12px 10px;
      text-align: center;
      color: #94a3b8;
      font-size: 10px;
    }

    @media(max-width:480px) {
      #cognix-chat-button {
        right: 18px;
        bottom: 18px;
      }

      #cognix-chat {
        right: 15px;
        bottom: 90px;
      }
    }
  `;

  // Add chatbot styling
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.appendChild(style);

  // Floating chatbot button
  const button = document.createElement("button");
  button.id = "cognix-chat-button";
  button.type = "button";
  button.setAttribute("aria-label", "Open Cognix assistant");
  button.setAttribute("aria-expanded", "false");
  button.textContent = "✦";

  // Chat window
  const panel = document.createElement("section");
  panel.id = "cognix-chat";
  panel.setAttribute("aria-label", "Cognix AI assistant");

  panel.innerHTML = `
    <div class="cx-header">
      <div>
        <strong>✦ Cognix Assistant</strong>
        <small>AI Business Consultant</small>
      </div>
      <button id="cx-close" type="button" aria-label="Close chat">×</button>
    </div>

    <div id="cx-messages" aria-live="polite">
      <div class="cx-message cx-bot">
        Hello! Welcome to COGNIX. 👋

        We help manufacturing companies, real estate businesses,
        law firms and small businesses improve their operations
        through AI automation.

        What type of business do you run, and what would you
        like to improve?
      </div>
    </div>

    <form class="cx-form" id="cx-form">
      <input
        id="cx-input"
        maxlength="1500"
        placeholder="Tell us about your business..."
        autocomplete="off"
        required
      >
      <button id="cx-send" type="submit">Send</button>
    </form>

    <div class="cx-footer">
      Powered by COGNIX AI
    </div>
  `;

  document.body.append(button, panel);

  const messages = panel.querySelector("#cx-messages");
  const input = panel.querySelector("#cx-input");
  const send = panel.querySelector("#cx-send");

  // Add message safely
  function addMessage(text, type) {
    const messageElement = document.createElement("div");

    messageElement.className = `cx-message cx-${type}`;
    messageElement.textContent = text;

    messages.appendChild(messageElement);
    messages.scrollTop = messages.scrollHeight;
  }

  // Open and close chat
  function toggleChat() {
    isOpen = !isOpen;

    panel.classList.toggle("open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      input.focus();
    }
  }

  button.addEventListener("click", toggleChat);

  panel.querySelector("#cx-close").addEventListener("click", () => {
    isOpen = false;
    panel.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  });

  // Submit user message
  panel.querySelector("#cx-form").addEventListener(
    "submit",
    async (event) => {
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
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message,
            history: conversationHistory
          })
        });

        const data = await response.json();

        loading.remove();

        if (!response.ok) {
          throw new Error(
            data.error || "The assistant is temporarily unavailable."
          );
        }

        if (!data.reply) {
          throw new Error("The assistant returned an empty response.");
        }

        // Save both sides of the conversation
        conversationHistory.push(
          {
            role: "user",
            text: message
          },
          {
            role: "model",
            text: data.reply
          }
        );

        // Keep only the latest 12 messages
        conversationHistory = conversationHistory.slice(-12);

        addMessage(data.reply, "bot");

      } catch (error) {
        loading.remove();

        addMessage(
          error.message || "Connection problem. Please try again.",
          "bot"
        );

      } finally {
        send.disabled = false;
        send.textContent = "Send";
        input.focus();
      }
    }
  );

})();

(() => {
  const API_URL = "/api/chat";

  // Conversation memory for the current browser session
  let conversationHistory = [];
  let isOpen = false;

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
      transition: transform .2s ease,box-shadow .2s ease;
    }

    #cognix-chat-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 35px #2563eb88;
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

    #cognix-chat.open {
      display: flex;
    }

    .cx-header {
      padding: 18px;
      background: linear-gradient(120deg,#172e65,#48247b);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cx-header strong {
      font-size: 17px;
    }

    .cx-header small {
      display: block;
      margin-top: 5px;
      color: #cbd5e1;
    }

    #cx-close {
      border: 0;
      background: transparent;
      color: white;
      font-size: 25px;
      cursor: pointer;
    }

    #cx-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }

    .cx-message {
      max-width: 85%;
      padding: 11px 13px;
      border-radius: 14px;
      font-size: 13px;
      line-height: 1.55;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .cx-bot {
      align-self: flex-start;
      background: #202d49;
    }

    .cx-user {
      align-self: flex-end;
      background: linear-gradient(135deg,#2563eb,#6841c7);
    }

    .cx-form {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid #34415b;
    }

    #cx-input {
      flex: 1;
      min-width: 0;
      padding: 12px;
      border-radius: 12px;
      border: 1px solid #42516d;
      background: #1b2740;
      color: white;
      outline: none;
      font-size: 13px;
    }

    #cx-input:focus {
      border-color: #5684ff;
    }

    #cx-send {
      border: 0;
      border-radius: 12px;
      padding: 0 16px;
      color: white;
      background: #3867ed;
      cursor: pointer;
    }

    #cx-send:disabled {
      opacity: .5;
      cursor: wait;
    }

    .cx-footer {
      padding: 0 12px 10px;
      text-align: center;
      color: #94a3b8;
      font-size: 10px;
    }

    @media(max-width:480px) {
      #cognix-chat-button {
        right: 18px;
        bottom: 18px;
      }

      #cognix-chat {
        right: 15px;
        bottom: 90px;
      }
    }
  `;

  // Add chatbot styling
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.appendChild(style);

  // Floating chatbot button
  const button = document.createElement("button");
  button.id = "cognix-chat-button";
  button.type = "button";
  button.setAttribute("aria-label", "Open Cognix assistant");
  button.setAttribute("aria-expanded", "false");
  button.textContent = "✦";

  // Chat window
  const panel = document.createElement("section");
  panel.id = "cognix-chat";
  panel.setAttribute("aria-label", "Cognix AI assistant");

  panel.innerHTML = `
    <div class="cx-header">
      <div>
        <strong>✦ Cognix Assistant</strong>
        <small>AI Business Consultant</small>
      </div>
      <button id="cx-close" type="button" aria-label="Close chat">×</button>
    </div>

    <div id="cx-messages" aria-live="polite">
      <div class="cx-message cx-bot">
        Hello! Welcome to COGNIX. 👋

        We help manufacturing companies, real estate businesses,
        law firms and small businesses improve their operations
        through AI automation.

        What type of business do you run, and what would you
        like to improve?
      </div>
    </div>

    <form class="cx-form" id="cx-form">
      <input
        id="cx-input"
        maxlength="1500"
        placeholder="Tell us about your business..."
        autocomplete="off"
        required
      >
      <button id="cx-send" type="submit">Send</button>
    </form>

    <div class="cx-footer">
      Powered by COGNIX AI
    </div>
  `;

  document.body.append(button, panel);

  const messages = panel.querySelector("#cx-messages");
  const input = panel.querySelector("#cx-input");
  const send = panel.querySelector("#cx-send");

  // Add message safely
  function addMessage(text, type) {
    const messageElement = document.createElement("div");

    messageElement.className = `cx-message cx-${type}`;
    messageElement.textContent = text;

    messages.appendChild(messageElement);
    messages.scrollTop = messages.scrollHeight;
  }

  // Open and close chat
  function toggleChat() {
    isOpen = !isOpen;

    panel.classList.toggle("open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      input.focus();
    }
  }

  button.addEventListener("click", toggleChat);

  panel.querySelector("#cx-close").addEventListener("click", () => {
    isOpen = false;
    panel.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  });

  // Submit user message
  panel.querySelector("#cx-form").addEventListener(
    "submit",
    async (event) => {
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
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message,
            history: conversationHistory
          })
        });

        const data = await response.json();

        loading.remove();

        if (!response.ok) {
          throw new Error(
            data.error || "The assistant is temporarily unavailable."
          );
        }

        if (!data.reply) {
          throw new Error("The assistant returned an empty response.");
        }

        // Save both sides of the conversation
        conversationHistory.push(
          {
            role: "user",
            text: message
          },
          {
            role: "model",
            text: data.reply
          }
        );

        // Keep only the latest 12 messages
        conversationHistory = conversationHistory.slice(-12);

        addMessage(data.reply, "bot");

      } catch (error) {
        loading.remove();

        addMessage(
          error.message || "Connection problem. Please try again.",
          "bot"
        );

      } finally {
        send.disabled = false;
        send.textContent = "Send";
        input.focus();
      }
    }
  );

})();
