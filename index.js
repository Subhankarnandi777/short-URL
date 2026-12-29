
const express = require("express");
const urlRoute = require("./routes/url");
const { connectToMongoDB } = require("./connect");
const URL = require("./models/url");

const app = express();
const PORT = 8001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes for URL generation
app.use("/url", urlRoute);

// Route for URL redirection
app.get("/:shortId", async (req, res) => {
    try {
        const shortId = req.params.shortId;

        // Find the original URL
        const entry = await URL.findOneAndUpdate(
            { shortId },
            {
                $push: {
                    visitHistory: {
                        timestamp: Date.now(),
                    },
                },
            },
            { new: true }
        );

        // Check if short URL exists
        if (!entry) {
            return res.status(404).send("Short URL not found");
        }

        // Redirect to original URL
        return res.redirect(entry.redirectURL);

    } catch (error) {
        console.error("Redirect Error:", error);
        return res.status(500).send("Internal Server Error");
    }
});

// Connect MongoDB before starting server
connectToMongoDB("mongodb://127.0.0.1:27017/short-url")
    .then(() => {
        console.log("MongoDB Connected");

        app.listen(PORT, () => {
            console.log(`Server Started at PORT ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error);
        process.exit(1);
    });
