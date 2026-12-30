// React render and lazy-module errors have a recoverable fallback.
// API failures remain with the screen or form that issued the request.
import { Component } from "react";
import { useLocale } from "../../i18n/locale";
import { feedbackMessages } from "../../i18n/feedbackMessages";
import FeedbackPanel from "./FeedbackPanel";

function CrashFallback({ fullScreen }) {
  const { language } = useLocale();
  const t = feedbackMessages[language] ?? feedbackMessages.en;
  return (
    <div className={fullScreen ? "grid min-h-dvh place-items-center bg-background p-4" : "p-4 sm:p-8"}>
      <FeedbackPanel
        title={t.errorTitle}
        message={t.errorText}
        retryLabel={t.reload}
        onRetry={() => window.location.reload()}
      >
        <a href="/" className="inline-flex min-h-11 items-center rounded-button border border-border px-4 text-sm font-semibold text-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600">
          {t.home}
        </a>
      </FeedbackPanel>
    </div>
  );
}

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (
      <CrashFallback fullScreen={this.props.fullScreen} />
    ) : (
      this.props.children
    );
  }
}
