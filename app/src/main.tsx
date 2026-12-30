import '@fontsource/solway/latin-500.css';
import '@fontsource/solway/latin-800.css';
import '@fontsource-variable/familjen-grotesk/index.css';
import './ui/styles/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHostRollSource, createLocalSaveStore } from './play';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App source={createHostRollSource()} store={createLocalSaveStore()} />
  </StrictMode>,
);
