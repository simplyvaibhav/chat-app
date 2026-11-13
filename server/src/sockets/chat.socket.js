const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model.js");
const Message = require("../models/message.model.js");
const { Socket } = require("socket.io");

module.exports = (io,socket)=>{
    const me = String(socket.user._id);

    // client : socket.emit("send message",{conversation})
    socket.on("send message", async(data,ack)=>{
        const reply = typeof ack==="function"?ack:()=>{};
        try {
            const{conversationId,text1}= data || {};
            if(!mongoose.isValidObjectId(conversationId)){
                return reply({ok:false,meaning:"Invalid conversation id 1"});
            }

            const clean = typeof text === "string"? text.trim(): "";
            if(!clean) return reply({ok:false,meaning:"Message is empty"});
            if(clean.length > 2000){
                return reply({ok:false,meaning:"Message is too long "});
            }
            const conversation = await Conversation.findById(conversationId);
            if(!conversation){
                return reply({ok:false,meaning:"Conversation not found"});
            }
            const isMember =conversation.participants.some((p)=> String(p)===me);
            if(!isMember) return reply({ok:false,meaning:"Not Allowed"});

            const receiver = conversation.participants.find((p)=> String(p)!== me);

            // 1 save first 
            const message = await Message.create({
                conversationId,
                sender:me,
                receiver,
                text:clean,
            });

            // 2 then deliver to the receiver from sender and his other devices
            io.to(String(receiver)).emit("new_message",message);
            socket.to(me).emit("new_message",message);

            // 3 confirm to the sender
            reply({ok:true,message});
        } catch (err) {
            console.error("send_message error:",err);
            reply({ok:false,message:"Failed to send message"});
        }
    });
        socket.on("typing",({to,conversationId}={})=>{
            if(!to) return;
            io.to(String(to)).emit("typing",{from:me,conversationId});
        });

        socket.on("stop_playing",({to,conversationId}={})=>{
            if(!to)return;
            io.to (String(to)).emit("stop_typing",{from:me,conversationId});
        });

};