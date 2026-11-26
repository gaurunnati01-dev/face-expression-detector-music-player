/**
 * AURA SYNC — AI MOOD DJ (SOCKET.IO CLIENT)
 * Handles live socket communication, AI commentary, and conversational chat
 */

(function (global) {
  class DJChatLounge {
    constructor() {
      this.socket = (typeof io !== "undefined") ? io() : null;
      this.messagesContainer = document.getElementById("djChatMessages");
      this.inputForm = document.getElementById("djInputForm");
      this.inputField = document.getElementById("djInputText");
      this.drawer = document.getElementById("djDrawer");
      this.btnToggle = document.getElementById("btnToggleDJ");
      this.btnClose = document.getElementById("btnCloseDJ");
      this.promptChips = document.querySelectorAll(".prompt-chip, .prompt-btn");
      this.heroCommentaryText = document.getElementById("djCommentaryText");
      this.notificationDot = document.getElementById("djNotificationDot");

      this.init();
    }

    init() {
      // Toggle Drawer
      if (this.btnToggle) {
        this.btnToggle.addEventListener("click", () => this.toggleDrawer());
      }
      if (this.btnClose) {
        this.btnClose.addEventListener("click", () => this.closeDrawer());
      }

      // Quick prompt chips
      this.promptChips.forEach((chip) => {
        chip.addEventListener("click", () => {
          const text = chip.getAttribute("data-prompt");
          if (text) this.sendMessage(text);
        });
      });

      // Submit chat form
      if (this.inputForm) {
        this.inputForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const msg = this.inputField.value.trim();
          if (msg) {
            this.sendMessage(msg);
            this.inputField.value = "";
          }
        });
      }

      // Setup Socket listeners
      if (this.socket) {
        this.socket.on("ai-message-response", (data) => {
          this.appendMessage("dj", data.content || data, data.timestamp);
        });

        this.socket.on("dj-mood-reaction", (data) => {
          if (data && data.commentary && this.heroCommentaryText) {
            this.heroCommentaryText.textContent = `"${data.commentary}"`;
            this.appendMessage("dj", `Detected your ${data.emotion} vibe: ${data.commentary}`);
          }
        });
      }
    }

    toggleDrawer() {
      if (!this.drawer) return;
      const isOpen = this.drawer.classList.contains("open");
      if (isOpen) {
        this.closeDrawer();
      } else {
        this.openDrawer();
      }
    }

    openDrawer() {
      if (this.drawer) {
        this.drawer.classList.add("open");
        if (this.notificationDot) this.notificationDot.style.display = "none";
        this.scrollToBottom();
      }
    }

    closeDrawer() {
      if (this.drawer) this.drawer.classList.remove("open");
    }

    sendMessage(text) {
      this.appendMessage("user", text);

      if (this.socket) {
        this.socket.emit("ai-message", text);
      } else {
        setTimeout(() => {
          this.appendMessage("dj", "I'm vibing with your message! Keep the beat flowing.");
        }, 600);
      }
    }

    emitEmotionUpdate(emotion, confidence) {
      if (this.socket) {
        this.socket.emit("emotion-detected", { emotion, confidence });
      }
    }

    appendMessage(role, content, time) {
      if (!this.messagesContainer) return;

      const timeStr = time || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const msgDiv = document.createElement("div");
      msgDiv.className = `chat-msg ${role === "user" ? "msg-user" : "msg-dj"}`;

      msgDiv.innerHTML = `
        <div class="msg-avatar">${role === "user" ? "👤" : "🤖"}</div>
        <div class="msg-content">
          <p>${this.escapeHtml(content)}</p>
          <span class="msg-time">${timeStr}</span>
        </div>
      `;

      this.messagesContainer.appendChild(msgDiv);
      this.scrollToBottom();

      // Show notification dot if drawer is closed and DJ sent a message
      if (role === "dj" && this.drawer && !this.drawer.classList.contains("open") && this.notificationDot) {
        this.notificationDot.style.display = "inline-block";
      }
    }

    scrollToBottom() {
      if (this.messagesContainer) {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
      }
    }

    escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
  }

  global.DJChatLounge = DJChatLounge;
})(window);
