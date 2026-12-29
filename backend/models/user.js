const mongoose =require('mongoose');
const userschema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:['admin','user'],
        default:'user'
    },
    verified:{
        type:Boolean,
        default:false
    }
});

module.exports=mongoose.model("user",userschema)