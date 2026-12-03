import React, { useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useShopStore } from "../store/useShopStore";
import "./AppLayout.scss";

export const AppLayout: React.FC = () => {
  const theme = useShopStore((state) => state.theme);
  const toggleTheme = useShopStore((state) => state.toggleTheme);
  const cartCount = useShopStore((state) =>
    state.cart.reduce((sum, item) => sum + item.quantity, 0)
  );
  const favCount = useShopStore((state) => state.favoriteIds.length);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="app-layout">
      <header className="app-layout__header">
        <div className="app-layout__header-inner">
          <Link to="/products" className="app-layout__title">
            Mini Shop
          </Link>

          <nav className="app-layout__nav" aria-label="Головна навігація">
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `app-layout__link ${isActive ? "app-layout__link--active" : ""}`
              }
            >
              Каталог
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `app-layout__link ${isActive ? "app-layout__link--active" : ""}`
              }
            >
              Кошик ({cartCount}) ★ {favCount}
            </NavLink>

            <NavLink
              to="/add-product"
              className={({ isActive }) =>
                `app-layout__link ${isActive ? "app-layout__link--active" : ""}`
              }
            >
              + Товар
            </NavLink>

            <button
              type="button"
              className="app-layout__theme-btn"
              onClick={toggleTheme}
            >
              {theme === "light" ? "Темна тема" : "Світла тема"}
            </button>
          </nav>
        </div>
      </header>

      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
};
