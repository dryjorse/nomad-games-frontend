import { createRoot } from "react-dom/client";
import App from "./app/App";
import { BrowserRouter } from "react-router-dom";
import { AntdProvider } from "./app/providers/AntdProvider";
import "@/shared/styles/index.css";

createRoot(document.getElementById("root")!).render(
  <AntdProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AntdProvider>,
);
