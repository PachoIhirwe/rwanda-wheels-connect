
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Make sure React 18 is properly set up
const container = document.getElementById("root");
if (!container) throw new Error("No root element found");
const root = createRoot(container);
root.render(<App />);
