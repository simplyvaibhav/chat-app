import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "../socket/socket";
import { useChatStore } from "../store/chatStore";

export default function useChatSocket() {
  const qc = useQueryClient();

  useEffect(() => {
    const timers = {};
    const store = () => useChatStore.getState();

    const onNewMessage = (msg) => {
      qc.setQueryData(["messages", msg.conversationId], (old) => {
        if (!old) return old;
        if (old.some((m) => m._id === msg._id)) return old;
        return [...old, msg];
      });
      clearTimeout(timers[msg.sender]);
      store().setTyping(msg.sender, false);
    };

    const onMessageDeleted = ({ messageId, conversationId }) => {
      qc.setQueryData(["messages", conversationId], (old) =>
        old ? old.filter((m) => m._id !== messageId) : old
      );
    };

    const onTyping = ({ from }) => {
      store().setTyping(from, true);
      clearTimeout(timers[from]);
      // safety: hide it if "stop_typing" never arrives
      timers[from] = setTimeout(() => store().setTyping(from, false), 4000);
    };

    const onStopTyping = ({ from }) => {
      clearTimeout(timers[from]);
      store().setTyping(from, false);
    };

    const onOnline = ({ userId }) => store().setOnline(userId, true);
    const onOffline = ({ userId }) => store().setOnline(userId, false);

    // on (re)connect, refetch so nothing missed while offline is lost
    const onConnect = () => {
      useChatStore.setState({ online: {} });
      qc.invalidateQueries({ queryKey: ["messages"] });
      qc.invalidateQueries({ queryKey: ["users"] });
    };

    socket.on("new_message", onNewMessage);
    socket.on("message_deleted", onMessageDeleted);
    socket.on("typing", onTyping);
    socket.on("stop_typing", onStopTyping);
    socket.on("user_online", onOnline);
    socket.on("user_offline", onOffline);
    socket.on("connect", onConnect);

    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("message_deleted", onMessageDeleted);
      socket.off("typing", onTyping);
      socket.off("stop_typing", onStopTyping);
      socket.off("user_online", onOnline);
      socket.off("user_offline", onOffline);
      socket.off("connect", onConnect);
      Object.values(timers).forEach(clearTimeout);
    };
  }, [qc]);
}