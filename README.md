# SkillNest | Debarchan Chakraborty

## Review in five minutes
Extract the archive and open this directory (the one containing package.json) in a terminal with Node 22 or 24 and npm.
Run each command separately.

    npm ci
    npm run build
    npm test
    npm run demo

Visit http://127.0.0.1:3000. Search Figma, open the workshop, choose Enroll for free, create an account with a test email and an 8+ character password, then enroll. Reload My learning. Sign out. Sign in with admin@example.test and Nest-demo-2026 to manage courses. The demo binds to loopback, uses Express with memory.js and resets on restart. Never expose demo mode publicly. The API test starts a separate demo on port 3143.

## Deploy the MERN app
1. Create a GitHub repository and commit this directory, excluding node_modules and secrets. Keep package-lock.json. Use the project root as the working directory.
2. Create a MongoDB database and database user limited to this database. Allow your Node host to connect. Set MONGO_URI to the connection string including the database name.
3. Create a Node web service from the repository. Use npm ci && npm run build for build and npm start for start. Express serves the compiled React app and /api on one HTTPS origin. The host supplies PORT (default 3000).
4. In the host secret settings set MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD (unique, 12 to 72 ASCII characters), JWT_SECRET (random, 32 bytes or longer) and SEED=yes. Generate a secret locally with node -e "console.log(require('crypto').randomBytes(48).toString('hex'))". Leave LOCAL_DEMO unset. Use a new database. Startup provisions the admin using the supplied email and password. Keep that email stable. Remove SEED after first successful startup to prevent repopulating an empty catalog.
5. Verify /api/courses returns six records. Register, enroll, restart the service and verify enrollment survives. Confirm admin CRUD with a disposable course. Use separate reviewer credentials shared privately. Before wider use add login rate limiting, monitoring and recovery procedures.

## Hostinger WordPress
Install WordPress on a fresh site. In Appearance > Themes > Add New > Upload Theme choose SkillNest-Theme.zip from the outer archive and activate it. Activation creates missing Home, About, Courses and Contact pages. Confirm Home is the static front page in Settings > Reading. In Appearance > Customize > Site Identity set the public contact email and the HTTPS dashboard URL. Publish the settings. Check the menu, the email link and Open app on mobile and desktop. Marketing previews use theme/courses.json and link to the app catalog. Update those hand-picked previews separately when changing the database. Additional page copy can be edited in Pages.

## Implementation
- wireframes.html opens directly. The theme uses index.php, functions.php and style.css.
- src/app.jsx contains the React client. public/app.js is generated.
- GET /api/courses is public. POST /api/register and /api/login return user and token. Send Authorization Bearer token for GET /api/me and POST /api/enroll/:id. Admin routes are POST /api/courses and PUT or DELETE /api/courses/:id.
- server.js defines MongoDB models, role checks and routes. The browser stores the JWT in session storage. Signing out clears it locally.
- Local browser and API tests passed in memory mode. This environment could not start mongod. PHP templates were checked with stubbed WordPress functions. Full WordPress, MongoDB and public deployment remain unverified.

## Submission
Supply the two HTTPS site links, GitHub URL and private reviewer access after deployment. Include the report and narrated slideshow. Do not submit local URLs as live links.
