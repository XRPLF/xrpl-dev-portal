import * as React from "react";
import { useThemeHooks } from "@redocly/theme/core/hooks";
import { mcpEndpoint } from "../constants/navigation";

interface CopyEndpointButtonProps {
  className: string;
  onMouseEnter?: () => void;
}

// Copies the MCP endpoint; the URL stays in visually hidden text so crawlers, LLMs and screen readers can read it
export function CopyEndpointButton({ className, onMouseEnter }: CopyEndpointButtonProps) {
  const { useTranslate } = useThemeHooks();
  const { translate } = useTranslate();
  const [copied, setCopied] = React.useState(false);
  const [hoverDismissed, setHoverDismissed] = React.useState(false);
  const [focusDismissed, setFocusDismissed] = React.useState(false);
  const label = translate(mcpEndpoint.labelTranslationKey, mcpEndpoint.label);
  const copiedLabel = translate("Copied!");
  const tooltipId = React.useId();
  const resetTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => () => clearTimeout(resetTimer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mcpEndpoint.value);
      setCopied(true);
      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <button
      type="button"
      className={[
        className,
        "bds-navbar__copy-endpoint",
        hoverDismissed && "bds-navbar__copy-endpoint--hover-dismissed",
        focusDismissed && "bds-navbar__copy-endpoint--focus-dismissed",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={handleCopy}
      onMouseEnter={() => {
        setHoverDismissed(false);
        onMouseEnter?.();
      }}
      onBlur={() => setFocusDismissed(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setHoverDismissed(true);
          setFocusDismissed(true);
        }
      }}
      aria-describedby={tooltipId}
    >
      <span className="bds-navbar__copy-label" aria-hidden="true" data-reserve={copied ? label : copiedLabel}>
        <span>{copied ? copiedLabel : label}</span>
      </span>
      <svg className="bds-navbar__copy-icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
        <path fill="currentColor" d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z" />
      </svg>
      <span id={tooltipId} className="bds-navbar__copy-tooltip" aria-hidden="true">
        {translate(mcpEndpoint.tooltipTranslationKey, mcpEndpoint.tooltip)}
      </span>
      <span className="visually-hidden" aria-live="polite">
        {copied
          ? copiedLabel
          : `${translate("Copy the XRPL MCP server endpoint")}: ${mcpEndpoint.value}`}
      </span>
    </button>
  );
}
