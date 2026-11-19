import * as React from "react";
import { useThemeHooks } from "@redocly/theme/core/hooks";
import { mcpEndpoint } from "../constants/navigation";

interface CopyEndpointButtonProps {
  className: string;
  onMouseEnter?: () => void;
}

/**
 * Top-level nav button that copies the XRPL MCP server endpoint to the clipboard.
 * The endpoint is kept in the button's text (visually hidden) so crawlers, LLMs and screen readers can read it.
 */
export function CopyEndpointButton({ className, onMouseEnter }: CopyEndpointButtonProps) {
  const { useTranslate } = useThemeHooks();
  const { translate } = useTranslate();
  const [copied, setCopied] = React.useState(false);
  const label = translate(mcpEndpoint.labelTranslationKey, mcpEndpoint.label);
  const copiedLabel = translate("Copied!");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mcpEndpoint.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <button
      type="button"
      className={`${className} bds-navbar__copy-endpoint`}
      onClick={handleCopy}
      onMouseEnter={onMouseEnter}
      title={`${translate("Click to copy")}: ${mcpEndpoint.value}`}
      data-copy-value={mcpEndpoint.value}
    >
      <span className="bds-navbar__copy-label" aria-hidden="true" data-reserve={copied ? label : copiedLabel}>
        <span>{copied ? copiedLabel : label}</span>
      </span>
      <svg className="bds-navbar__copy-icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
        <path fill="currentColor" d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z" />
      </svg>
      <span className="visually-hidden" aria-live="polite">
        {copied
          ? translate("Copied!")
          : `${translate("Copy the XRPL MCP server endpoint")}: ${mcpEndpoint.value}`}
      </span>
    </button>
  );
}
