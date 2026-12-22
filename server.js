const express = require("express"),
  m = require("mongoose"),
  jwt = require("jsonwebtoken"),
  bcrypt = require("bcryptjs");
const {
  MONGO_URI,
  JWT_SECRET,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  PORT = 3000,
} = process.env;
const app = express();
app.use(express.json({ limit: "16kb" }));
app.use(express.static("public"));
const User = process.env.LOCAL_DEMO
  ? require("./memory").User
  : m.model("User", {
      email: { type: String, unique: true },
      hash: String,
      admin: Boolean,
      ids: [String],
    });
const Course = process.env.LOCAL_DEMO
  ? require("./memory").Course
  : m.model("Course", {
      title: String,
      category: String,
      time: String,
      summary: String,
      topics: String,
    });
const fields = ["title", "category", "time", "summary", "topics"];
const clean = (b) =>
  Object.fromEntries(
    fields.map((k) => [k, typeof b[k] === "string" ? b[k].trim() : ""]),
  );
const profile = (u) => ({ email: u.email, admin: !!u.admin, ids: u.ids });
for (const route of ["register", "login"])
  app.post("/api/" + route, async (req, res) => {
    const { email, password } = req.body;
    if (
      typeof email !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password) > 72
    )
      return res
        .status(400)
        .send("Enter a valid email and a password of 8–72 bytes.");
    const key = email.trim().toLowerCase();
    let u = await User.findOne({ email: key });
    if (route === "register") {
      if (u) return res.status(409).send("Email already registered.");
      u = await User.create({
        email: key,
        hash: await bcrypt.hash(password, 11),
      });
    } else if (!u || !(await bcrypt.compare(password, u.hash)))
      return res.status(401).send("Check email and password.");
    res.json({
      token: jwt.sign({ sub: String(u._id) }, JWT_SECRET, { expiresIn: "4h" }),
      user: profile(u),
    });
  });
app.get("/api/courses", async (req, res) => res.json(await Course.find()));
app.use("/api", async (req, res, next) => {
  let id;
  try {
    id = jwt.verify((req.get("authorization") || "").slice(7), JWT_SECRET).sub;
  } catch {
    return res.sendStatus(401);
  }
  req.user = await User.findById(id);
  if (!req.user) return res.sendStatus(401);
  next();
});
app.get("/api/me", (req, res) => res.json(profile(req.user)));
app.post("/api/enroll/:id", async (req, res) => {
  if (!(await Course.findById(req.params.id))) return res.sendStatus(404);
  res.json(
    profile(
      await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { ids: req.params.id } },
        { new: true },
      ),
    ),
  );
});
app.use("/api/courses", (req, res, next) =>
  req.user.admin ? next() : res.sendStatus(403),
);
async function save(req, res) {
  const data = clean(req.body);
  if (
    Object.values(data).some((x) => !x || x.length > 500) ||
    !["Code", "Business", "Design"].includes(data.category)
  )
    return res.status(400).send("Check all fields (500 characters maximum).");
  const c = req.params.id
    ? await Course.findByIdAndUpdate(req.params.id, data, { new: true })
    : await Course.create(data);
  if (!c) return res.sendStatus(404);
  res.json(c);
}
app.post("/api/courses", save);
app.put("/api/courses/:id", save);
app.delete("/api/courses/:id", async (req, res) => {
  if (!(await Course.findByIdAndDelete(req.params.id)))
    return res.sendStatus(404);
  await User.updateMany({}, { $pull: { ids: req.params.id } });
  res.json(true);
});
app.use((e, req, res, next) =>
  res.sendStatus(
    e.code === 11000
      ? 409
      : e.name === "CastError" || e.status === 400
        ? 400
        : 500,
  ),
);
async function start() {
  if (
    !JWT_SECRET ||
    JWT_SECRET.length < 32 ||
    !ADMIN_EMAIL ||
    !ADMIN_PASSWORD ||
    ADMIN_PASSWORD.length < 12
  )
    throw Error("Check environment settings");
  if (!process.env.LOCAL_DEMO) await m.connect(MONGO_URI);
  await User.init();
  await User.updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    { $set: { hash: await bcrypt.hash(ADMIN_PASSWORD, 11), admin: true } },
    { upsert: true },
  );
  if (process.env.SEED === "yes" && !(await Course.countDocuments()))
    await Course.insertMany(
      require("./courses.json").map((row) =>
        Object.fromEntries(fields.map((k, i) => [k, row[i]])),
      ),
    );
  app.listen(PORT, process.env.LOCAL_DEMO ? "127.0.0.1" : "0.0.0.0", () =>
    console.log("SkillNest on port " + PORT),
  );
}
start();
