import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "../socket/socket";
import { useChatStore } from "../store/chatStore";

export default function MessageInput() {
  const qc = useQueryClient();
  const activeUser = useChatStore((s) => s.activeUser);
  const conversationId = useChatStore((s) => s.conversationId);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const isTyping = useRef(false);
  const lastEmit = useRef(0);
  const timer = useRef(null);

  const stopTyping = () => {
    clearTimeout(timer.current);
    if (isTyping.current) {
      isTyping.current = false;
      lastEmit.current = 0;
      socket.emit("stop_typing", { to: activeUser._id, conversationId });
    }
  };

  // when switching to another chat (or leaving), stop the typing signal
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => stopTyping(), [conversationId]);

  const onChange = (e) => {
    setText(e.target.value);
    isTyping.current = true;

    const now = Date.now();
    if (now - lastEmit.current > 2000) {
      socket.emit("typing", { to: activeUser._id, conversationId });
      lastEmit.current = now;
    }

    clearTimeout(timer.current);
    timer.current = setTimeout(stopTyping, 1500);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || sending) return;

    setError("");
    setSending(true);
    stopTyping();

    // the server saves to MongoDB first, then replies with the saved message
    socket
      .timeout(10000)
      .emit("send_message", { conversationId, text: clean }, (err, res) => {
        setSending(false);
        if (err || !res?.ok) {
          setError(res?.message || "Message not sent. Try again.");
          return;
        }
        setText("");
        qc.setQueryData(["messages", conversationId], (old = []) =>
          old.some((m) => m._id === res.message._id) ? old : [...old, res.message]
        );
      });
  };

  return (
    <form onSubmit={onSubmit} className="border-t p-3">
      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
      <div className="flex gap-2">
        <input
          value={text}
          onChange={onChange}
          placeholder="Type a message"
          maxLength={2000}
          className="flex-1 border rounded px-3 py-2"
        />
        <button
          disabled={sending || !text.trim()}
          className="bg-blue-600 text-white rounded px-4 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </form>
  );
}