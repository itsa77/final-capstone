import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import styles from "./GroupListsView.module.css";


export default function GroupListsView() {
    const { groupId } = useParams(); //placeholder for API request
    const [shoppingLists, setShoppingLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState("");
    const [listName, setListName] = useState("");
    const navigate = useNavigate();

    const goToLeaveGroup = () => {
        navigate("./leave");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem("user"));
        const userId = user?.id;

        if (!userId) {
            setMessage("Log in to create list");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setMessage("Log in to create list");
            return;
        }

        const listData = { groupId:groupId, listName:listName };

        try {
            const response = await fetch("http://localhost:9000/api/list", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(listData),
            });

            if (response.ok) {
                setMessage("List created successfully!");

                //clear form
                setListName("");
                window.location.reload(false);
            } else {
                setMessage("Failed to create list. Please try again.");
            }
        } catch (error) {
            console.error("Error creating list:", error);
            setMessage("Error connecting to server.");
        }
    };

    useEffect(() => {
        async function fetchGroupList() {
            try {
                setLoading(true);
                setError(null);
                const token = localStorage.getItem("token");
                //Fetch the group's list
                const response = await fetch(`http://localhost:9000/api/group/${groupId}/lists`,{
                    headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                });

                if (!response.ok) {
                    throw new Error("Network not responding");
                }

                const data = await response.json();

                //Sort list alphabetically
                data.sort((a, b) => a.listName.localeCompare(b.listName));


                setShoppingLists(data);
            } catch (err) {
                console.error("Failed to retrieve lists", err);
                setError("Failed to load shopping list. Please try again later.")
            } finally {
                setLoading(false);
            }
        }
        fetchGroupList();
    }, [groupId]);

    if (loading) {
        return <p>Loading shopping lists...</p>;
    }
    if (error) {
        return <p>{error}</p>
    }


    return (
        <div>
        <div className="heroWrapper">
        <div className="heroPanel">
        <div className="pageTitleWrapper">
        <div className={styles.container}>
            <h2 className={styles.title}>Shopping Lists</h2>
            <h3 className={styles.description}>Create a new shopping list</h3>
            <br />
            <form className={styles.createList} onSubmit={handleSubmit}>
                <label>List Name:</label>
                <input className={styles.listForm}
                    type="text"
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                    required
                />
                <br />
                <button className={styles.createButton} type="submit">Create</button>
            </form>

            {/* Empty UI State */}
            

                <ul className={styles.listWrapper}>
                    {shoppingLists.map(list => (
                        
                        <li key={list.listId} className={styles.listCard}>
                            <Link to={`/list/${list.listId}`}>
                                <strong>{list.listName}</strong>
                            </Link>

                            <span className={styles.retailer}>
                                {list.retailer ? `${list.retailer}` : ""}
                            </span>
                            {/* Claim status colored cirlce*/}
                            <span className={`${styles.pill} ${list.claimedBy ? styles.claimed : styles.available
                                }`}
                            >
                                {list.claimedBy
                                    ? `Claimed by ${list.claimedBy}`
                                    : "Available"}
                            </span>
                            <span className={styles.items}>
                                {list.uniqueItems} items
                            </span>
                        </li>
                    ))}
                </ul>
            
            <button className={styles.leaveButton} onClick={goToLeaveGroup}>
                Leave Group
            </button>
        </div>
        </div>
        </div>
        </div>
        </div>
    );

}
