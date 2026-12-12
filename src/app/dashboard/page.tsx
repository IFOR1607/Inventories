import Link from "next/link";
import style from "./dashboard.module.css";
import CardAnalytics from "../components/card_analytics/cardAnalytics";
import CrudTable from "../components/crud_table/crudTable";
import SidebarMenu from "../components/sidebar/sidebarMenu";
export default function dashboardPage() {
  return (
    <div className={style.container}>

      {/* SIDEBAR  */}
        <SidebarMenu/>
      {/* SIDEBAR END */}

      {/* Konten Utama Kanan */}
      <main className={style.mainContent}>
        <div className={style.headerAnalytics}>
          <h1>Dashboard Inventories - Overview</h1>
          <p>Monitoring barang & aktivitas CRUD</p>
        </div>
        
        {/* CARD ANALYTICS */}
          <CardAnalytics/>
        {/* CARD ANALYTICS END*/}
        
        {/* CRUD TABLE */}
          <CrudTable/>
        {/* CRUD TABLE END */}
      </main>
    </div>
  );
}