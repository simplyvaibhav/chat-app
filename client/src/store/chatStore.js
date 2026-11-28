import { create } from "zustand";

export const useChatStore = create((set)=>({
    activeUser:null,
    conversationId:null,
    typing:{},
    online:{},

    openChat:(user,conversationId)=> set({activeUser: user,conversationId}),
    closeChat:()=> set({activeUser:null,conversationId:null}),
    setTyping:(userId,value)=>
        set((s)=>({activeUser:null,conversationId:null})),
    setOnline:(userId,value)=>
        set((s)=>({online:{...s.online,[userId]:value}})),

}));