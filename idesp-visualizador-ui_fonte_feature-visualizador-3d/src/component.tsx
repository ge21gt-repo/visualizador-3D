import { ThemeProvider } from "./components/ui/providers/theme-provider.tsx";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PdfWebViewerProvider } from "./components/Map/mapfish-print/pdfWebviewerContext/index.tsx";

const queryClient = new QueryClient();

export const Component = () => (
  <PdfWebViewerProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <main className="h-full w-screen">
          <App />
        </main>
      </ThemeProvider>
    </QueryClientProvider>
  </PdfWebViewerProvider>
);
