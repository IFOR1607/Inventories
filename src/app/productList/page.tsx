import style from "./productList.module.css";
import Sidebar from "../components/sidebar/sidebarMenu";

export default function ProductsPage() {
  return (
    <div className={style.container}>
      <Sidebar />
      <main className={style.mainContent}>
        {/* PRODUCT SHOW */}
        <div className={style.navbarTools}>
          {/* category */}
          <div className={style.category}>
            <h2>Category</h2>
          </div>

          {/* search bar */}
          <div className={style.searchBar}>
            <h2>Search</h2>
          </div>
        </div>

        {/* PRODUCT GRID DUMMY */}
        <div className={style.productGrid}>
          {/* Card 1 */}
          <div className={style.productCard}>
            <div className={style.imageBox}>
              <span className={style.categoryBadge}>Smart Watch</span>
              <span className={`${style.stockBadge} ${style.badgeSafe}`}>
                Ada
              </span>
              <div className={style.imagePlaceholder}>Foto Produk</div>
            </div>

            <div className={style.cardBody}>
              <span className={style.skuCode}>SKU-XM10</span>
              <h3 className={style.productTitle}>Xiaomi Band 10</h3>

              <div className={style.ratingRow}>
                <span className={style.stars}>★★★★☆</span>
                <span className={style.ratingText}>4.5 (86)</span>
              </div>

              <div className={style.metaDivider} />

              <div className={style.priceStockRow}>
                <div>
                  <span className={style.labelSmall}>Harga</span>
                  <p className={style.priceText}>Rp 549.000</p>
                </div>
                <div className={style.stockRight}>
                  <span className={style.labelSmall}>Sisa Stok</span>
                  <p className={style.stockCount}>21 unit</p>
                </div>
              </div>

              <button type="button" className={style.btnCart}>
                <span>+</span> Masukkan Keranjang
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className={style.productCard}>
            <div className={style.imageBox}>
              <span className={style.categoryBadge}>Gamepad</span>
              <span className={`${style.stockBadge} ${style.badgeSafe}`}>
                Ada
              </span>
              <div className={style.imagePlaceholder}>Foto Produk</div>
            </div>

            <div className={style.cardBody}>
              <span className={style.skuCode}>SKU-RX07</span>
              <h3 className={style.productTitle}>Rexus Cygnus Ax7</h3>

              <div className={style.ratingRow}>
                <span className={style.stars}>★★★★★</span>
                <span className={style.ratingText}>4.9 (142)</span>
              </div>

              <div className={style.metaDivider} />

              <div className={style.priceStockRow}>
                <div>
                  <span className={style.labelSmall}>Harga</span>
                  <p className={style.priceText}>Rp 325.000</p>
                </div>
                <div className={style.stockRight}>
                  <span className={style.labelSmall}>Sisa Stok</span>
                  <p className={style.stockCount}>42 unit</p>
                </div>
              </div>

              <button type="button" className={style.btnCart}>
                <span>+</span> Masukkan Keranjang
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className={style.productCard}>
            <div className={style.imageBox}>
              <span className={style.categoryBadge}>Jaringan</span>
              <span className={`${style.stockBadge} ${style.badgeWarning}`}>
                Menipis
              </span>
              <div className={style.imagePlaceholder}>Foto Produk</div>
            </div>

            <div className={style.cardBody}>
              <span className={style.skuCode}>SKU-LAN6</span>
              <h3 className={style.productTitle}>Kabel LAN Cat6 (10m)</h3>

              <div className={style.ratingRow}>
                <span className={style.stars}>★★★★☆</span>
                <span className={style.ratingText}>4.3 (39)</span>
              </div>

              <div className={style.metaDivider} />

              <div className={style.priceStockRow}>
                <div>
                  <span className={style.labelSmall}>Harga</span>
                  <p className={style.priceText}>Rp 45.000</p>
                </div>
                <div className={style.stockRight}>
                  <span className={style.labelSmall}>Sisa Stok</span>
                  <p className={style.stockCount}>5 unit</p>
                </div>
              </div>

              <button type="button" className={style.btnCart}>
                <span>+</span> Masukkan Keranjang
              </button>
            </div>
          </div>
        </div>
        {/* PRODUCT SHOW END */}
      </main>
    </div>
  );
}