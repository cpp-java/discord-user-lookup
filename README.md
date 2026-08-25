# Discord User Lookup

A web-based Discord User Lookup tool that allows you to search for a Discord user using their **User ID** and view publicly available information about their account.

## Live Website

The website is available here:

https://cpp-java.github.io/discord-user-lookup/

## Features

* Search for Discord users using their `User ID`
* Display the user's username
* Display the user's display name
* Display the user's avatar
* Display the user's banner
* Display available Discord account badges
* Display the user's Discord User ID
* Display the account creation date
* View raw API information
* Responsive interface

## Technologies Used

* `HTML5`
* `CSS3`
* `JavaScript`
* `Discord API`

## Project Structure

```text
discord-user-lookup/
│
├── index.html
├── style.css
├── app.js
└── README.md
```

## How to Use

1. Visit the [live website](https://cpp-java.github.io/discord-user-lookup/).
2. Enter a Discord `User ID`.
3. Click the `Lookup` button.
4. The available information for the account will be displayed.

## Finding a Discord User ID

To find a Discord User ID:

1. Open Discord.
2. Go to `User Settings`.
3. Select `Advanced`.
4. Enable `Developer Mode`.
5. Right-click the user you want to look up.
6. Select `Copy User ID`.
7. Paste the ID into the lookup box.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/cpp-java/discord-user-lookup.git
```

Navigate into the project:

```bash
cd discord-user-lookup
```

Then open `index.html` in your browser.

You can also use the `Live Server` extension in Visual Studio Code.

## GitHub Pages

This project is hosted using **GitHub Pages**.

The site is automatically updated when changes are pushed to the `main` branch.

```text
Repository:
https://github.com/cpp-java/discord-user-lookup

Live Website:
https://cpp-java.github.io/discord-user-lookup/
```

## API

This project uses the official Discord API to retrieve publicly available user information.

The website does not attempt to access private Discord account information.

## Limitations

Not all Discord account information is publicly available through the Discord API.

The information and badges displayed by the website depend on the data made available through the API.

## Git

The project uses `Git` and `GitHub` to track development.

## Disclaimer

This project is an independent project and is **not affiliated with or endorsed by Discord Inc.**

Discord is a trademark of Discord Inc.

## License

This project is intended for educational and personal use.
