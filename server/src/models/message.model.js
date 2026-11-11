const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        conversationId:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"Converstation",
            requried:true,

        },
        
        sender:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User",
            requried:true,
        },

        receiver:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        },

        text:{
            type:String,
            required:true,
            trim:true,
            maxlength:2000,
        },
        status:{
            type:String,
            enum:["sent","delivered","read"],
            default:"sent",
        },
    },
    {timestamps:true}
);

messageSchema.index({conversationId:1,createdAt:-1,});
messageSchema.index({receiver:1,status:1});

module.exports = mongoose.model("Message",messageSchema);