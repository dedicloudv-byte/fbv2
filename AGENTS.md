# AGENTS.md

This file provides instructions for AI agents working with this Node.js script.

## Script Overview

This script is a Termux-based automation tool for reporting content on a website. It uses `puppeteer-core` to control a headless Chromium browser and `inquirer` to create an interactive command-line interface.

### Key Files:

*   `index.js`: The main script containing all the application logic.
*   `package.json`: Defines the project's dependencies and metadata.
*   `accounts.json`: Stores user account data, including cookies, user-agents, and proxies. **This file is created automatically and should not be edited manually unless necessary.**

## Development Guidelines

1.  **Puppeteer Configuration**: The browser path is hardcoded for a standard Termux installation: `/data/data/com.termux/files/usr/bin/chromium`. If you need to modify this, be aware that it might affect compatibility with the target environment.
2.  **Human-like Simulation**: The `eksekusiReport` function includes random delays to mimic human behavior. When modifying this function, ensure that the automation remains difficult to detect. Use variable delays and simulate realistic user interactions.
3.  **Error Handling**: The script includes basic error handling, but it can be improved. When adding new features, implement robust error handling to prevent crashes and provide meaningful log messages.
4.  **Data Storage**: Account data is stored in `accounts.json`. Ensure that any changes to the data structure are backward compatible or include a migration path. Sensitive information like passwords is not stored; instead, cookies are used for session management.
5.  **Dependencies**: The project uses `inquirer` for the CLI menu and `puppeteer-core` for browser automation. Before adding new dependencies, consider if the existing ones can fulfill the required functionality.

## How to Run the Script in Termux

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Run the Script**:
    ```bash
    npm start
    ```
The script will then display an interactive menu.
