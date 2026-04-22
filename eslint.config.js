const js = require("@eslint/js");

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: {
        // Node.js globals (main process)
        require: "readonly",
        module: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        process: "readonly",
        Buffer: "readonly",
        console: "readonly",
        // Browser globals (renderer)
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        Audio: "readonly",
        Blob: "readonly",
        URL: "readonly",
        FileReader: "readonly",
        HTMLElement: "readonly",
        HTMLAudioElement: "readonly",
        Event: "readonly",
        DragEvent: "readonly",
        File: "readonly",
        FormData: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        fetch: "readonly",
        alert: "readonly",
        // Electron globals
        electronAPI: "readonly",
      },
    },
    rules: {
      "no-unused-vars": "warn",
      "no-undef": "off",
    },
  },
  {
    ignores: ["node_modules/**", ".venv/**", "dist/**", "out/**"],
  },
];
