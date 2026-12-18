import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChakraProvider } from "@chakra-ui/react";
import { BrowserRouter } from "react-router";
import { ErrorBoundary } from "react-error-boundary";
import theme from "./theme/theme.js";
import App from "./App.jsx";
import ErrorPage from "./pages/error/ErrorPage.jsx";
import "../public/icon-font/style.css";
import AuthInitializer from "./AuthInitializer";
import { initAnalytics } from "./utils/analytics";

initAnalytics();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ChakraProvider theme={theme}>
      <BrowserRouter>
        <ErrorBoundary FallbackComponent={ErrorPage}>
          <AuthInitializer>
            <App />
          </AuthInitializer>
        </ErrorBoundary>
      </BrowserRouter>
    </ChakraProvider>
  </StrictMode>
);
