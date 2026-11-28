import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query"; // changed: added useQueryClient
import { api } from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { useChatStore } from "../store/chatStore";
import MessageInput from "./MessageInput";

const formatTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ChatWindow() {
  const qc = useQueryClient(); // added: must stay above the early return below
  const me = useAuthStore((s) => s.user);
  const activeUser = useChatStore((s) => s.activeUser);
  const conversationId = useChatStore((s) => s.conversationId);
  const isTyping = useChatStore((s) => s.typing[activeUser?._id]);
  const liveOnline = useChatStore((s) => s.online[activeUser?._id]);
  const bottomRef = useRef(null);

  const { data: messages = [], isLoading, isError } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data } = await api.get(`/messages/${conversationId}`, {
        params: { limit: 50 },
      });
      return [...data.messages].reverse(); // server sends newest first
    },
    enabled: !!conversationId,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  // added: delete the chat for me only
  const deleteChat = async () => {
    if (!window.confirm("Delete this chat for you? The other person keeps their copy.")) return;
    try {
      await api.delete(`/conversations/${conversationId}`);
      qc.setQueryData(["messages", conversationId], []);
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete chat");
    }
  };

  // added: delete one of my messages for everyone
  const deleteMessage = async (id) => {
    if (!window.confirm("Delete this message for everyone?")) return;
    try {
      await api.delete(`/messages/${id}`);
      qc.setQueryData(["messages", conversationId], (old = []) =>
        old.filter((m) => m._id !== id)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete message");
    }
  };

  if (!activeUser) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select a user to start chatting
      </div>
    );
  }

  const myId = me?.id || me?._id;
  const isOnline = liveOnline ?? activeUser.isOnline;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* changed: header now has the Delete chat button */}
      <div className="border-b px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-medium">{activeUser.name}</p>
          <p className="text-xs text-gray-500 h-4">
            {isTyping ? (
              <span className="text-green-600">typing...</span>
            ) : isOnline ? (
              "online"
            ) : (
              "offline"
            )}
          </p>
        </div>
        <button onClick={deleteChat} className="text-sm text-red-600">
          Delete chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
        {isLoading && <p className="text-sm text-gray-500">Loading messages...</p>}
        {isError && <p className="text-sm text-red-600">Could not load messages</p>}
        {!isLoading && messages.length === 0 && (
          <p className="text-sm text-gray-500 text-center">
            No messages yet. Say hello!
          </p>
        )}

        {messages.map((m) => {
          const mine = m.sender === myId;
          return (
            <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-xs md:max-w-md rounded-lg px-3 py-2 ${
                  mine ? "bg-blue-600 text-white" : "bg-white border"
                }`}
              >
                <p className="break-words">{m.text}</p>
                {/* changed: time row now has a Delete link on my messages */}
                <div
                  className={`flex items-center justify-end gap-2 mt-1 text-[10px] ${
                    mine ? "text-blue-100" : "text-gray-400"
                  }`}
                >
                  {mine && (
                    <button onClick={() => deleteMessage(m._id)} className="underline">
                      Delete
                    </button>
                  )}
                  <span>{formatTime(m.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <MessageInput />
    </div>
  );
}