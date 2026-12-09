import js from "@eslint/js";
import globals from "globals";

/*
 * ESLint configuration for our browser-based JS modules.
 */
export default [
    {
        files: ["js/**/*.js"],

        // Checking for common JavaScript mistakes
        rules: js.configs.recommended.rules,

        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",

            // Allowing browser features like document and fetch
            globals: globals.browser
        }
    }
];
