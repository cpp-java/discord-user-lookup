const express = require("express");
const path = require("path");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;


// --------------------------------------------------
// Discord Public Flags -> Badge Names
// --------------------------------------------------

const DISCORD_BADGES = {
    1: "Discord Staff",
    2: "Discord Partner",
    4: "HypeSquad Events",
    8: "Bug Hunter Level 1",
    64: "HypeSquad Bravery",
    128: "HypeSquad Brilliance",
    256: "HypeSquad Balance",
    512: "Early Supporter",
    16384: "Bug Hunter Level 2",
    65536: "Verified Bot",
    131072: "Early Verified Bot Developer",
    262144: "Discord Certified Moderator",
    4194304: "Bot HTTP Interactions",
    8388608: "Active Developer"
};


function getBadgeNames(flags) {

    if (!flags) {
        return [];
    }

    return Object.entries(DISCORD_BADGES)
        .filter(([value]) => {
            return (flags & Number(value)) !== 0;
        })
        .map(([, name]) => name);
}


// --------------------------------------------------
// Middleware
// --------------------------------------------------

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));


// --------------------------------------------------
// Discord Snowflake -> Creation Date
// --------------------------------------------------

function snowflakeToDate(id) {

    const DISCORD_EPOCH = 1420070400000n;

    const timestamp =
        (BigInt(id) >> 22n) + DISCORD_EPOCH;

    return new Date(Number(timestamp));
}


// --------------------------------------------------
// Discord Avatar URL
// --------------------------------------------------

function getAvatarUrl(user) {

    if (!user.avatar) {

        const defaultAvatar =
            Number(BigInt(user.id) % 5n);

        return `https://cdn.discordapp.com/embed/avatars/${defaultAvatar}.png`;
    }

    const extension =
        user.avatar.startsWith("a_")
            ? "gif"
            : "png";

    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=512`;
}


// --------------------------------------------------
// Discord Banner URL
// --------------------------------------------------

function getBannerUrl(user) {

    if (!user.banner) {
        return null;
    }

    const extension =
        user.banner.startsWith("a_")
            ? "gif"
            : "png";

    return `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${extension}?size=1024`;
}


// --------------------------------------------------
// User Lookup API
// --------------------------------------------------

app.post("/api/lookup", async (req, res) => {

    const { userId } = req.body;


    // Validate Discord ID
    if (!userId || !/^\d{17,20}$/.test(userId)) {

        return res.status(400).json({
            error: "Please enter a valid Discord User ID."
        });

    }


    // Make sure bot token exists
    if (!process.env.DISCORD_BOT_TOKEN) {

        console.error("DISCORD_BOT_TOKEN is missing.");

        return res.status(500).json({
            error: "Discord bot token is not configured."
        });

    }


    try {

        // Ask Discord for the user
        const response = await fetch(
            `https://discord.com/api/v10/users/${userId}`,
            {
                method: "GET",

                headers: {
                    "Authorization":
                        `Bot ${process.env.DISCORD_BOT_TOKEN}`,

                    "User-Agent":
                        "DiscordUserLookup/1.0"
                }
            }
        );


        const data = await response.json();


        // Discord returned an error
        if (!response.ok) {

            console.error(
                "Discord API error:",
                response.status,
                data
            );

            if (response.status === 404) {

                return res.status(404).json({
                    error: "Discord user not found."
                });

            }

            if (response.status === 401) {

                return res.status(500).json({
                    error: "The Discord bot token is invalid."
                });

            }

            return res.status(response.status).json({
                error:
                    data.message ||
                    "Discord API request failed."
            });

        }


        // Convert Discord public flags
        // into readable badge names.
        const badges =
            getBadgeNames(data.public_flags || 0);


        // Convert the Discord user into
        // the information our frontend needs.
        const result = {

            id: data.id,

            username: data.username,

            globalName:
                data.global_name || null,

            avatar:
                data.avatar || null,

            avatarUrl:
                getAvatarUrl(data),

            banner:
                data.banner || null,

            bannerUrl:
                getBannerUrl(data),

            hasAvatar:
                Boolean(data.avatar),

            hasBanner:
                Boolean(data.banner),

            bot:
                Boolean(data.bot),

            badges: badges,

            createdAt:
                snowflakeToDate(data.id).toISOString()

        };


        res.json(result);


    } catch (error) {

        console.error(
            "Lookup error:",
            error
        );

        res.status(500).json({
            error:
                "Something went wrong while contacting Discord."
        });

    }

});


// --------------------------------------------------
// Start server
// --------------------------------------------------

app.listen(PORT, () => {

    console.log("");
    console.log("=================================");
    console.log(" Discord User Lookup");
    console.log("=================================");
    console.log("");
    console.log(
        `Website running at http://localhost:${PORT}`
    );
    console.log("");

});