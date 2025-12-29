import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./JoinGroupView.module.css";

export default function JoinGroupView() {

  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id;

    if (!userId) {
      navigate("/login");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Log in to create group");
      return;
    }

    const joinResp = await fetch("http://localhost:9000/api/group/join", {
      method: "POST",
      body: JSON.stringify({ inviteCode: inviteCode }),
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });
    if(!joinResp.ok && joinResp.status == 404) {
      setMessage("Group not found. Please try a different invite code.");
      return;
    }
    else if (!joinResp.ok){
      setMessage("Error joining group.")
      return;
    }
    const group = await joinResp.json();
    navigate(`/groups/${group.groupId}/lists`)

  };

  return (
    <div className={styles.container}>
      <div className="heroWrapper">
      <div className="heroPanel">
      <div className="pageTitleWrapper">
      <h1 className={styles.title}>Join Group</h1>
      <br />
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>Enter Invitation Code:</label>
        <input
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          required
        />
        <button type="submit" className={styles.submitButton}>
          Join Group
        </button>
      </form>
      </div>
      </div>
      </div>
    </div>
  );
}