import { useEffect, useState } from "react";
import { useParams, Link, NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./UsersGroupsView.module.css";



export default function UserGroupsView() {
    const { userId } = useParams();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    const goToGroupLists = (groupId) => {
        navigate(`/groups/${groupId}/lists`);
    };


    const goToJoinGroup = () => {
        navigate("/group/join");
    };

    const goToLeaveGroup = (inviteCode) => {
        navigate(`/groups/leave/${inviteCode}`);
    }


    useEffect(() => {
        async function fetchGroupsAndLists() {
            try {
                setLoading(true);
                setError(null);
                const token = localStorage.getItem("token");
                if (!token) {
                    //setMessage("Log in to retrieve groups");
                    return;
                }

                //Fetch the user's groups
                const groupsRes = await fetch(`http://localhost:9000/api/users/groups`, {
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                });
                if (!groupsRes.ok) throw new Error("Failed to retrieve groups");


                const groupsData = await groupsRes.json();

                //Fetch lists for each group
                const groupsWithLists = await Promise.all(
                    groupsData.map(async (group) => {
                        const listsRes = await fetch(`http://localhost:9000/api/group/${group.groupId}/lists`, {
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                        }

                        );
                        if (!listsRes.ok) throw new Error(`Failed to retrieve lists for group ${group.id}`);

                        const listsData = await listsRes.json();
                        return { ...group, lists: listsData };
                    })
                );

                setGroups(groupsWithLists);
            } catch (err) {
                console.error(err);
                setError("Failed to retrieve groups and lists. Please try again later.");

            } finally {
                setLoading(false);
            }
        }

        fetchGroupsAndLists();
    }, [userId]);

    if (error) {
        return <p>{error}</p>
    }



    return (
        <div>
        <div className="heroWrapper">
        <div className="heroPanel">
        <div className="pageTitleWrapper">
        
        <div className={styles.container}>
            <h2 className={styles.title}>My Groups</h2>
            {groups.length === 0 && (
                <p className={styles.empty}>No groups found.</p>
            )}

            <button className={styles.joinButton} onClick={goToJoinGroup}>
                Join Group
            </button>

            

                {groups.length > 0 && (
                    groups.map(group => (
                    <div key={group.groupId} className={styles.groupCard}>
                        <button className={styles.button} onClick={() => goToGroupLists(group.groupId)}>
                            {group.groupName}
                        </button>


                        {group.lists.length === 0 ? (
                            <p className={styles.empty}>No lists</p>
                        ) : (
                            <ul className={styles.list}>
                                {group.lists.map(list => (
                                    <li key={list.listId} className={styles.listItem}>
                                        <NavLink to={`/list/${list.listId}`}>
                                            {list.listName}
                                        </NavLink>

                                        <span className={styles.retailer}>
                                            {list.retailer ? `${list.retailer}` : ""}
                                        </span>
                                        {/* Claim status colored cirlce*/}
                                        <span
                                            className={`${styles.pill} ${list.claimedBy ? styles.claimed : styles.available
                                        }`}>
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
                        )}
                    </div>
                ))
            )}
        </div>
        
        </div>
        </div>
        </div>
        </div>
    );
}
