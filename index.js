js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config.js";

import sellerRoutes from "./routes/sellerRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import creatorRoutes from "./routes/creatorRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import stripeWebhookRoutes from "./routes/stripeWebhookRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();

// Allowed Frontend Origins
const allowedOrigins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://pixel-mart-clyent-45ihy50g8-sabbirshariar61-3877.vercel.app",

    ...(process.env.CLIENT_URL || "")
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean),
];

// CORS Configuration
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            console.error("Blocked Origin:", origin);
            return callback(new Error(`CORS blocked for origin: ${origin}`));
        },
        credentials: true,
    })
);

// Stripe Webhook
app.use("/api/stripe", stripeWebhookRoutes);

// JSON Middleware
app.use(express.json());

// API Routes
app.use("/api/admin", adminRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/creators", creatorRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/ai", aiRoutes);

// Server Status
app.get("/", (req, res) => {
    res.send("PixelMart Server is Running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PixelMart Server is Healthy!",
    });
});

// Unknown API Routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found.",
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON body.",
        });
    }

    if (err?.message?.startsWith("CORS")) {
        return res.status(403).json({
            success: false,
            message: "CORS policy denied this request.",
        });
    }

    console.error("Server Error:", err);

    return res.status(500).json({
        success: false,
        message: "Internal Server Error.",
    });
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`PixelMart server is running on port ${PORT}`);
            console.log("Allowed Origins:", allowedOrigins);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
