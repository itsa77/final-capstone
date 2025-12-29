import axios from "axios";

// ??? Not sure if we need this or not. Along with wrapping App in <AuthProvider>, makes 
// currentUser available across the app w/o prop drilling 

import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
                const token = localStorage.getItem("token");
                const storedUser = localStorage.getItem("user");
                if(token){
                    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                }
                if(storedUser){
                    setCurrentUser(JSON.parse(storedUser));
                }
    }, []);

    return (
        <AuthContext.Provider value={{ currentUser, setCurrentUser }}>
            {children}
        </AuthContext.Provider>
    );
}
