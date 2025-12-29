import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./CreateGroupView.module.css";

export default function CreateGroupView() {

  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id;

    if (!userId) {
      setMessage("Log in to create group");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Log in to create group");
      return;
    }

    const groupData = { groupName:name, inviteCode:inviteCode, createdBy:userId };

    try {
      const response = await fetch("http://localhost:9000/api/group", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(groupData),
      });

      if (response.ok) {
        setMessage("Group created successfully!");

        //redirect to homepage
        setTimeout(() => navigate("/users/${user.id}/groups"), 1000);

        //clear form
        setName("");
        setInviteCode("");
        
      } else {
        setMessage("Failed to create group. Please try again.");
      }
    } catch (error) {
      console.error("Error creating group:", error);
      setMessage("Error connecting to server.");
    }
  };

  return (
    <div className={styles.container}>
      <div className="heroWrapper">
      <div className="heroPanel">
      <div className="pageTitleWrapper">
      <h1 className={styles.title}>Create Group</h1>
      <br />
      <form onSubmit={handleSubmit}>
        <label className={styles.label}>Group Name:</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <br />
        <label className={styles.label}>Invitation Code:</label>
        <input
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          required
        />
        <br/>
        <button type="submit" className={styles.submitButton}>
          Submit
        </button>
      </form>
      </div>
      </div>
      </div>
    </div>
  );
}