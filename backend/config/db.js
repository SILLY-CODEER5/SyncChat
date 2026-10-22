import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000, // Fail after 5 seconds instead of 30s
        });
        console.log(`MongoDB connected : ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error : ${error.message}`);
        process.exit(1);
    }
}

export default connectDB