# DecisionLens

Model interpretation · by Mudassir Abbas

Expand Training data to replace the synthetic conversion example. Supply at least ten rows, two of each class, a 0/1 target, and up to 15 varied numeric features without missing values. Choose a held-out case, move sliders and export your scenario. Never include predictions or proxies for the true label as inputs.

The backend stratifies a seeded split with roughly one fifth held out. It standardizes using training rows only, then minimizes binary cross-entropy with L2 regularization via 240 full-batch steps. Log odds equal the intercept plus the signed terms shown. The ring is the estimated probability of class 1. Changing the classification threshold leaves the model and reported test accuracy at 0.5 unchanged. Treat small holdouts as illustrative and review data leakage before drawing conclusions.

## Launch

Use Node.js 24 or newer. No package downloads are required. Extract the folder first. On Windows double-click **Start.cmd**, or run `node server.mjs` from this folder and open [the workspace](http://127.0.0.1:4320). Stop with Ctrl+C. Change the PORT environment variable when launching manually to pick another port.

## Verification and internals

Run `node --test test.mjs`. The suite checks the engine, a real HTTP round trip, local origin controls and storage behavior. The front end is in index.html, style.css and ui.js. The server calls run(input) in engine.mjs. See the sample object in test.mjs for a request. POST /api/run accepts JSON up to 8 MiB, with the X-Session value from the local page. Responses provide a title and project-specific fields.

Responses are retained locally in .data/history.sqlite in plain text. History can open or delete any of the latest 60 saved results. GET /api/history lists results, GET or DELETE /api/history/{id} opens or removes one. Send save=false as a JSON boolean to skip persistence. Keep the data folder private. This single-user tool listens on loopback. Do not expose it through a public tunnel or share the session token.
