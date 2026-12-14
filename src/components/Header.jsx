import { useState, useEffect } from "react";
import styles from "../styles/Home.module.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ShoppingCart from "./ShoppingCart";
import { useSelector } from "react-redux";
import AccountCircle from "@mui/icons-material/AccountCircle";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import CallIcon from "@mui/icons-material/Call";
import HomeIcon from "@mui/icons-material/Home";
import StoreIcon from "@mui/icons-material/Store";
import MenuIcon from "@mui/icons-material/Menu";
import { createPortal } from "react-dom";
import CloseIcon from "@mui/icons-material/Close";
import { selectCartItems } from "../ItemSlice";
import { authGlobalVals } from "../AuthSlice";

function Header() {
  const [isCartOpened, openCart] = useState(false);
  const [isMobileMenu, openMobileMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const userVals = useSelector(authGlobalVals);
  const items = useSelector(selectCartItems);

  const navigate = useNavigate();
  const { pathname: path } = useLocation();
  const parentComponent = document.getElementById("root");

  const accountPath = isLoggedIn ? "/account" : "/logIn";
  const accountLabel = isLoggedIn ? "Account" : "Register";
  const isAccountPath = path === "/logIn" || path === "/account";

  useEffect(() => {
    setIsLoggedIn(!!(userVals?.username || userVals?.email));
  }, [userVals]);

  useEffect(() => {
    if (isLoggedIn && path === "/logIn") {
      navigate("/account", { replace: true });
    }
    if (!isLoggedIn && path === "/account") {
      navigate("/logIn", { replace: true });
    }
  }, [isLoggedIn, path, navigate]);

  useEffect(() => {
    if (path === "/cart") openCart(false);
  }, [path]);

  function openCartFunction() {
    if (path !== "/cart") {
      openCart(!isCartOpened);
    } else {
      openCart(false);
    }
  }

  const renderMenuPortal = () =>
    isMobileMenu &&
    parentComponent &&
    createPortal(
      <div className={styles.headerMobileMenuWrapper}>
        <button
          className={styles.headerMobileClose}
          onClick={() => openMobileMenu(false)}
        >
          <CloseIcon sx={{ fontSize: "46px" }} />
        </button>
        <Link to="/" onClick={() => openMobileMenu(false)}>Home</Link>
        <Link to="/contact" onClick={() => openMobileMenu(false)}>Contact</Link>
        <Link to="/items" onClick={() => openMobileMenu(false)}>Items</Link>

        <Link
          to="/cart"
          onClick={() => openMobileMenu(false)}
          className={styles.shoppingBtn}
        >
          Shopping Cart
          {items.length > 0 && (
            <span className={styles.itemsNumber}>{items.length}</span>
          )}
        </Link>

        <Link to={accountPath} onClick={() => openMobileMenu(false)}>
          {accountLabel}
        </Link>
      </div>,
      parentComponent
    );

  return (
    <header className={styles.mainHeader} id="header">
      <Link to="/" className={styles.logo}>
        <div>CasaFashion</div>
      </Link>

      <span>
        <Link
          to="/"
          className={
            path === "/"
              ? [styles.landingText, styles.headerHighlightLink].join(" ")
              : ""
          }
        >
          <span className={styles.landingText}>Home</span>
          <span className={styles.landingIcons}><HomeIcon /></span>
        </Link>

        <Link
          to="/contact"
          className={
            path === "/contact"
              ? [styles.landingText, styles.headerHighlightLink].join(" ")
              : ""
          }
        >
          <span className={styles.landingText}>Contact</span>
          <span className={styles.landingIcons}><CallIcon /></span>
        </Link>

        <Link
          to="/items"
          className={
            path === "/items"
              ? [styles.landingText, styles.headerHighlightLink].join(" ")
              : ""
          }
        >
          <span className={styles.landingText}>Items</span>
          <span className={styles.landingIcons}><StoreIcon /></span>
        </Link>

        <a
          onClick={openCartFunction}
          className={
            path === "/cart"
              ? [styles.landingText, styles.headerHighlightLink].join(" ")
              : ""
          }
        >
          <span className={styles.landingText}>
            <a
              onClick={(e) => {
                e.stopPropagation();
                openCart(!isCartOpened);
              }}
              className={styles.shoppingBtn}
            >
              Shopping Cart
              {items.length > 0 && (
                <span className={styles.itemsNumber}>{items.length}</span>
              )}
            </a>
          </span>
          <span className={styles.landingIcons}>
            <ShoppingCartIcon />
            {items.length > 0 && (
              <span className={styles.itemsNumber}>{items.length}</span>
            )}
          </span>
        </a>

        <Link
          to={accountPath}
          className={
            isAccountPath
              ? [styles.landingText, styles.headerHighlightLink].join(" ")
              : styles.landingText
          }
        >
          <span className={styles.landingText}>{accountLabel}</span>
          <span className={styles.landingIcons}><AccountCircle /></span>
        </Link>

        <button
          type="button"
          className={styles.desktopMenuBtn}
          onClick={() => openMobileMenu(true)}
        >
          <MenuIcon />
        </button>

        {isCartOpened && <ShoppingCart />}
        {renderMenuPortal()}
      </span>
    </header>
  );
}

export default Header;