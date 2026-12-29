# Browser checks

Start the bundled demo and Angular client in separate terminals as described in the top-level README. Use the demo database for these tests. The React test creates and removes a temporary record. Its inbox notification remains until restart.

From this tests folder run the following commands.

```sh
npm install
npx playwright install chromium
npm test
```

Java tests run separately with npm test at the project root. The Postman collection exercises all business CRUD routes.
