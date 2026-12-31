import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './css/index.css'
import App from './App.jsx'
import AppErrorBoundary from './components/AppErrorBoundary'
import {BrowserRouter} from "react-router-dom"

import { nativeAndroid } from "./services/android";
import { providers } from "./services/providers";

if (nativeAndroid) {
    const origins = new Set(Object.values(providers).map(p=>new URL(p.movie(1)).origin));
    const policy = document.createElement("meta");
    policy.httpEquiv = "Content-Security-Policy";
    policy.content = "object-src 'none'; base-uri 'none'; form-action 'none'; frame-src "+[...origins].join(" ");
    document.head.appendChild(policy);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <AppErrorBoundary><App /></AppErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
)

