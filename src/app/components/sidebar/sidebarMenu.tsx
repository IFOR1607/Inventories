"use client";

import { usePathname } from "next/navigation";
import style from "./sidebar.module.css";
import Link from "next/link";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Daftar Produk", href: "/productList" },
];

export default function SideBar() {
  const pathName = usePathname();

  return (
    <aside className={style.sidebar}>
      <div className={style.brand}>Inventories</div>

      <nav>
        <ul className={style.navList}>
          {navItems.map((item) => {
            const isActive = pathName === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${style.navItem} ${isActive ? style.navItemActive : ""}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}