Object.assign(process.env, {
  LOCAL_DEMO: "1",
  SEED: "yes",
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_PASSWORD: "Nest-demo-2026",
  JWT_SECRET: require("crypto").randomBytes(32).toString("hex"),
});
require("./server");
