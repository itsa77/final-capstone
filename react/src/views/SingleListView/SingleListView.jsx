import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import styles from "./SingleListView.module.css";
import axios from "axios";

export default function SingleListView() {
    const { listId } = useParams();
    const { currentUser } = useContext(AuthContext);

    const [list, setList] = useState({ items: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [originalItems, setOriginalItems] = useState([]);
    const [isEditing, setIsEditing] = useState(false);

    const [newItemName, setNewItemName] = useState("");
    const [newItemQuantity, setNewItemQuantity] =  useState(1);

    const [retailer, setRetailer] = useState("");


      async function fetchList() {
            try {
                setLoading(true);
                const response = await axios.get(`http://localhost:9000/api/list/${listId}`);
                setList(response.data);
                setOriginalItems(response.data.items);
            } catch (err) {
                console.error("Failed to retrieve list:", err);
                setError("Could not load list");
            } finally {
                setLoading(false);
            }
        }


    useEffect(() => {
        fetchList();
    }, [listId]);

    async function handleToggleItem(itemId) {
        try{
            await axios.put(`http://localhost:9000/api/list/${listId}/items/${itemId}/toggle`);
            fetchList();
        } catch (err) {
            console.error("Error toggling item:", err);
        }
    }
    async function handleAddItem(e) {
        e.preventDefault();
        if(!newItemName.trim()) return;
        try{
            await axios.post(`http://localhost:9000/api/list/${listId}/items`,{
                    itemName: newItemName,
                    quantity: Number(newItemQuantity),
                });
            setNewItemName("");
            setNewItemQuantity(1);
            fetchList();
        } catch (err){
            console.error("Error adding item:", err);
        }
    }

    async function handleRemoveItem(itemId) {
        const confirmDelete = window.confirm("Remove this item?");
        if (!confirmDelete) return;
        try {
            await axios.delete(
                `http://localhost:9000/api/list/${listId}/items/${itemId}`
            );
            setList(prev => ({
                ...prev,
                items: prev.items.filter(item => item.itemId !== itemId),
            }));
        } catch (err) {
            console.error("Failed to remove item:", err);
        }
    }

    async function handleRetailer(e) {
        e.preventDefault();
        if(!retailer.trim()) return;
        try{
            await axios.put(`http://localhost:9000/api/list/${listId}/retailer/${retailer}`);
            setRetailer("");
            fetchList();
        } catch (err){
            console.error("Error adding retailer:", err);
        }
    }

    async function handleClearList() {
        const confirmClear = window.confirm(
            "This will remove all items and unclaim the list. Continue?"
        );
        if(!confirmClear) return;
        try{
            await axios.delete(`http://localhost:9000/api/list/${listId}/items`);
            fetchList();
        } catch (err){
            console.error("Failed to clear list:", err);
        }
    }

    function updateLocalItem(itemId, field, value) {
        setList(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.itemId === itemId
                    ? {...item, [field]: value }
                    : item
            )
        }));
    }

    async function saveAllEdits() {
        try {
            for (const item of list.items) {
             const original = originalItems.find(
                o => o.itemId === item.itemId
            );

            if (!original) continue;

            const nameChanged = original.itemName !== item.itemName;
            const quantityChanged = original.quantity !== item.quantity;

            if (nameChanged || quantityChanged) {
                await axios.put(
                    `http://localhost:9000/api/list/${listId}/items/${item.itemId}`,
                    {
                        itemName: item.itemName,
                        quantity: Number(item.quantity),
                    }
                );
            }
         }

        setIsEditing(false);
        fetchList(); 
        } catch (err) {
         console.error("Failed to save edits:", err);
      }
    }

    async function handleClaim() {
        //  if (!currentUser) return; // Safety check

        try {
            await axios.put(`http://localhost:9000/api/list/${listId}/claim`);
            fetchList(); 
        } catch (err) {
            console.error("Failed to claim list", err);
        }
    }

    async function handleUnclaim() {
        try {
            await axios.put(`http://localhost:9000/api/list/${listId}/unclaim`);
            fetchList();
        } catch (err) {
            console.error("Failed to unclaim list:", err);
        }
    }

    if (loading) return <p>Loading list...</p>;
    if (error) return <p>{error}</p>;
    if (!list) return <p>List not found</p>;

    const isClaimed = list.claimedBy !== null && list.claimedBy !== 0;
    const isClaimedByMe = currentUser && list.claimedBy === currentUser.username;

    return (
        <div>
            <div className="heroWrapper">
                 <div className="heroPanel">
                  <div className="pageTitleWrapper">
            {/*List name and claim Status using colored circle.*/}
            <h1 className={styles.listTitle}>
             {list.listName}
             <span className={`${styles.pill} ${isClaimed ? styles.claimed : styles.available}`}>
             {isClaimed ? `Claimed by ${list.claimedBy}` : "Available"}
             </span>
            </h1>
            {/* claim / unclaim UI */}
            <div className={styles.claimSection}>
                {!isClaimed && (
                    <>
                        <p>This list is not claimed</p>
                        <button className={styles.primaryButton} onClick={handleClaim}>Claim this list</button>
                    </>
                )}

                {isClaimed && !isClaimedByMe && (
                    <p>
                        This list is claimed by <strong>{list.claimedBy}</strong> {/* . ?*/}
                    </p>
                )}

                {isClaimedByMe && (
                    <>
                        <p>You have claimed this list</p>
                        <button className={styles.primaryButton} onClick={handleUnclaim}>Unclaim</button>
                    </>
                )}
            </div>
            {/* Retailer */}
            <h3 className={styles.retailerText}>Retailer: {list.retailer ? list.retailer : 'None'}</h3>
            {!isClaimed && (
                <form onSubmit={handleRetailer}>
                <input
                    type = "text"
                    placeholder="Retailer"
                    value={retailer}
                    onChange={(e) => setRetailer(e.target.value)}
                    required
                />
                <button className={styles.primaryButton} type="submit">Set Retailer</button>
                </form>
            )}
            
            {/* Items */}
            <h3 className={styles.itemsHeader}>Items</h3>
            <form onSubmit={handleAddItem} className={styles.addItemRow}>
             <input
                 type="text"
                 placeholder="Item name"
                 value={newItemName}
                 onChange={(e) => setNewItemName(e.target.value)}
                />

             <input
                type="number"
                min="1"
                value={newItemQuantity}
                onChange={(e) => setNewItemQuantity(e.target.value)}
                className={styles.addQty}
             />

            <button type="submit" className={`${styles.primaryButton} ${styles.addItemButton}`}>Add Item</button>
            </form>
            <ul className={styles.itemList}>
                {Array.isArray(list.items) &&
                    list.items.map(item => (
            <li key={item.itemId} className={styles.itemRow}>
                {isEditing ? (
                <>
                <input
                    type="text"
                    value={item.itemName}
                    onChange={(e) =>
                        setList(prev => ({
                         ...prev,
                         items: prev.items.map(i =>
                            i.itemId === item.itemId
                                ? { ...i, itemName: e.target.value }
                                : i
                        ),
                    }))
                }
            />

                 <input
                     type="number"
                     min="1"
                      value={item.quantity}
                      onChange={(e) =>
                          setList(prev => ({
                          ...prev,
                          items: prev.items.map(i =>
                            i.itemId === item.itemId
                                ? { ...i, quantity: Number(e.target.value) }
                                : i
                        ),
                    }))
                }
            />
                <button
                    className={styles.removeButton}
                    onClick={() => handleRemoveItem(item.itemId)}
                >
                    Remove
                </button>
             </>
         ) : (
             <span
                onClick={() => handleToggleItem(item.itemId)}
                    className={
                     item.checked
                    ? styles.checkedItem
                    : styles.uncheckedItem
                }
             >
                 {item.itemName} – {item.quantity}
                </span>
             )}
        </li>
                ))
                }
            </ul>
            {isClaimedByMe && (
               <div className={styles.clearSection}>
                <div className={styles.buttonStack}>
                    {!isEditing ? (
                       <button
                         className={styles.primaryButton}
                           onClick={() => setIsEditing(true)}
                         >
                          Edit List
                         </button>
                     ) : (
                  <>
                       <button
                       className={styles.primaryButton}
                         onClick={saveAllEdits}
                       >
                           Save Changes
                         </button>

                       <button
                          className={styles.primaryButton}
                           onClick={() => {
                             setIsEditing(false);
                                fetchList();
                           }}
                      >
                           Cancel
                      </button>
                 </>
              )}

                  <button
                      className={styles.clearButton}
                      onClick={handleClearList}
                  >
                      Clear List
                 </button>
             </div>
            </div>
        )}
        </div>
        </div>
        </div>
        </div>
    );
}