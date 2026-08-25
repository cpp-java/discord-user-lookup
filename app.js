// ==========================================
// CONFIGURATION
// ==========================================

const API_URL =
    "https://gloomysearch-api.adam-bouaziz1918.workers.dev";


// ==========================================
// ELEMENTS
// ==========================================

const userIdInput =
    document.getElementById("userId");

const lookupButton =
    document.getElementById("lookupButton");

const status =
    document.getElementById("status");

const statusTitle =
    document.getElementById("statusTitle");

const statusMessage =
    document.getElementById("statusMessage");

const error =
    document.getElementById("error");

const errorMessage =
    document.getElementById("errorMessage");

const profile =
    document.getElementById("profile");

const rawToggle =
    document.getElementById("rawToggle");

const rawData =
    document.getElementById("rawData");


// ==========================================
// LOOKUP USER
// ==========================================

async function lookupUser() {

    const userId =
        userIdInput.value.trim();


    // --------------------------------------
    // Reset previous results
    // --------------------------------------

    hide(status);
    hide(error);
    hide(profile);


    // --------------------------------------
    // Validate ID
    // --------------------------------------

    if (!/^\d{17,20}$/.test(userId)) {

        showError(
            "Please enter a valid Discord User ID."
        );

        return;
    }


    // --------------------------------------
    // Loading state
    // --------------------------------------

    lookupButton.disabled = true;

    lookupButton.textContent =
        "Looking up...";

    show(status);

    statusTitle.textContent =
        "Looking up user";

    statusMessage.textContent =
        "Contacting Discord...";


    try {

        // ----------------------------------
        // Send request to Cloudflare Worker
        // ----------------------------------

        const response =
            await fetch(
                `${API_URL}/api/lookup`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        userId: userId
                    })
                }
            );


        // ----------------------------------
        // Read response
        // ----------------------------------

        const contentType =
            response.headers.get(
                "content-type"
            ) || "";


        let data;


        if (
            contentType.includes(
                "application/json"
            )
        ) {

            data =
                await response.json();

        } else {

            const text =
                await response.text();

            console.error(
                "Unexpected server response:",
                text
            );

            throw new Error(
                "The lookup server returned an invalid response."
            );
        }


        // ----------------------------------
        // Backend error
        // ----------------------------------

        if (!response.ok) {

            throw new Error(
                data.error ||
                "Lookup failed."
            );
        }


        // ----------------------------------
        // Display result
        // ----------------------------------

        displayUser(data);


        // ----------------------------------
        // Success message
        // ----------------------------------

        statusTitle.textContent =
            "Analysis Complete";

        statusMessage.textContent =
            "Lookup complete.";

        show(status);
        show(profile);


    } catch (err) {

        console.error(
            "Lookup error:",
            err
        );

        hide(status);
        hide(profile);

        showError(
            err.message ||
            "Something went wrong."
        );

    } finally {

        lookupButton.disabled =
            false;

        lookupButton.textContent =
            "Lookup";

    }

}


// ==========================================
// DISPLAY USER
// ==========================================

function displayUser(user) {

    // --------------------------------------
    // Display name
    // --------------------------------------

    document.getElementById(
        "displayName"
    ).textContent =
        user.globalName ||
        user.username ||
        "Unknown User";


    // --------------------------------------
    // Username
    // --------------------------------------

    document.getElementById(
        "username"
    ).textContent =
        user.username
            ? "@" + user.username
            : "@unknown";


    // --------------------------------------
    // User ID
    // --------------------------------------

    document.getElementById(
        "userIdResult"
    ).textContent =
        user.id;


    // --------------------------------------
    // Account creation date
    // --------------------------------------

    const creationDate =
        new Date(user.createdAt);


    if (
        !Number.isNaN(
            creationDate.getTime()
        )
    ) {

        document.getElementById(
            "accountCreated"
        ).textContent =
            creationDate.toLocaleString(
                "en-GB",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

    } else {

        document.getElementById(
            "accountCreated"
        ).textContent =
            "Unknown";

    }


    // --------------------------------------
    // Avatar
    // --------------------------------------

    const avatar =
        document.getElementById(
            "avatar"
        );


    if (user.avatarUrl) {

        avatar.src =
            user.avatarUrl;

        avatar.alt =
            `${user.username || "Discord"} avatar`;

        show(avatar);

    } else {

        avatar.removeAttribute(
            "src"
        );

    }


    // --------------------------------------
    // Bot status
    // --------------------------------------

    const botIndicator =
        document.getElementById(
            "botIndicator"
        );


    if (user.bot) {

        show(botIndicator);

    } else {

        hide(botIndicator);

    }


    // --------------------------------------
    // Account status
    // --------------------------------------

    const accountStatus =
        document.getElementById(
            "accountStatus"
        );


    if (user.bot) {

        accountStatus.textContent =
            "Bot";

    } else {

        accountStatus.textContent =
            "Active";

    }


    // --------------------------------------
    // Avatar badge
    // --------------------------------------

    const avatarBadge =
        document.getElementById(
            "avatarBadge"
        );


    if (user.hasAvatar) {

        avatarBadge.textContent =
            "✓ Has Avatar";

        show(avatarBadge);

    } else {

        avatarBadge.textContent =
            "No Custom Avatar";

        show(avatarBadge);

    }


    // --------------------------------------
    // Banner badge
    // --------------------------------------

    const bannerBadge =
        document.getElementById(
            "bannerBadge"
        );


    if (
        user.hasBanner &&
        user.bannerUrl
    ) {

        show(bannerBadge);

    } else {

        hide(bannerBadge);

    }


    // --------------------------------------
    // Account badges
    // --------------------------------------

    const badgesContainer =
        document.getElementById(
            "badgesContainer"
        );

    const badgesList =
        document.getElementById(
            "badgesList"
        );


    badgesList.innerHTML = "";


    if (
        Array.isArray(user.badges) &&
        user.badges.length > 0
    ) {

        user.badges.forEach(
            (badge) => {

                const badgeElement =
                    document.createElement(
                        "div"
                    );

                badgeElement.className =
                    "account-badge";

                badgeElement.textContent =
                    badge;

                badgesList.appendChild(
                    badgeElement
                );

            }
        );


        show(
            badgesContainer
        );

    } else {

        hide(
            badgesContainer
        );

    }


    // --------------------------------------
    // Banner
    // --------------------------------------

    const bannerSection =
        document.getElementById(
            "bannerSection"
        );

    const banner =
        document.getElementById(
            "banner"
        );


    if (
        user.hasBanner &&
        user.bannerUrl
    ) {

        banner.src =
            user.bannerUrl;

        banner.alt =
            `${user.username || "Discord"} banner`;

        show(
            bannerSection
        );

    } else {

        hide(
            bannerSection
        );

        banner.removeAttribute(
            "src"
        );

    }


    // --------------------------------------
    // Raw API data
    // --------------------------------------

    rawData.textContent =
        JSON.stringify(
            user,
            null,
            4
        );


    // --------------------------------------
    // Reset raw data button
    // --------------------------------------

    hide(rawData);

    rawToggle.innerHTML =
        'Show API information <span>+</span>';

}


// ==========================================
// ERROR
// ==========================================

function showError(message) {

    errorMessage.textContent =
        message;

    show(error);

}


// ==========================================
// SHOW
// ==========================================

function show(element) {

    if (!element) {
        return;
    }

    element.classList.remove(
        "hidden"
    );

}


// ==========================================
// HIDE
// ==========================================

function hide(element) {

    if (!element) {
        return;
    }

    element.classList.add(
        "hidden"
    );

}


// ==========================================
// LOOKUP BUTTON
// ==========================================

lookupButton.addEventListener(
    "click",
    lookupUser
);


// ==========================================
// ENTER KEY
// ==========================================

userIdInput.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter"
        ) {

            lookupUser();

        }

    }
);


// ==========================================
// RAW DATA TOGGLE
// ==========================================

rawToggle.addEventListener(
    "click",
    () => {

        const isHidden =
            rawData.classList.contains(
                "hidden"
            );


        if (isHidden) {

            show(rawData);

            rawToggle.innerHTML =
                'Hide API information <span>−</span>';

        } else {

            hide(rawData);

            rawToggle.innerHTML =
                'Show API information <span>+</span>';

        }

    }
);

// ==========================================
// LIGHT / DARK MODE
// ==========================================

const themeToggle =
    document.getElementById("themeToggle");

const themeIcon =
    document.getElementById("themeIcon");


// ------------------------------------------
// LOAD SAVED THEME
// ------------------------------------------

const savedTheme =
    localStorage.getItem("theme");


if (savedTheme === "dark") {

    document.body.classList.add(
        "dark-mode"
    );

    themeIcon.textContent = "☀";

    themeToggle.setAttribute(
        "aria-label",
        "Switch to light mode"
    );

}


// ------------------------------------------
// THEME TOGGLE
// ------------------------------------------

themeToggle.addEventListener(
    "click",
    () => {

        const darkMode =
            document.body.classList.toggle(
                "dark-mode"
            );


        if (darkMode) {

            themeIcon.textContent = "☀";

            themeToggle.setAttribute(
                "aria-label",
                "Switch to light mode"
            );

            localStorage.setItem(
                "theme",
                "dark"
            );

        } else {

            themeIcon.textContent = "☾";

            themeToggle.setAttribute(
                "aria-label",
                "Switch to dark mode"
            );

            localStorage.setItem(
                "theme",
                "light"
            );

        }

    }
);