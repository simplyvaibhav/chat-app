const User = require("../models/user.model");

exports.getUsers = async(req,res)=>{
    try {
        const {search}=req.query;
        
        const filter = {_id:{$ne:req.user._id}};
        if(search){
            filter.name={$regex:search, $options:"i"};
        }

        const users = await User.find(filter)
        .select(" name email avatar isOnline lastseen")
        .sort({name:1});

        res.json({users});
    } catch (err) {
        res.status(500).json({message:err.message});
    }
};