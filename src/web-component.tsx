// src/web-component.tsx
import r2wc from '@r2wc/react-to-web-component';
import ChatTrigger from './components/ChatTrigger';
import ChatWindow from './components/ChatWindow';

// Daftarkan Tombol (tetap sama seperti sebelumnya)
const WebChatTrigger = r2wc(ChatTrigger, { props: { text: "string" } });
if (!customElements.get('chat-trigger')) {
  customElements.define('chat-trigger', WebChatTrigger);
}

// Daftarkan Jendela Chat dengan PROPS 'open'
const WebChatWindow = r2wc(ChatWindow, {
  props: {
    open: "string" // Kita terima string agar aman saat di-render lewat HTML biasa
  }
});
if (!customElements.get('chat-window')) {
  customElements.define('chat-window', WebChatWindow);
}