import { useState, useEffect, useMemo } from "react";
import styles from "../styles/Items.module.css";
import { api } from "../services/apiService";
import Loading from "../components/Loading";
import ItemCard from "../components/ItemCard";


function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function Items() {
  const [items, setItems] = useState([]);
  const [areItemsLoading, setLoadingItems] = useState(false);
  const [itemsError, setItemsError] = useState(false);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const controller = new AbortController();

    async function callForItems() {
      setItemsError(false);
      setLoadingItems(true);

      try {
        const response = await api.get("/api/products/gallery", { signal: controller.signal });
        const computedData = response.data?.data || response.data || response;

        const itemsWithQuantity = computedData.map((item) => ({
          ...item,
          number: 0,
        }));

        setItems(itemsWithQuantity);
      } catch (e) {
        if (e.name !== "AbortError") {
          setItemsError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingItems(false);
        }
      }
    }

    callForItems();

    return () => {
      controller.abort();
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      (item.name || "").toLowerCase().includes(q)
    );
  }, [items, debouncedSearch]);

  const itemsContainer = "#root";

  return (
    <div className={styles.mainWrapper}>
      {itemsError ? (
        <div className={styles.error}>
          An error has occurred. Please try again later.
        </div>
      ) : (
        <>
          {areItemsLoading ? (
            <Loading />
          ) : (
            <div className={styles.preWrapper}>
                 <input
                type="text"
                className={styles.searchBar}
                placeholder="Search products by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            <div className={styles.wrapper}>
            

              {filteredItems.length === 0 ? (
                <p className={styles.noResults}>No products match "{debouncedSearch}".</p>
              ) : (
                filteredItems.map((item, index) => (
                  <ItemCard
                    key={item.id || index}
                    item={item}
                    index={index}
                    scrollContainer={itemsContainer}
                  />
                ))
              )}
            </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Items;