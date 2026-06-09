# Remote App - Micro Frontend dengan Module Federation

Dokumentasi lengkap untuk membangun, mendeploy, dan menggunakan micro frontend dengan **Module Federation** dan **Web Component**.

## 📚 Table of Contents

1. [Pengenalan Micro Frontend](#pengenalan-micro-frontend)
2. [Architecture Overview](#architecture-overview)
3. [Prerequisites](#prerequisites)
4. [Quick Start](#quick-start)
5. [Setup Proyek dari Nol](#setup-proyek-dari-nol)
6. [Development Workflow](#development-workflow)
7. [Build & Deployment](#build--deployment)
8. [Penggunaan di React Host](#penggunaan-di-react-host)
9. [Penggunaan sebagai Web Component](#penggunaan-sebagai-web-component)
10. [Communicating Between Micro Frontends](#communicating-between-micro-frontends)
11. [Production Deployment](#production-deployment)
12. [Troubleshooting](#troubleshooting)

---

## 🎯 Pengenalan Micro Frontend

### Apa itu Micro Frontend?

Micro Frontend adalah arsitektur yang membagi aplikasi web menjadi beberapa bagian kecil yang independen, masing-masing dikembangkan oleh tim yang berbeda dan dapat di-deploy secara independen.

**Keuntungan:**
- ✅ Scalability - Team independen dapat bekerja parallel
- ✅ Flexibility - Setiap micro frontend bisa pakai teknologi berbeda
- ✅ Independent Deployment - Update satu micro frontend tanpa affect yang lain
- ✅ Reusability - Share komponen antar aplikasi

### Module Federation vs Web Component

**Module Federation (Webpack 5+, Vite)**
- Untuk React/Vue/Angular apps
- Dynamic loading components at runtime
- Share dependencies (React, React-DOM)
- Lebih performan untuk SPA

**Web Component (UMD)**
- Framework agnostic
- Bisa digunakan di HTML biasa
- Self-contained bundles
- Cocok untuk embedding di berbagai platform

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────┐
│      Host Application               │
│  (React, Vue, atau HTML+JS)        │
└─────────────────────────────────────┘
           │                │
           ▼                ▼
  ┌─────────────────┐  ┌──────────────┐
  │ Remote App 1    │  │ Remote App 2 │
  │ (Micro FE)      │  │ (Micro FE)   │
  └─────────────────┘  └──────────────┘

Remote App ini dapat di-load:
1. Melalui Module Federation (React Host)
2. Sebagai Web Component (HTML Host)
3. Standalone di port berbeda
```

---

## 📋 Prerequisites

**Required:**
- Node.js v16+ (https://nodejs.org/)
- npm v7+ atau yarn
- Git
- Text editor (VS Code, WebStorm, dsb)

**Recommended:**
- pnpm (faster package manager)
- Docker (untuk production deployment)
- PM2 (process manager)

**Verifikasi:**
```bash
node --version       # v16.0.0+
npm --version        # v7.0.0+
git --version        # 2.25.0+
```

---

## 🚀 Quick Start

Untuk menjalankan project yang sudah ada:

### 1. Clone & Install
```bash
git clone <repository-url>
cd remote-app
npm install
```

### 2. Development Mode
```bash
# Terminal 1: Remote App (port 5173)
npm run dev

# Terminal 2: Preview (Module Federation - port 5001)
npm run preview:react

# Terminal 3: Preview (Web Component - port 5003)
npm run preview:html
```

### 3. Verify Running
```bash
# Check Module Federation
curl http://localhost:5001/assets/remoteEntry.js

# Check Web Component
curl http://localhost:5003/dist-html/remote-button.umd.js
```

---

## 🛠️ Setup Proyek dari Nol

Jika membuat micro frontend baru dari scratch:

### Step 1: Initialize Project

```bash
# Buat folder dan init
mkdir my-micro-frontend
cd my-micro-frontend
npm init -y

# Set project type
npm pkg set type=module
npm pkg set private=true
```

### Step 2: Install Dependencies

**Core Dependencies:**
```bash
npm install react react-dom
npm install @r2wc/react-to-web-component
```

**Dev Dependencies:**
```bash
npm install -D vite @vitejs/plugin-react
npm install -D @originjs/vite-plugin-federation
npm install -D typescript @types/react @types/react-dom
npm install -D eslint typescript-eslint
```

**Satu command:**
```bash
npm install react react-dom @r2wc/react-to-web-component && \
npm install -D vite @vitejs/plugin-react @originjs/vite-plugin-federation typescript @types/react @types/react-dom eslint typescript-eslint
```

### Step 3: Setup TypeScript Configuration

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "bundler"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**tsconfig.node.json:**
```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

**tsconfig.app.json:**
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

### Step 4: Create Folder Structure

```bash
mkdir -p src/components
mkdir -p src/styles
mkdir -p public
```

### Step 5: Create React Components

**src/components/ChatTrigger.tsx:**
```typescript
interface ChatTriggerProps {
  text?: string;
  onClick?: () => void;
}

const ChatTrigger = ({ text = "💬 Chat", onClick }: ChatTriggerProps) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Dispatch global event jika onClick tidak provided
      const event = new CustomEvent("TOGGLE_CHAT_BOT");
      window.dispatchEvent(event);
    }
  };

  return (
    <button 
      onClick={handleClick}
      style={{
        padding: '12px 24px',
        background: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        cursor: 'pointer',
        boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
        fontSize: '14px',
        fontWeight: '500',
        transition: 'all 0.3s ease',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = '#0056b3';
        (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = '#007bff';
        (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
      }}
    >
      {text}
    </button>
  );
};

export default ChatTrigger;
```

**src/components/ChatWindow.tsx:**
```typescript
import { useState } from 'react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatWindowProps {
  open?: boolean;
  onClose?: () => void;
  title?: string;
}

const ChatWindow = ({ open = false, onClose, title = "Chat" }: ChatWindowProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Halo! Ada yang bisa saya bantu?",
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        text: inputValue,
        sender: 'user',
        timestamp: new Date(),
      };
      setMessages([...messages, newMessage]);
      setInputValue('');

      // Simulate bot response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: "Terima kasih atas pertanyaannya!",
          sender: 'bot',
          timestamp: new Date(),
        }]);
      }, 1000);
    }
  };

  if (!open) return null;

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: 20, 
      right: 20, 
      width: '400px', 
      height: '500px', 
      background: 'white', 
      border: '1px solid #ddd',
      borderRadius: '8px',
      boxShadow: '0 5px 30px rgba(0,0,0,0.2)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 9999,
    }}>
      {/* Header */}
      <div style={{ 
        padding: '15px', 
        borderBottom: '1px solid #eee', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        background: '#f8f9fa',
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>{title}</h3>
        <button 
          onClick={onClose}
          style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '20px', 
            cursor: 'pointer',
            color: '#666'
          }}
        >
          ✕
        </button>
      </div>

      {/* Messages */}
      <div style={{ 
        flex: 1, 
        padding: '15px', 
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              textAlign: msg.sender === 'user' ? 'right' : 'left',
              marginBottom: '8px',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                maxWidth: '80%',
                padding: '10px 12px',
                borderRadius: '8px',
                background: msg.sender === 'user' ? '#007bff' : '#e9ecef',
                color: msg.sender === 'user' ? 'white' : '#333',
                wordWrap: 'break-word',
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={{ 
        padding: '15px', 
        borderTop: '1px solid #eee',
        display: 'flex',
        gap: '8px'
      }}>
        <input 
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
        <button 
          onClick={handleSendMessage}
          style={{
            padding: '10px 15px',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
```

**src/components/Button.tsx:**
```typescript
import { useState } from "react";

interface ButtonProps {
  text?: string;
  initialCount?: number;
  onChange?: (count: number) => void;
}

const Button = ({ text = "Click Me", initialCount = 0, onChange }: ButtonProps) => {
  const [count, setCount] = useState(Number(initialCount));

  const handleClick = () => {
    const newCount = count + 1;
    setCount(newCount);
    onChange?.(newCount);
  };

  return (
    <div style={{ padding: '10px', textAlign: 'center' }}>
      <p>Count: <strong>{count}</strong></p>
      <button 
        onClick={handleClick}
        style={{
          padding: '10px 20px',
          background: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '500'
        }}
      >
        {text}
      </button>
    </div>
  );
};

export default Button;
```

### Step 6: Create Web Component Entry Point

**src/web-component.tsx:**
```typescript
import r2wc from '@r2wc/react-to-web-component';
import ChatTrigger from './components/ChatTrigger';
import ChatWindow from './components/ChatWindow';
import Button from './components/Button';

// ChatTrigger Web Component
const WebChatTrigger = r2wc(ChatTrigger, {
  props: {
    text: "string",
    onClick: "function",
  }
});
if (!customElements.get('chat-trigger')) {
  customElements.define('chat-trigger', WebChatTrigger);
}

// ChatWindow Web Component
const WebChatWindow = r2wc(ChatWindow, {
  props: {
    open: "string",
    onClose: "function",
    title: "string",
  }
});
if (!customElements.get('chat-window')) {
  customElements.define('chat-window', WebChatWindow);
}

// Button Web Component
const WebButton = r2wc(Button, {
  props: {
    text: "string",
    initialCount: "string",
    onChange: "function",
  }
});
if (!customElements.get('remote-button')) {
  customElements.define('remote-button', WebButton);
}

export { WebChatTrigger, WebChatWindow, WebButton };
```

### Step 7: Create Vite Configuration

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const isHtmlBuild = mode === 'html';

  return {
    plugins: [
      react(),
      !isHtmlBuild && federation({
        name: 'remote_app',
        filename: 'remoteEntry.js',
        exposes: {
          './Button': './src/components/Button.tsx',
          './ChatTrigger': './src/components/ChatTrigger.tsx',
          './ChatWindow': './src/components/ChatWindow.tsx',
        },
        shared: {
          'react': {
            singleton: true,
            requiredVersion: 'auto',
            strictVersion: false,
          },
          'react-dom': {
            singleton: true,
            requiredVersion: 'auto',
            strictVersion: false,
          },
        },
      }),
    ],
    build: isHtmlBuild 
      ? {
          outDir: 'dist-html',
          lib: {
            entry: resolve(__dirname, 'src/web-component.tsx'),
            name: 'RemoteApp',
            fileName: () => 'remote-app.umd.js',
            formats: ['umd'],
          },
          rollupOptions: {
            external: [],
            output: {
              globals: {
                react: 'React',
                'react-dom': 'ReactDOM',
              },
            },
          },
        }
      : {
          outDir: 'dist',
          lib: {
            entry: resolve(__dirname, 'src/web-component.tsx'),
            formats: ['es'],
          },
          modulePreload: false,
          target: 'esnext',
          minify: false,
          cssCodeSplit: false,
        },
    server: {
      port: 5173,
      cors: true,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    },
  };
});
```

### Step 8: Update package.json

```json
{
  "name": "remote-app",
  "version": "1.0.0",
  "description": "Micro frontend with Module Federation and Web Component support",
  "type": "module",
  "private": false,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "files": ["dist", "dist-html"],
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "types": "./dist/index.d.ts"
    },
    "./umd": "./dist-html/remote-app.umd.js"
  },
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "build:all": "vite build && vite build --mode html",
    "preview:react": "vite preview --port 5001 --strictPort",
    "preview:html": "vite preview --outDir dist-html --port 5003 --strictPort",
    "lint": "eslint src"
  },
  "dependencies": {
    "@r2wc/react-to-web-component": "^2.1.1",
    "react": "^19.2.6",
    "react-dom": "^19.2.6"
  },
  "devDependencies": {
    "@originjs/vite-plugin-federation": "^1.4.1",
    "@types/node": "^24.12.3",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "typescript": "^6.0.2",
    "vite": "^8.0.12"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/yourusername/remote-app.git"
  },
  "keywords": ["micro-frontend", "module-federation", "react", "web-component"],
  "author": "Your Name",
  "license": "MIT"
}
```

### Step 9: Create .npmignore

```
src/
.git/
.gitignore
vite.config.ts
tsconfig*.json
eslint.config.js
index.html
node_modules/
.DS_Store
*.md
dist-html/
```

---

## 💻 Development Workflow

### Start Development Server

```bash
# Terminal 1: Main development server
npm run dev
```

Server will run on `http://localhost:5173` with HMR enabled.

### Development Best Practices

**1. Component Structure:**
```
src/
├── components/
│   ├── ChatTrigger.tsx
│   ├── ChatWindow.tsx
│   └── Button.tsx
├── styles/
│   └── globals.css
├── types/
│   └── index.ts
├── utils/
│   └── helpers.ts
└── web-component.tsx
```

**2. Testing Changes:**
```bash
# Terminal 1: Development server
npm run dev

# Terminal 2: Preview Module Federation version
npm run preview:react

# Terminal 3: Preview Web Component version  
npm run preview:html
```

**3. Component Props Pattern:**
```typescript
interface ComponentProps {
  // Props dengan nilai default
  text?: string;
  // Callback functions
  onClick?: () => void;
  // Custom styling
  className?: string;
  // State management
  onStateChange?: (state: any) => void;
}
```

**4. Global Event Communication:**
```typescript
// Mengirim event dari komponen
const toggleChat = () => {
  const event = new CustomEvent("TOGGLE_CHAT_BOT", {
    detail: { status: 'opened' }
  });
  window.dispatchEvent(event);
};

// Mendengarkan event di host application
window.addEventListener('TOGGLE_CHAT_BOT', (event) => {
  console.log('Chat toggled:', event.detail);
});
```

---

## 📦 Build & Deployment

### Build Variants

**1. Module Federation Build (untuk React Host):**
```bash
npm run build
```
Output: `dist/remoteEntry.js` dan `dist/assets/`

**2. Web Component Build (UMD untuk HTML):**
```bash
vite build --mode html
```
Output: `dist-html/remote-app.umd.js`

**3. Build Keduanya:**
```bash
npm run build:all
```

### Build Output Structure

```
dist/                          # Module Federation build
├── assets/
│   ├── index-*.js
│   ├── index-*.css
│   └── ...
├── remoteEntry.js             # Entry point untuk host
└── index.html

dist-html/                      # Web Component build
├── remote-app.umd.js          # Standalone UMD bundle
└── index.html
```

### Build Optimization

**Production Build Configuration:**
```bash
# Dengan minification
vite build --mode production

# Analisis bundle size
npm install -D rollup-plugin-visualizer
```

---

## ⚛️ Penggunaan di React Host

### Setup Host Application

**Host vite.config.ts:**
```typescript
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    federation({
      name: 'host_app',
      remotes: {
        remote_app: 'http://localhost:5001/assets/remoteEntry.js',
        // Production
        // remote_app: 'https://your-cdn.com/remote-app/remoteEntry.js',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
});
```

### Import Remote Components

**Dynamic Import (Recommended):**
```typescript
import { lazy, Suspense } from 'react';

const RemoteButton = lazy(() => import('remote_app/Button'));
const RemoteChatTrigger = lazy(() => import('remote_app/ChatTrigger'));
const RemoteChatWindow = lazy(() => import('remote_app/ChatWindow'));

function App() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RemoteButton text="Remote Button" />
      <RemoteChatTrigger 
        text="Open Chat"
        onClick={() => setChatOpen(!chatOpen)}
      />
      <RemoteChatWindow 
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Remote Chat"
      />
    </Suspense>
  );
}

export default App;
```

### Error Boundary untuk Remote Components

```typescript
import { Component, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <div>Something went wrong</div>;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
```

**Usage:**
```typescript
<ErrorBoundary fallback={<div>Failed to load remote component</div>}>
  <Suspense fallback={<div>Loading...</div>}>
    <RemoteButton text="Fallback protected" />
  </Suspense>
</ErrorBoundary>
```

---

## 🌐 Penggunaan sebagai Web Component

### HTML Integration

**Standalone HTML File:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chat Widget</title>
  <!-- Load React dependencies (required for UMD) -->
  <script crossorigin src="https://unpkg.com/react@19/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@19/umd/react-dom.production.min.js"></script>
  <!-- Load Remote App Web Component -->
  <script src="http://localhost:5003/dist-html/remote-app.umd.js"></script>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      margin: 0;
      padding: 20px;
      background: #f5f5f5;
    }
  </style>
</head>
<body>
  <h1>Chat Widget Demo</h1>
  
  <!-- Chat Trigger Button -->
  <chat-trigger text="💬 Need Help?"></chat-trigger>
  
  <!-- Chat Window -->
  <chat-window id="chatWindow" title="Support Chat"></chat-window>

  <script>
    const chatWindow = document.getElementById('chatWindow');
    const chatTrigger = document.querySelector('chat-trigger');

    chatTrigger.addEventListener('click', () => {
      const isOpen = chatWindow.getAttribute('open') === 'true';
      chatWindow.setAttribute('open', !isOpen ? 'true' : 'false');
    });

    // Listen untuk custom events
    window.addEventListener('TOGGLE_CHAT_BOT', (event) => {
      console.log('Chat toggled from custom event:', event.detail);
      chatWindow.setAttribute('open', 'true');
    });
  </script>
</body>
</html>
```

### Via npm Package (Published)

Jika sudah publish ke npm:

```bash
npm install @yourorg/remote-app
```

**Usage in HTML:**
```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://unpkg.com/react@19/umd/react.production.min.js"></script>
  <script src="https://unpkg.com/react-dom@19/umd/react-dom.production.min.js"></script>
  <!-- From npm package -->
  <script src="https://cdn.jsdelivr.net/npm/@yourorg/remote-app@1.0.0/dist-html/remote-app.umd.js"></script>
</head>
<body>
  <chat-trigger text="Chat Now"></chat-trigger>
  <chat-window open="false"></chat-window>
</body>
</html>
```

### Web Component Attribute Binding

```javascript
// Set attributes
element.setAttribute('text', 'Click me');
element.setAttribute('open', 'true');

// Get attributes
const text = element.getAttribute('text');
const isOpen = element.getAttribute('open');

// Listen to attribute changes
const observer = new MutationObserver(() => {
  console.log('Attributes changed');
});

observer.observe(element, { attributes: true });
```

---

## 🔄 Communicating Between Micro Frontends

### Custom Events Pattern

**Sending Events:**
```typescript
// From Remote App
export const emitChatOpened = (data: any) => {
  const event = new CustomEvent('remote-app:chat-opened', {
    detail: data,
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
};
```

**Listening in Host:**
```typescript
// In Host App
useEffect(() => {
  const handleChatOpened = (event: Event) => {
    const customEvent = event as CustomEvent;
    console.log('Chat opened:', customEvent.detail);
  };

  window.addEventListener('remote-app:chat-opened', handleChatOpened);

  return () => {
    window.removeEventListener('remote-app:chat-opened', handleChatOpened);
  };
}, []);
```

### Global State Management (Optional)

**Using simple event bus:**
```typescript
// eventBus.ts
class EventBus {
  private events: { [key: string]: Function[] } = {};

  on(event: string, callback: Function) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }

  emit(event: string, data: any) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }
}

export const eventBus = new EventBus();

// Usage
eventBus.emit('chat:toggle', { open: true });
eventBus.on('chat:toggle', (data) => console.log(data));
```

---

## 🚀 Production Deployment

### Step 1: Setup Production Build

**Environment Variables (.env.production):**
```
VITE_REMOTE_ENTRY_URL=https://your-cdn.com/remote-app/remoteEntry.js
VITE_API_BASE_URL=https://api.example.com
```

**vite.config.ts dengan environment:**
```typescript
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    // ... config
    define: {
      __REMOTE_ENTRY_URL__: JSON.stringify(env.VITE_REMOTE_ENTRY_URL),
    },
  };
});
```

### Step 2: Build for Production

```bash
# Full build
npm run build:all

# Production-optimized
vite build --mode production

# Analyze bundle
npm install -D rollup-plugin-visualizer
vite build --mode production
```

### Step 3: Deploy to CDN

**Option A: AWS S3 + CloudFront**
```bash
# Install AWS CLI
npm install -D aws-cli

# Deploy to S3
aws s3 sync dist s3://your-bucket/remote-app/
aws s3 sync dist-html s3://your-bucket/remote-app-umd/

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

**Option B: Netlify/Vercel**
```bash
# Install CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
netlify deploy --prod --dir=dist-html
```

**Option C: Docker**
```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build:all

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html/dist
COPY --from=builder /app/dist-html /usr/share/nginx/html/dist-html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
docker build -t remote-app:1.0.0 .
docker run -p 80:80 remote-app:1.0.0
```

### Step 4: Configure Host Application

Update host application untuk mengarah ke production CDN:

```typescript
const remoteEntryUrl = process.env.NODE_ENV === 'production'
  ? 'https://your-cdn.com/remote-app/remoteEntry.js'
  : 'http://localhost:5001/assets/remoteEntry.js';

export default defineConfig({
  plugins: [
    federation({
      remotes: {
        remote_app: remoteEntryUrl,
      },
    }),
  ],
});
```

### Step 5: Cache Busting

Tambahkan version dalam URL:

```typescript
const version = process.env.VITE_APP_VERSION || '1.0.0';

remotes: {
  remote_app: `https://your-cdn.com/remote-app@${version}/remoteEntry.js`,
}
```

Update dalam package.json:
```json
{
  "version": "1.0.0",
  "scripts": {
    "build": "VITE_APP_VERSION=$npm_package_version vite build"
  }
}
```

---

## 🐛 Troubleshooting

### Issue: Module Federation Remote Not Loading

**Symptoms:**
```
Failed to load remote entry
Chunk loading failed
```

**Solution:**
```bash
# 1. Verify remote is running
curl http://localhost:5001/assets/remoteEntry.js

# 2. Check CORS headers
curl -i http://localhost:5001/assets/remoteEntry.js | grep -i "access-control"

# 3. Verify in browser DevTools Network tab
# - Check remoteEntry.js status
# - Check for CORS errors
```

### Issue: Web Component Props Not Working

**Symptoms:**
```
Web component renders but attributes don't update
```

**Solution:**
```typescript
// Make sure component accepts string attributes
const WebComponent = r2wc(Component, {
  props: {
    text: "string",
    open: "string",  // Convert to string, not boolean
  }
});

// Use setAttribute, not property
element.setAttribute('open', 'true');  // Correct
element.open = true;                   // Wrong for web components
```

### Issue: Dependency Conflicts

**Symptoms:**
```
React version mismatch
Two React instances
```

**Solution:**
```typescript
// vite.config.ts - proper shared configuration
shared: {
  react: {
    singleton: true,
    requiredVersion: false,
    strictVersion: false,
  },
  'react-dom': {
    singleton: true,
    requiredVersion: false,
    strictVersion: false,
  },
}
```

### Issue: Build Fails

```bash
# Clear cache
rm -rf dist dist-html node_modules package-lock.json
npm install

# Rebuild with verbose
npm run build -- --debug

# Check for ESM/CJS conflicts
npm ls
```

---

## 📚 Best Practices

### 1. **Versioning**
- Use semantic versioning (MAJOR.MINOR.PATCH)
- Document breaking changes
- Support multiple versions if needed

### 2. **Performance**
```typescript
// Lazy load heavy components
const HeavyComponent = lazy(() => 
  import('remote_app/HeavyComponent').catch(err => {
    console.error('Failed to load:', err);
    return { default: () => <div>Failed to load</div> };
  })
);
```

### 3. **Monitoring**
```typescript
// Track remote component loads
window.addEventListener('error', (event) => {
  if (event.filename?.includes('remoteEntry')) {
    console.error('Remote entry failed to load');
    // Report to monitoring service
  }
});
```

### 4. **Testing**
```bash
# Unit tests
npm install -D vitest @testing-library/react
npm run test

# E2E tests
npm install -D cypress
npm run cypress:open
```

---

## 📝 Project Structure Final

```
my-micro-frontend/
├── src/
│   ├── components/
│   │   ├── ChatTrigger.tsx
│   │   ├── ChatWindow.tsx
│   │   ├── Button.tsx
│   │   └── index.ts
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── eventBus.ts
│   ├── web-component.tsx
│   └── index.ts
├── public/
│   └── favicon.ico
├── dist/                    # Module Federation build
├── dist-html/              # Web Component build
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── package.json
├── .npmignore
├── .gitignore
└── README.md
```

---

## 🎓 Learning Resources

- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [Vite Federation Plugin](https://github.com/originjs/vite-plugin-federation)
- [Web Components MDN](https://developer.mozilla.org/en-US/docs/Web/Web_Components)
- [Micro Frontend Patterns](https://www.patterns.dev/posts/micro-frontends/)

---

## 📄 License

MIT License - Free to use in your projects

---

## 💬 Support

Untuk questions atau issues:
1. Baca dokumentasi di atas
2. Check GitHub Issues
3. Hubungi development team

Happy Micro Frontend Development! 🚀
