import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { authGlobalVals, setAuthVals } from "../AuthSlice";
import styles from "../styles/LogIn.module.css";
import Loading from "../components/Loading";
import { api } from "../services/apiService";

export default function Account() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userVals = useSelector(authGlobalVals);

    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [ordersHistory, setOrdersHistory] = useState([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [historyError, setHistoryError] = useState("");


    useEffect(() => {
        if (!userVals?.username && !userVals?.email) {
            navigate("/login", { replace: true });
        }
    }, [userVals, navigate]);


    useEffect(() => {
        if (userVals?.username || userVals?.email) {
            fetchOrderHistory();
        }
    }, [userVals]);

    const fetchOrderHistory = async () => {
        try {
            setIsLoadingHistory(true);
            setHistoryError("");

            const response = await api.get("/api/user/history", {}, true);
            const resData = response.data;

            if (resData?.userHistory) {
                setOrdersHistory(resData.userHistory);
            } else {
                setOrdersHistory([]);
            }
        } catch (e) {
            console.error("Eroare la preluarea istoricului:", e);
            setHistoryError(
                e.message || "Failed to load order history. Please try again later."
            );
        } finally {
            setIsLoadingHistory(false);
        }
    };

    const handleLogOut = async () => {
        try {
            setIsLoading(true);
            await api.post(`/api/auth/logout`, {}, {}, true);
            dispatch(setAuthVals({}));
            setOrdersHistory([]);
            setHistoryError("");
            setIsLoading(false);
            navigate("/");
        } catch (e) {
            setIsLoading(false);
            setErrorMessage(e.message || "An unexpected error occurred. Please try again.");
        }
    };

    const capitalise = (text) => {
        if (!text) return "";
        return text.charAt(0).toUpperCase() + text.slice(1);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleDateString("ro-RO", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    if (!userVals?.username && !userVals?.email) return null;

    return (
        <div className={styles.wrapper}>
            <div className={styles.loggedInWrapper}>
                <div className={styles.loggedInWrapperInfo}>
                    <p className={styles.welcomeTitle}>
                        Welcome back, {capitalise(userVals.username || userVals.email)}!
                    </p>


                    {errorMessage && <p className={styles.formError}>{errorMessage}</p>}
                    {isLoading && <Loading size="sm" />}

                    <div className={styles.ordersSection}>
                        <h3>Order History</h3>

                        {isLoadingHistory ? (
                            <Loading size="sm" />
                        ) : historyError ? (
                            <div className={styles.historyErrorContainer}>
                                <p className={styles.formError}>{historyError}</p>
                                <button
                                    type="button"
                                    className={styles.retryButton}
                                    onClick={fetchOrderHistory}
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : ordersHistory.length === 0 ? (
                            <p className={styles.noOrders}>You haven't placed any orders yet.</p>
                        ) : (
                            <div className={styles.ordersList}>
                                {ordersHistory.map((order) => (
                                    <div key={order.id} className={styles.orderCard}>
                                        <div className={styles.orderHeader}>
                                            <span className={styles.orderId}>Order #{order.id}</span>
                                            <div className={styles.orderDetails}>
                                                {order.createdAt && (
                                                    <span className={styles.orderDate}>
                                                        Date: {formatDate(order.createdAt)}
                                                    </span>
                                                )}
                                            
                                            
                                            <span className={`${styles.orderStatus} ${styles[order.status]}`}>
                                                {order.status}
                                            </span>
                                          
                                            </div>
                                        </div>

                                        <div className={styles.orderItems}>
                                            {order.items &&
                                                order.items.map((item) => (
                                                    <div key={item.id} className={styles.orderItem}>
                                                        <img
                                                            src={item.ProductVariant?.image}
                                                            alt={item.Product?.name || "Product"}
                                                            className={styles.productThumb}
                                                        />
                                                        <div className={styles.itemDetails}>
                                                            <p className={styles.productName}>
                                                                {item.Product?.name || `Product #${item.productId}`}
                                                            </p>
                                                            <p className={styles.productQtyPrice}>
                                                                {item.quantity} x {item.price} RON
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>

                                        <div className={styles.orderFooter}>
                                            <span>Total:</span>
                                            <strong className={styles.orderTotal}>
                                                {order.totalSum} RON
                                            </strong>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>


                    <div className={styles.navLinks}>

                        <div>
                            <Link to="/cart">Shopping Cart</Link>
                        </div>

                        <div>
                            <button className={styles.logoutButton} onClick={handleLogOut}>
                                Log out
                            </button>
                        </div>

                        <div>
                            <Link to="/items">Items</Link>
                        </div>
                        <div>
                            <Link to="/contact">Contact</Link>
                        </div>
                    </div>

                </div>

                <div className={styles.imageWrapper}></div>
            </div>
        </div>
    );
}