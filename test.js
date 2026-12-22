const assert = require("node:assert/strict");
const child = require("node:child_process").fork("./local.js", [], {
  env: { ...process.env, PORT: 3143 },
  silent: true,
});
child.stderr.pipe(process.stderr);
async function test() {
  async function request(
    path,
    body,
    token,
    method = body ? "POST" : "GET",
    status = 200,
  ) {
    const response = await fetch("http://127.0.0.1:3143/api/" + path, {
      method,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, status, path);
    if (response.ok) return response.json();
  }
  const student = (
    await request("register", {
      email: "s@example.test",
      password: "example123",
      admin: true,
    })
  ).token;
  const admin = (
    await request("login", {
      email: "admin@example.test",
      password: "Nest-demo-2026",
    })
  ).token;
  await request("courses", {}, student, "POST", 403);
  await request("me", undefined, "bad", "GET", 401);
  const data = {
    title: "Demo",
    summary: "A summary",
    time: "30 min",
    category: "Design",
    topics: "Colors|Lines",
  };
  const id = (await request("courses", data, admin))._id;
  const path = "courses/" + id;
  assert.equal(
    (await request(path, { ...data, title: "Edited" }, admin, "PUT")).title,
    "Edited",
  );
  for (let i = 0; i < 2; i++)
    assert.deepEqual((await request("enroll/" + id, {}, student)).ids, [id]);
  await request(path, undefined, admin, "DELETE");
  assert.deepEqual((await request("me", undefined, student)).ids, []);
  console.log("Demo API tests passed");
}
child.stdout.once("data", () => test().finally(() => child.kill()));
child.on("exit", (code) => {
  if (code) process.exitCode = code;
});
