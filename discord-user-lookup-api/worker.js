// ==========================================
// DISCORD USER LOOKUP
// CLOUDFLARE WORKER
// ==========================================


// ==========================================
// DISCORD BADGES
// ==========================================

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


// ==========================================
// GET BADGE NAMES
// ==========================================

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


// ==========================================
// DISCORD SNOWFLAKE -> DATE
// ==========================================

function snowflakeToDate(id) {

    const DISCORD_EPOCH =
        1420070400000n;

    const timestamp =
        (BigInt(id) >> 22n) +
        DISCORD_EPOCH;

    return new Date(
        Number(timestamp)
    );

}


// ==========================================
// AVATAR URL
// ==========================================

function getAvatarUrl(user) {

    if (!user.avatar) {

        const defaultAvatar =
            Number(
                BigInt(user.id) % 5n
            );

        return (
            `https://cdn.discordapp.com/` +
            `embed/avatars/` +
            `${defaultAvatar}.png`
        );

    }

    const extension =
        user.avatar.startsWith("a_")
            ? "gif"
            : "png";

    return (
        `https://cdn.discordapp.com/` +
        `avatars/` +
        `${user.id}/` +
        `${user.avatar}.` +
        `${extension}?size=512`
    );

}


// ==========================================
// BANNER URL
// ==========================================

function getBannerUrl(user) {

    if (!user.banner) {
        return null;
    }

    const extension =
        user.banner.startsWith("a_")
            ? "gif"
            : "png";

    return (
        `https://cdn.discordapp.com/` +
        `banners/` +
        `${user.id}/` +
        `${user.banner}.` +
        `${extension}?size=1024`
    );

}


// ==========================================
// CORS
// ==========================================

function corsHeaders() {

    return {

        "Access-Control-Allow-Origin":
            "https://cpp-java.github.io",

        "Access-Control-Allow-Methods":
            "POST, OPTIONS",

        "Access-Control-Allow-Headers":
            "Content-Type",

        "Access-Control-Max-Age":
            "86400"

    };

}


// ==========================================
// JSON RESPONSE
// ==========================================

function jsonResponse(
    data,
    status = 200
) {

    return new Response(
        JSON.stringify(data),
        {
            status: status,

            headers: {
                "Content-Type":
                    "application/json; charset=UTF-8",

                ...corsHeaders()
            }
        }
    );

}


// ==========================================
// MAIN WORKER
// ==========================================

export default {

    async fetch(request, env) {

        const url =
            new URL(request.url);


        // --------------------------------------
        // DEBUG LOG
        // --------------------------------------

        console.log(
            "Request:",
            request.method,
            url.pathname
        );


        // --------------------------------------
        // CORS PREFLIGHT
        // --------------------------------------

        if (
            request.method ===
            "OPTIONS"
        ) {

            return new Response(
                null,
                {
                    status: 204,
                    headers:
                        corsHeaders()
                }
            );

        }


        // --------------------------------------
        // CHECK ENDPOINT
        // --------------------------------------

        if (
            url.pathname !==
            "/api/lookup"
        ) {

            return jsonResponse(
                {
                    error:
                        "Endpoint not found."
                },
                404
            );

        }


        // --------------------------------------
        // CHECK METHOD
        // --------------------------------------

        if (
            request.method !==
            "POST"
        ) {

            return jsonResponse(
                {
                    error:
                        "Method not allowed."
                },
                405
            );

        }


        // --------------------------------------
        // CHECK DISCORD TOKEN
        // --------------------------------------

        if (
            !env.DISCORD_BOT_TOKEN
        ) {

            console.error(
                "DISCORD_BOT_TOKEN is missing."
            );

            return jsonResponse(
                {
                    error:
                        "Discord bot token is not configured."
                },
                500
            );

        }


        // --------------------------------------
        // READ JSON BODY
        // --------------------------------------

        let body;

        try {

            body =
                await request.json();

        } catch {

            return jsonResponse(
                {
                    error:
                        "Invalid JSON request."
                },
                400
            );

        }


        // --------------------------------------
        // GET USER ID
        // --------------------------------------

        const userId =
            String(
                body.userId || ""
            ).trim();


        // --------------------------------------
        // VALIDATE USER ID
        // --------------------------------------

        if (
            !/^\d{17,20}$/.test(userId)
        ) {

            return jsonResponse(
                {
                    error:
                        "Please enter a valid Discord User ID."
                },
                400
            );

        }


        // --------------------------------------
        // CONTACT DISCORD
        // --------------------------------------

        try {

            const discordResponse =
                await fetch(
                    `https://discord.com/api/v10/users/${userId}`,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                `Bot ${env.DISCORD_BOT_TOKEN}`,

                            "User-Agent":
                                "DiscordUserLookup/1.0"
                        }
                    }
                );


            // ----------------------------------
            // READ DISCORD RESPONSE
            // ----------------------------------

            let discordData;

            try {

                discordData =
                    await discordResponse.json();

            } catch {

                return jsonResponse(
                    {
                        error:
                            "Discord returned an invalid response."
                    },
                    502
                );

            }


            // ----------------------------------
            // DISCORD ERRORS
            // ----------------------------------

            if (
                !discordResponse.ok
            ) {

                console.error(
                    "Discord API error:",
                    discordResponse.status,
                    discordData
                );


                if (
                    discordResponse.status ===
                    404
                ) {

                    return jsonResponse(
                        {
                            error:
                                "Discord user not found."
                        },
                        404
                    );

                }


                if (
                    discordResponse.status ===
                    401
                ) {

                    return jsonResponse(
                        {
                            error:
                                "The Discord bot token is invalid."
                        },
                        500
                    );

                }


                if (
                    discordResponse.status ===
                    429
                ) {

                    return jsonResponse(
                        {
                            error:
                                "Discord API rate limit exceeded. Please try again later."
                        },
                        429
                    );

                }


                return jsonResponse(
                    {
                        error:
                            discordData.message ||
                            "Discord API request failed."
                    },
                    discordResponse.status
                );

            }


            // ----------------------------------
            // BADGES
            // ----------------------------------

            const badges =
                getBadgeNames(
                    discordData.public_flags || 0
                );


            // ----------------------------------
            // BUILD RESULT
            // ----------------------------------

            const result = {

                id:
                    discordData.id,

                username:
                    discordData.username,

                globalName:
                    discordData.global_name ||
                    null,

                avatar:
                    discordData.avatar ||
                    null,

                avatarUrl:
                    getAvatarUrl(
                        discordData
                    ),

                banner:
                    discordData.banner ||
                    null,

                bannerUrl:
                    getBannerUrl(
                        discordData
                    ),

                hasAvatar:
                    Boolean(
                        discordData.avatar
                    ),

                hasBanner:
                    Boolean(
                        discordData.banner
                    ),

                bot:
                    Boolean(
                        discordData.bot
                    ),

                badges:
                    badges,

                createdAt:
                    snowflakeToDate(
                        discordData.id
                    ).toISOString()

            };


            // ----------------------------------
            // RETURN RESULT
            // ----------------------------------

            return jsonResponse(
                result
            );


        } catch (error) {

            console.error(
                "Discord request error:",
                error
            );

            return jsonResponse(
                {
                    error:
                        "An error occurred while contacting Discord."
                },
                500
            );

        }

    }

};