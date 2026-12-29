const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const foodSchema = new Schema({
    menu: String,
    description: String,
    foodename:String,
    image: {
        filename: String,
        url: {
            type: String,
        }
    },
    rating:Number,
});

const Food = mongoose.model("Food", foodSchema);

module.exports = Food;