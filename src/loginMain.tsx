import { createRoot } from 'react-dom/client';
import { LoginApp } from './components/LoginApp.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<LoginApp />);
