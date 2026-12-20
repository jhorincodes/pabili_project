import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initClickSounds } from './core/audio/initClickSounds';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(<App />);
initClickSounds();
