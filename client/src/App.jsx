import { useEffect } from "react";
import { Routes,Route,Navigate} from "react-router-dom";
import {useAuthStore} from  "./store/authStore.js";
import { connectSocket , disconnectSocket} from "./socket/socket.js";
import ProtectedRoute from "./components/Protected.Route.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Chat from "./pages/Chat.jsx";

export default function App() {
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (token) connectSocket(token);
    else disconnectSocket();
  }, [token]);
  return(
    <Routes>
      <Route path="/login"element={<Login/>}/>
      <Route path="/register" element ={<Register/>}/>
      <Route path="/"element={<ProtectedRoute><Chat/></ProtectedRoute>}/>
      <Route path="*" element={<Navigate to ="/" replace/>}/>
    </Routes>
  );
};