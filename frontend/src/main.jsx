import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";

import { initAppearance } from "./utils/appearance";

import "./index.css";
import "./styles/enhancements.css";
import "./styles/modals.css";
import "./styles/sitewide.css";

initAppearance();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);