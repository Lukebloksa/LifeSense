import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import darkLogo from "../../assets/logo/lifesense_logo_dark.png";
import lightLogo from "../../assets/logo/lifesense_logo_light-removebg-preview.png";
import { useTheme } from "../../hooks/useTheme";
import DropdownMenu from "../ui/dropdownMenu/DropDownMenu";
import ThemeSwitch from "../ui/themeSwitch/ThemeSwitch";
import styles from "./Navigation.module.css";

function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { isDark } = useTheme();

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div
      className={`${styles.navigationContainer} ${isOpen ? styles.menuOpen : ""}`}
    >
      <div className={styles.navigationLogo}>
        <Link to="/dashboard" onClick={closeMenu}>
          <img
            src={isDark ? darkLogo : lightLogo}
            alt="LifeSense Logo"
            className={styles.navigationLogoImage}
          />
        </Link>
      </div>

      <div className={styles.navigationLinks}>
        <div className={styles.navigationActions}>
          <ThemeSwitch />

          <button
            type="button"
            className={`${styles.burgerButton} ${isOpen ? styles.open : ""}`}
            onClick={toggleMenu}
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            <span className={styles.bar}></span>
            <span className={styles.bar}></span>
            <span className={styles.bar}></span>
          </button>
        </div>

        <DropdownMenu isOpen={isOpen} onClose={closeMenu} />
      </div>
    </div>
  );
}

export default Navigation;
