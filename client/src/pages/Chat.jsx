import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { useChatStore } from "../store/chatStore";
import useChatSocket from "../hooks/useChatSocket";
import UserList from "../components/UserList";
import ChatWindow from "../components/ChatWindow";

export default function Chat() {
  useChatSocket();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const closeChat = useChatStore((s) => s.closeChat);

  const onLogout = () => {
    closeChat();
    qc.clear(); // so the next login doesn't see this user's cached data
    logout();
  };

  return (
    <div className="h-screen flex bg-white">
      <aside className="w-80 border-r flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <p className="font-semibold truncate">{user?.name}</p>
          <button onClick={onLogout} className="text-sm text-red-600">
            Logout
          </button>
        </div>
        <UserList />
      </aside>

      <ChatWindow />
    </div>
  );
}