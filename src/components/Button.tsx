import { useState } from "react";

// Tentukan tipe data props (opsional, disarankan jika pakai TypeScript)
interface ButtonProps {
  text?: string;
  initialCount?: number;
}

const Button = ({ text = "Tombol dari Remote", initialCount = 0 }: ButtonProps) => {
  // Gunakan initialCount sebagai nilai awal state
  const [count, setCount] = useState(Number(initialCount));

  return (
    <div style={{ border: '1px dashed gray', padding: '10px', margin: '10px 0' }}>
      <h1>Count: {count}</h1>
      <button 
        style={{ background: 'blue', color: 'white', padding: '10px', cursor: 'pointer' }} 
        onClick={() => setCount(count + 1)}
      >
        {text} {/* Menggunakan props text di sini */}
      </button>
    </div>
  );
};

export default Button;