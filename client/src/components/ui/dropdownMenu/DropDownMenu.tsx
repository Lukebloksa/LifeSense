import { Link } from "react-router-dom";
import styles from "./DropDownMenu.module.css";
import Gear from "../../../assets/dropdownMenu/gear.svg";
import House from "../../../assets/dropdownMenu/house.svg";
import Leaf from "../../../assets/dropdownMenu/leaf.svg";
import SignOut from "../../../assets/dropdownMenu/sign-out.svg";
import { useAuth } from "../../../hooks/useAuth";

type DropdownMenuProps = {
  isOpen: boolean;
  onClose?: () => void;
};

function DropdownMenu({ isOpen, onClose }: DropdownMenuProps) {
  const { logout } = useAuth();

  if (!isOpen) return null;

  const handleLogout = () => {
    onClose?.();
    logout();
  };

  return (
    <div className={styles.dropdownMenuContainer} role="dialog" aria-label="Navigation menu">
      <ul className={styles.dropdownMenuList}>
        <li className={styles.dropdownMenuItem}>
          <Link to="/dashboard" onClick={onClose} className={styles.dropdownMenuLink}>
            <img src={House} alt="Home" className={styles.dropdownMenuIcon} />
            <span className={styles.dropdownMenuText}>Dashboard</span>
          </Link>
        </li>
        <li className={styles.dropdownMenuItem}>
          <Link to="/sensors" onClick={onClose} className={styles.dropdownMenuLink}>
            <img src={Leaf} alt="Environment" className={styles.dropdownMenuIcon} />
            <span className={styles.dropdownMenuText}>My Sensors</span>
          </Link>
        </li>
        <li className={styles.dropdownMenuItem}>
          <Link to="/settings" onClick={onClose} className={styles.dropdownMenuLink}>
            <img src={Gear} alt="Settings" className={styles.dropdownMenuIcon} />
            <span className={styles.dropdownMenuText}>Settings</span>
          </Link>
        </li>
        <li className={styles.dropdownMenuItem}>
          <Link to="/explanation/humidity" onClick={onClose} className={styles.dropdownMenuLink}>
            <svg
              className={styles.dropdownMenuSvgIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <span className={styles.dropdownMenuText}>Well-Being Guide</span>
          </Link>
        </li>
        <li className={styles.dropdownMenuDivider} aria-hidden="true" />
        <li className={`${styles.dropdownMenuItem} ${styles.dropdownMenuLogout}`}>
          <Link to="/login" onClick={handleLogout} className={styles.dropdownMenuLink}>
            <img src={SignOut} alt="Log Out" className={styles.dropdownMenuIcon} />
            <span className={styles.dropdownMenuText}>Log Out</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}

export default DropdownMenu;
