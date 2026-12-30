// Provide language and session state before the router chooses a page.

import RouteMetadata from "./components/layout/RouteMetadata";
import GlobalFeedback from "./components/feedback/GlobalFeedback";
import ErrorBoundary from "./components/feedback/ErrorBoundary";
import AppRoutes from "./routes/AppRoutes";
import LocaleProvider from "./i18n/LocaleProvider";
import SessionProvider from "./context/SessionProvider";

const App = () => {
  return (
    <LocaleProvider>
      <ErrorBoundary fullScreen>
        <SessionProvider>
          <GlobalFeedback />
          <RouteMetadata />
          <AppRoutes />
        </SessionProvider>
      </ErrorBoundary>
    </LocaleProvider>
  );
};

export default App;
