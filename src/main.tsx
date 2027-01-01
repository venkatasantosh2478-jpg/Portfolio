import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ContentProvider } from './lib/content';
import './index.css';

// Preview mode (owner only): the admin panel embeds the site with ?__preview=1 to show draft content.
const preview = new URLSearchParams(window.location.search).has('__preview');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContentProvider preview={preview}>
      <BrowserRouter>
        <App preview={preview} />
      </BrowserRouter>
    </ContentProvider>
  </StrictMode>,
);
