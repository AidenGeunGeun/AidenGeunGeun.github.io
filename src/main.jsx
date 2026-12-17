import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/fonts.css";
import "./styles/cv.css";

// The browser needs the full scroll range before it restores history or a fragment.
const root = createRoot(document.getElementById("root"));
flushSync(() => root.render(<StrictMode><App /></StrictMode>));
