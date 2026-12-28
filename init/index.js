
const mongoose = require("mongoose");
const initdata = require("./data.js");
const  Food = require("../models/food.js");

const mongo_url = "mongodb://127.0.0.1:27017/Hostel";

async function main() {
    await mongoose.connect(mongo_url);
    console.log("Connection successful");

    await initdb();
}

const initdb = async () => {
    await Food.deleteMany({});
    await Food.insertMany(initdata.data);
    console.log("Database was initialized");
};

main()
    .then(() => {
        console.log("Initialization completed");
        return mongoose.connection.close();
    })
    .catch((err) => {
        console.error(err);
        return mongoose.connection.close();
    });
