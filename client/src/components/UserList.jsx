import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/axios";
import { useChatStore } from "../store/chatStore";

export default function UserList() {
  const [search, setSearch] = useState("");
  const activeUser = useChatStore((s) => s.activeUser);
  const online = useChatStore((s) => s.online);
  const openChat = useChatStore((s) => s.openChat);

  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users")).data.users,
  });

  const select = async (u) => {
    try {
      const { data } = await api.post("/conversations", { userId: u._id });
      openChat(u, data.conversation._id);
    } catch (err) {
      console.error("Could not open chat", err);
    }
  };

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users"
          className="w-full border rounded px-3 py-2 text-sm"
        />
      </div>

      {isLoading && <p className="px-4 text-sm text-gray-500">Loading...</p>}
      {isError && <p className="px-4 text-sm text-red-600">Could not load users</p>}
      {!isLoading && filtered.length === 0 && (
        <p className="px-4 text-sm text-gray-500">No users found</p>
      )}

      {filtered.map((u) => {
        const isOnline = online[u._id] ?? u.isOnline;
        return (
          <button
            key={u._id}
            onClick={() => select(u)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-100 ${
              activeUser?._id === u._id ? "bg-gray-100" : ""
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center">
              {u.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{u.name}</p>
              <p className="text-xs text-gray-500">{isOnline ? "online" : "offline"}</p>
            </div>
            {isOnline && <span className="w-2 h-2 rounded-full bg-green-500" />}
          </button>
        );
      })}
    </div>
  );
}