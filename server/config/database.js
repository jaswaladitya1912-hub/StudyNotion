const mongoose = require("mongoose");
require("dotenv").config();

const { DATABASE_URL } = process.env;

exports.connect = async () => {
	try {
		await mongoose.connect(DATABASE_URL, {
			useNewUrlParser: true,
			useUnifiedTopology: true,
		});

		console.log("✅ DB Connection Success");
	}
	catch (err) {
		console.log("❌ DB Connection Failed");
		console.error(err);
		process.exit(1);
	}
};