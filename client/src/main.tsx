import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";
import { Web3Providers } from "./lib/wagmi.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Web3Providers>
        <App />
      </Web3Providers>
    </BrowserRouter>
  </React.StrictMode>
);
