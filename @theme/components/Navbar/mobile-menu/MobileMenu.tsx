import * as React from "react";
import { useThemeHooks, useLanguagePicker } from "@redocly/theme/core/hooks";
import { Link } from "../../../../shared/components/Link/Link";
import { CloseIcon, ChevronIcon } from "../icons";
import { xrpSymbolBlack, globeIcon, chevronDown, modeToggleIcon, searchIcon } from "../constants/icons";
import { navItems } from "../constants/navigation";
import { MobileMenuContent, type MobileMenuKey } from "./MobileMenuContent";
import { MOBILE_MENU_ID } from "../controls/HamburgerButton";
import { useNavigate } from "react-router";
import { withPathPrefix } from "@redocly/theme/core/utils";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch?: () => void;
}

/**
 * Mobile Menu Component.
 * Full-screen slide-out menu for mobile devices.
 */
export function MobileMenu({ isOpen, onClose, onSearch }: MobileMenuProps) {
  const { useTranslate } = useThemeHooks();
  const { translate } = useTranslate();
  const [expandedItem, setExpandedItem] = React.useState<string | null>("Develop");

  // Handle body scroll lock
  React.useEffect(() => {
    if (isOpen) {
      document.body.classList.add('bds-mobile-menu-open');
    } else {
      document.body.classList.remove('bds-mobile-menu-open');
    }
    return () => {
      document.body.classList.remove('bds-mobile-menu-open');
    };
  }, [isOpen]);

  const toggleAccordion = (item: string) => {
    setExpandedItem(expandedItem === item ? null : item);
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch();
    }
    onClose();
  };

  const handleModeToggle = () => {
    const newTheme = document.documentElement.classList.contains("dark") ? "light" : "dark";
    window.localStorage.setItem("user-prefers-color", newTheme);
    document.body.style.transition = "background-color .2s ease";
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(newTheme);
  };

  const renderAccordionContent = (label: string) => {
    // All nav items with submenus use the unified MobileMenuContent
    const validKeys: MobileMenuKey[] = ['Develop', 'Use Cases', 'Community', 'Network'];
    if (validKeys.includes(label as MobileMenuKey)) {
      return <MobileMenuContent menuKey={label as MobileMenuKey} onClose={onClose} />;
    }
    return null;
  };

  return (
    <div
      id={MOBILE_MENU_ID}
      className={`bds-mobile-menu ${isOpen ? 'bds-mobile-menu--open' : ''}`}
      aria-hidden={!isOpen}
    >
      {/* Header */}
      <div className="bds-mobile-menu__header">
        <Link href="/" className="bds-navbar__logo" aria-label={translate("XRP Ledger Home")} onClick={onClose} variation="inline">
          <img src={xrpSymbolBlack} alt={translate("XRP Ledger")} className="bds-navbar__logo-symbol" style={{ width: 33, height: 28 }} />
        </Link>
        <button
          type="button"
          className="bds-mobile-menu__close"
          aria-label={translate("Close menu")}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>

      {/* Content */}
      <div className="bds-mobile-menu__content">
        <div className="bds-mobile-menu__accordion">
          {navItems.map((item) => (
            <React.Fragment key={item.label}>
              {item.hasSubmenu ? (
                <>
                  <button
                    type="button"
                    className="bds-mobile-menu__accordion-header"
                    onClick={() => toggleAccordion(item.label)}
                    aria-expanded={expandedItem === item.label}
                  >
                    <span>{translate(item.labelTranslationKey, item.label)}</span>
                    <ChevronIcon expanded={expandedItem === item.label} />
                  </button>
                  <div
                    className={`bds-mobile-menu__accordion-content ${
                      expandedItem === item.label ? 'bds-mobile-menu__accordion-content--expanded' : ''
                    }`}
                  >
                    {renderAccordionContent(item.label)}
                  </div>
                </>
              ) : (
                <Link
                  href={item.href}
                  className="bds-mobile-menu__accordion-header"
                  onClick={onClose}
                  variation="inline"
                >
                  <span>{translate(item.labelTranslationKey, item.label)}</span>
                  <ChevronIcon expanded={false} />
                </Link>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Footer */}
      <MobileMenuFooter 
        onModeToggle={handleModeToggle} 
        onSearch={handleSearch} 
      />
    </div>
  );
}

interface MobileMenuFooterProps {
  onModeToggle: () => void;
  onSearch: () => void;
}

/**
 * Get short display name for a locale code.
 */
function getLocaleShortName(code: string | undefined): string {
  if (!code) return "En";
  const shortNames: Record<string, string> = {
    "en-US": "En",
    "en": "En",
    "ja": "日本語",
  };
  return shortNames[code] || code.substring(0, 2).toUpperCase();
}

function MobileMenuFooter({ onModeToggle, onSearch }: MobileMenuFooterProps) {
  const { currentLocale, locales, getLocaleUrl } = useLanguagePicker();
  const navigate = useNavigate();
  const loadAndNavigate = useThemeHooks().useLoadAndNavigate();
  const { useL10n, useTranslate } = useThemeHooks();
  const { changeLanguage } = useL10n();
  const { translate } = useTranslate();
  const [isLangOpen, setIsLangOpen] = React.useState(false);
  const displayName = getLocaleShortName(currentLocale?.code);

  const handleLanguageSelect = (localeCode: string) => {
    loadAndNavigate({ navigate, to: withPathPrefix(getLocaleUrl(localeCode)) });
    changeLanguage(localeCode);
    setIsLangOpen(false);
  };

  return (
    <div className="bds-mobile-menu__footer">
      <div className="bds-mobile-menu__lang-wrapper">
        <button
          type="button"
          className={`bds-mobile-menu__lang-pill ${isLangOpen ? 'bds-mobile-menu__lang-pill--open' : ''}`}
          aria-label={translate("Select language")}
          aria-expanded={isLangOpen}
          onClick={() => setIsLangOpen(!isLangOpen)}
        >
          <img src={globeIcon} alt="" className="bds-mobile-menu__lang-pill-icon" />
          <span className="bds-mobile-menu__lang-pill-text">
            <span>{displayName}</span>
            <img src={chevronDown} alt="" className="bds-mobile-menu__lang-pill-chevron" />
          </span>
        </button>
        {isLangOpen && locales.length >= 2 && (
          <div className="bds-lang-dropdown bds-lang-dropdown--mobile" role="menu">
            {locales.map((locale) => {
              const isActive = locale.code === currentLocale?.code;
              return (
                <button
                  key={locale.code}
                  type="button"
                  role="menuitem"
                  className={`bds-lang-dropdown__item ${isActive ? 'bds-lang-dropdown__item--active' : ''}`}
                  onClick={() => handleLanguageSelect(locale.code)}
                >
                  {locale.name || locale.code}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <button type="button" className="bds-mobile-menu__footer-icon" aria-label={translate("Toggle color mode")} onClick={onModeToggle}>
        <img src={modeToggleIcon} alt="" />
      </button>
      <button type="button" className="bds-mobile-menu__footer-icon" aria-label={translate("Search")} onClick={onSearch}>
        <img src={searchIcon} alt="" />
      </button>
    </div>
  );
}

