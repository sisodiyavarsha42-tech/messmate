const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    meal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food",
        required: true
    },

    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    },

    feedback: {
        type: String,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    },
    name:{
        type:String,
        required:true
    }
});

module.exports = mongoose.model("Review", reviewSchema);