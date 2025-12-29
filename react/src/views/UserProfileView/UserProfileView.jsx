import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../../context/UserContext';
import { Link } from "react-router-dom";
import styles from '../../views/UserProfileView/UserProfileView.module.css';


export default function UserProfileView() {
  const { user } = useContext(UserContext);





  return (
      < div className="heroWrapper">
        <div className="heroPanel">
          <div className="pageTitleWrapper">
            <div className={styles.avatarWrapper}>

              <div className={styles.avatar}>
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            </div>

            <h2 className={styles.title}>Hello, {user.username}!</h2>

              <div className={styles.groupActions}></div>


              <Link to="/users/${user.id}/groups" className={styles.button}>
                My Groups</Link>
              <Link to="/group/join" className={styles.button}>
                Join Group</Link>

              <Link to="/group/create" className={styles.button}>
                Create Group</Link>

        
        <p className={styles.subtitle}></p>
      </div>
    </div>
      </div>
  );
}
