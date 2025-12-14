import { useEffect, useState } from "react";
import { API } from "./api";

function App() {
  const [subs, setSubs] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  // 👉 Monthly budget (change this if you want)
  const MONTHLY_BUDGET = 2000;

  // Fetch subscriptions
  const fetchSubs = async () => {
    const res = await API.get("/subscriptions");
    setSubs(res.data);
  };

  useEffect(() => {
    fetchSubs();
  }, []);

  // Add subscription
  const addSub = async () => {
    if (!name || !price) return;

    await API.post("/subscriptions", {
      name,
      price,
      billing_cycle: "Monthly",
    });

    setName("");
    setPrice("");
    fetchSubs();
  };

  // Delete subscription
  const deleteSub = async (id) => {
    await API.delete(`/subscriptions/${id}`);
    setSubs(prev => prev.filter(s => s.id !== id));
  };

  // Total monthly spend
  const total = subs.reduce((sum, s) => sum + Number(s.price), 0);

  // Budget percentage (cap at 100)
  const budgetPercent = Math.min(
    (total / MONTHLY_BUDGET) * 100,
    100
  );

  return (
    <div className="container">
      <h1>Subscription Tracker</h1>

      {/* Add subscription */}
      <div className="card">
        <input
          placeholder="Service name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          placeholder="Monthly cost"
          value={price}
          onChange={e => setPrice(e.target.value)}
        />
        <button onClick={addSub}>Add</button>
      </div>

      {/* EMPTY STATE */}
      {subs.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-title">No subscriptions yet</div>
          <div className="empty-text">
            Add your first subscription to start tracking your budget.
          </div>
        </div>
      )}

      {/* LIST */}
      {subs.length > 0 && (
        <>
          <div className="list">
            {subs.map(sub => (
              <div key={sub.id} className="item">
                <div className="item-left">
                  <div className="title">{sub.name}</div>
                  <div className="price">₹{sub.price} / month</div>
                </div>

                <div className="item-right">
                  <button
                    className="delete-btn"
                    onClick={() => deleteSub(sub.id)}
                    title="Delete subscription"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* TOTAL */}
          <div className="total-bar">
            <span>Total Monthly Spend</span>
            <span>₹{total}</span>
          </div>

          {/* BUDGET BAR */}
          <div className="budget-card">
            <div className="budget-header">
              <span>Monthly Budget</span>
              <span>₹{total} / ₹{MONTHLY_BUDGET}</span>
            </div>

            <div className="budget-bar">
              <div
                className="budget-fill"
                style={{ width: `${budgetPercent}%` }}
              />
            </div>

            <div className="budget-status">
              {total <= MONTHLY_BUDGET
                ? "Within budget"
                : "Over budget"}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
