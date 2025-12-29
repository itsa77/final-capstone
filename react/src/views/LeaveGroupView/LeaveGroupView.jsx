import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "./LeaveGroupView.module.css";


export default function LeaveGroupView() {
    const [message, setMessage] = useState("");
    const navigate = useNavigate();
    const { groupId } = useParams();
    const parsedGroupId = parseInt(groupId, 10);


    const handleLeaveGroup = async () => {
        const user = JSON.parse(localStorage.getItem("user"));
        const userId = user?.id;

        if (!userId) {
            setMessage("Log in to leave group");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setMessage("Log in to leave group");
            return;
        }

        const leaveData = {groupId:parsedGroupId, userId:userId};

        try {
            const response = await fetch("http://localhost:9000/api/group/leave", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(leaveData),
        });
            if (response.ok) {
                navigate("/users/${user.id}/groups", 1000);
            }
            if (!response.ok) {
                throw new Error ("Failed to leave group");
            }
        } catch(error) {
            console.error(error);
            alert("Could not leave group");
        }
    };

    return (
        <div className={styles.container}>
            <div className="heroWrapper">
            <div className="heroPanel">
            <div className="pageTitleWrapper">
            <h2 className={styles.title}>Leave Group</h2>
            <p className={styles.subtext}>Are you sure you want to leave this group?</p>

            <br/>

            <button onClick={handleLeaveGroup} className={styles.submitButton}>Leave Group</button>

            <button onClick={() => navigate(-1)} className={styles.submitButton}>
                Cancel
            </button>
            </div>
            </div>
            </div>
        </div>
    );
}