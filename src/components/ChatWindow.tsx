// src/components/ChatWindow.tsx
import { useState, useEffect, useRef } from "react";

interface WindowProps {
  open?: string | boolean; // r2wc akan mengirimkan atribut HTML berupa string atau boolean
}

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
}

const ChatWindow = ({ open }: WindowProps) => {
  // State internal untuk menangani skema TANPA props (Tombol Eksternal)
  const [internalOpen, setInternalOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "bot", text: "Halo! Saya bisa dibuka pakai tombol maupun langsung lewat props!" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Cek apakah user sedang mengontrol Chat via PROPS atau tidak
  const isControlled = open !== undefined;

  // Logika penentu: Jika pakai props ambil dari props, jika tidak ambil dari state internal
  const isOpen = isControlled ? (open === "true" || open === true) : internalOpen;

  useEffect(() => {
    // JIKA TANPA PROPS: Dengarkan sinyal global dari <chat-trigger>
    if (!isControlled) {
      const handleToggle = () => setInternalOpen((prev) => !prev);
      window.addEventListener("TOGGLE_CHAT_BOT", handleToggle);
      return () => window.removeEventListener("TOGGLE_CHAT_BOT", handleToggle);
    }
  }, [isControlled]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);

    // Tambah pesan user ke UI terlebih dahulu
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text },
    ]);
    setInput("");

    try {
      // Kirim pesan ke JSONPlaceholder sebagai simulasi API chat
      const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "chat-message", body: text, userId: 1 }),
      });
      const data = await res.json();

      // Balasan bot sederhana berdasarkan response API
      const reply = `Pesan diterima (id: ${data?.id ?? "-"}). Isi: ${text}`;
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "bot", text: reply },
      ]);
    } catch (err) {
      console.error("Gagal mengirim ke API:", err);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 2, role: "bot", text: "Maaf, gagal mengirim pesan. Coba lagi." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    // Auto scroll ke bawah setiap ada pesan baru
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '100px',
      right: '30px',
      width: '350px',
      height: '450px',
      background: 'white',
      borderRadius: '10px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 9999,
      fontFamily: 'sans-serif'
    }}>
      <div style={{ background: '#007bff', color: 'white', padding: '15px', borderRadius: '10px 10px 0 0' }}>
        <strong>AI Chat Bot</strong>
      </div>
      <div ref={scrollRef} style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              maxWidth: '80%',
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              background: m.role === 'user' ? '#e6f0ff' : '#f1f1f1',
              padding: '8px 10px',
              borderRadius: '8px',
              wordBreak: 'break-word',
            }}
          >
            {m.text}
          </div>
        ))}
      </div>
      <div style={{ padding: '10px', borderTop: '1px solid #eee', display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan..."
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            outline: 'none',
          }}
          disabled={sending}
        />
        <button
          onClick={handleSend}
          disabled={sending || !input.trim()}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '10px 14px',
            borderRadius: '6px',
            cursor: sending || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          {sending ? 'Mengirim...' : 'Kirim'}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;