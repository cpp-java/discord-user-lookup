# Discord User Lookup

A simple web-based Discord User Lookup tool that allows you to search for a Discord user using their **User ID**.

## Features

* Search for Discord users using their `User ID`
* Display the user's username
* Display the user's display name
* Display the user's avatar
* Display available Discord badges
* Display the user's account creation date
* Simple and clean interface
* Responsive design

## Technologies Used

* `HTML`
* `CSS`
* `JavaScript`
* `Discord API`

## Project Structure

```text
discord-user-lookup/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Use

1. Open the website.
2. Enter a Discord `User ID` into the lookup box.
3. Click the `Lookup` button.
4. The user's available information will be displayed.

## Finding a Discord User ID

To find a Discord User ID:

1. Open Discord.
2. Go to `User Settings`.
3. Select `Advanced`.
4. Enable `Developer Mode`.
5. Right-click the user you want to look up.
6. Select `Copy User ID`.
7. Paste the ID into the lookup box.

## Running the Project

Clone the repository using:

```bash
git clone https://github.com/your-username/discord-user-lookup.git
```

Navigate to the project folder:

```bash
cd discord-user-lookup
```

Then open `index.html` in your browser.

Alternatively, you can use the `Live Server` extension in Visual Studio Code.

## API

This project uses the Discord API to retrieve publicly available user information.

> **Note:** The Discord API may require authentication depending on the information being requested.

The project does not attempt to access private Discord account information.

## Limitations

Not all Discord account information is publicly available through the API.

Some information, including certain account details and badges, may not be available depending on the API endpoint and permissions being used.

## Git

This project uses `Git` and `GitHub` to track development.

Example commit messages:

```text
Initial project setup
Add Discord user lookup
Add user profile information
Add Discord badges
Improve lookup interface
Fix API error handling
Update README
```

## Disclaimer

This project is an independent project and is **not affiliated with or endorsed by Discord Inc.**

Discord is a trademark of Discord Inc.

## License

This project is intended for educational and personal use.
