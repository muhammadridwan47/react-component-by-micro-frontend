// src/components/ChatTrigger.tsx
interface TriggerProps {
  text?: string;
}

const ChatTrigger = ({ text = "💬 Chat" }: TriggerProps) => {
  const toggleChat = () => {
    // Kirim sinyal global ke browser bahwa tombol ditekan
    const event = new CustomEvent("TOGGLE_CHAT_BOT");
    window.dispatchEvent(event);
  };

  return (
    <button 
      onClick={toggleChat}
      style={{
        padding: '12px 24px',
        background: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        cursor: 'pointer',
        boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
      }}
    >
      {text}
    </button>
  );
};

export default ChatTrigger;