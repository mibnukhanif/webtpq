import { createRoot } from 'react-dom/client';
import { DashboardApp } from './components/DashboardApp.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<DashboardApp />);
