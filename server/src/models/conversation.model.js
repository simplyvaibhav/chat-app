const mongoose = require("mongoose");
const conversationSchema = new mongoose.Schema(
    {
        participants:[
            {type:mongoose.Schema.Types.ObjectId, ref:"User", requried: true},
        ],
        lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
        clearedAt: { type: Map, of: Date },
    },
    {timestamps:true}
);

conversationSchema.index({participants:1});
conversationSchema.index({updateAT:-1});

module.exports = mongoose.model("Conversation",conversationSchema);
