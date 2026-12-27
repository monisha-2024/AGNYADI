
import { useEffect, useState } from "react";
import { getRestaurants } from "../services/restaurantService";
import { useCart } from "../context/CartContext";
import {
  MapPin,
  Phone,
  Clock,
  UtensilsCrossed,
  ShoppingCart,
  Check,
} from "lucide-react";
import "./Restaurants.css";

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart } = useCart();

  const [addedItem, setAddedItem] = useState(null);

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const data = await getRestaurants();
        setRestaurants(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError("Unable to load restaurants. Please check your backend.");
      } finally {
        setLoading(false);
      }
    };

    loadRestaurants();
  }, []);

  const handleAddToCart = (item, restaurant) => {
    addToCart(
      {
        ...item,
        restaurant_name: restaurant.name,
      },
      "menu_item"
    );

    setAddedItem(item.id);
    setTimeout(() => setAddedItem(null), 1500);
  };

  return (
    <main className="restaurants-page">
      <section className="restaurants-hero">
        <div className="restaurants-container">
          <div className="restaurants-eyebrow">
            THE AGNYADI COLLECTION
          </div>

          <h1>
            A world of flavours.
            <span>One destination.</span>
          </h1>

          <p>
            Discover exceptional restaurants, explore signature dishes
            and find your next favourite dining experience.
          </p>
        </div>
      </section>

      <section className="restaurants-content">
        <div className="restaurants-container">
          <div className="restaurants-heading">
            <div>
              <div className="restaurants-eyebrow">
                FIND YOUR NEXT EXPERIENCE
              </div>
              <h2>Explore Restaurants.</h2>
            </div>

            {!loading && !error && (
              <span className="restaurants-count">
                {restaurants.length} Restaurants
              </span>
            )}
          </div>

          {loading && (
            <div className="restaurants-message">
              Discovering restaurants...
            </div>
          )}

          {error && (
            <div className="restaurants-message">{error}</div>
          )}

          {!loading && !error && restaurants.length === 0 && (
            <div className="restaurants-message">
              <UtensilsCrossed size={38} />
              <h3>No restaurants available yet</h3>
              <p>Restaurants will appear here once they are added.</p>
            </div>
          )}

          <div className="restaurants-grid">
            {restaurants.map((restaurant) => {
              const availableItems =
                restaurant.menu_items?.filter(
                  (item) => item.is_available
                ) || [];

              return (
                <article className="restaurant-card" key={restaurant.id}>
                  <div className="restaurant-image">
                    <img
                      src={
                        restaurant.image ||
                        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900"
                      }
                      alt={restaurant.name}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900";
                      }}
                    />

                    <span className="restaurant-status">
                      {restaurant.is_open ? "● OPEN NOW" : "● CLOSED"}
                    </span>

                    <div className="restaurant-image-title">
                      <small>AGNYADI RESTAURANT</small>
                      <h3>{restaurant.name}</h3>
                    </div>
                  </div>

                  <div className="restaurant-details">
                    <p className="restaurant-description">
                      {restaurant.description ||
                        "Discover delicious food and memorable dining experiences."}
                    </p>

                    <div className="restaurant-info">
                      {restaurant.address && (
                        <p>
                          <MapPin size={15} style={{ display: "inline", color: "#d6b77a", marginRight: 9 }} />
                          {restaurant.address}
                        </p>
                      )}

                      {restaurant.phone && (
                        <p>
                          <Phone size={15} style={{ display: "inline", color: "#d6b77a", marginRight: 9 }} />
                          {restaurant.phone}
                        </p>
                      )}

                      <p>
                        <Clock size={15} style={{ display: "inline", color: "#d6b77a", marginRight: 9 }} />
                        {restaurant.is_open
                          ? "Currently accepting guests"
                          : "Currently unavailable"}
                      </p>
                    </div>

                    <div className="restaurant-menu">
                      <h4>Signature Menu</h4>

                      {availableItems.length > 0 ? (
                        availableItems.slice(0, 3).map((item) => (
                          <div className="restaurant-menu-item" key={item.id}>
                            {item.image ? (
                              <img src={item.image} alt={item.name} />
                            ) : (
                              <div
                                style={{
                                  width: 55,
                                  height: 55,
                                  borderRadius: 9,
                                  background: "#1c1a16",
                                  display: "grid",
                                  placeItems: "center",
                                  flexShrink: 0,
                                }}
                              >
                                <UtensilsCrossed color="#d6b77a" />
                              </div>
                            )}

                            <div>
                              <h5>{item.name}</h5>
                              <p>{item.description || "Chef's special"}</p>
                            </div>

                            <strong>
                              ₹{Number(item.price).toFixed(2)}
                            </strong>

                            <button
                              type="button"
                              onClick={() => handleAddToCart(item, restaurant)}
                              disabled={!restaurant.is_open}
                              className="restaurant-add-button"
                            >
                              {addedItem === item.id ? (
                                <><Check size={15} /> Added</>
                              ) : (
                                <><ShoppingCart size={15} /> Add</>
                              )}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p style={{ color: "#777", fontSize: 13 }}>
                          Menu will be updated soon.
                        </p>
                      )}

                      {availableItems.length > 3 && (
                        <p style={{ color: "#888", fontSize: 12 }}>
                          + {availableItems.length - 3} more dishes available
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="restaurants-footer">
        <p>YOUR NEXT FAVOURITE IS WAITING</p>
        <h2>Good food. Great moments.</h2>
      </section>
    </main>
  );
}
