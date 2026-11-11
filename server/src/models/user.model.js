const mongoose  = require ("mongoose");

const UserSchema= new mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is requried"],
        trim:true,

    },
    email:{
        type:String,
        required:[true,"Email is requried"],
        lowercase:true,
        unique:true,
        trim:true,
    },
    password:{
        type:String,
        required:true,
        minlength:8,
        select:false // hide password
    },
    avatar:{
        type:String,
        requried:true,
        default:"",
    },
    isOnline:{
        type:Boolean,
        default:false
    },
    lastseen:{
        type:Date,
        default:null
    },
},
    {
        timestamps:true,
    }
);

module.exports = mongoose.model("User", UserSchema);