import { createRoot } from "react-dom/client";
import App from "./app/App";
import { BrowserRouter } from "react-router-dom";
import { AntdProvider } from "./app/providers/AntdProvider";
import "@/shared/styles/index.css";
import QueryProvider from "./app/providers/QueryProvider";

createRoot(document.getElementById("root")!).render(
  <AntdProvider>
    <BrowserRouter>
      <QueryProvider>
        <App />
      </QueryProvider>
    </BrowserRouter>
  </AntdProvider>,
);
