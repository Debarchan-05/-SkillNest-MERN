import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
const categories = ["Design", "Code", "Business"];
const go = (s) => (location.hash = s);
async function api(path, body, method = body ? "POST" : "GET") {
  const r = await fetch("/api/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + sessionStorage.token,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(await r.text());
  return r.json();
}
function Art({ c }) {
  return (
    <div className={"art " + c.category}>
      <span>
        {c.category === "Code" ? "</>" : c.category === "Business" ? "→" : "✽"}
      </span>
    </div>
  );
}
function Cards({ items }) {
  return (
    <div className="grid">
      {items.map((c) => (
        <a className="card" key={c._id} href={"#" + c._id}>
          <Art c={c} />
          <article>
            <small>
              {c.category}　 /　 {c.time}
            </small>
            <h3>{c.title} →</h3>
            <p>{c.summary}</p>
          </article>
        </a>
      ))}
      {!items.length && (
        <p>
          No courses here yet. <a href="#browse">Browse all</a>
        </p>
      )}
    </div>
  );
}
function Editor({ item, save, cancel }) {
  return (
    <form onSubmit={save}>
      <h2>{item._id ? "Edit" : "New"} course</h2>
      {["title", "category", "time", "summary", "topics"].map((k) => (
        <label key={k}>
          {k === "topics" ? "Topics (separate with |)" : k}
          {k === "category" ? (
            <select name={k} defaultValue={item[k]}>
              {categories.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : (
            <input name={k} maxLength="500" required defaultValue={item[k]} />
          )}
        </label>
      ))}
      <button>Save course</button>{" "}
      <button type="button" className="light" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}
function App() {
  const [page, P] = state(location.hash.slice(1) || "browse"),
    [courses, C] = state([]),
    [user, U] = state(null),
    [filter, F] = state("All"),
    [q, Q] = state(""),
    [edit, E] = state(null),
    [err, X] = state(""),
    [pending, R] = state(""),
    [ready, D] = state(false);
  async function run(fn) {
    X("");
    try {
      await fn();
    } catch (e) {
      X(
        e.message === "Unauthorized"
          ? "Session expired. Sign in again."
          : e.message,
      );
      scrollTo(0, 0);
    }
  }
  async function refresh() {
    C(await api("courses"));
    D(true);
  }
  useEffect(() => {
    window.onhashchange = () => {
      P(location.hash.slice(1) || "browse");
      E(null);
      X("");
      F("All");
      Q("");
      scrollTo(0, 0);
    };
    run(refresh);
    if (sessionStorage.token)
      api("me")
        .then(U)
        .catch(() => delete sessionStorage.token);
  }, []);
  const c = courses.find((i) => i._id === page),
    reg = page === "register";
  function auth(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    run(async () => {
      const r = await api(page, data);
      sessionStorage.token = r.token;
      U(r.user);
      go(pending || (r.user.admin ? "admin" : "browse"));
      R("");
    });
  }
  const manage = (id, data, method) =>
    run(async () => {
      await api("courses" + (id ? "/" + id : ""), data, method);
      await refresh();
      E(null);
    });
  return (
    <>
      <header>
        <nav>
          <a className="logo" href="#browse">
            SkillNest
          </a>
          <a href="#browse">Explore</a>
          {user && <a href="#mine">My learning</a>}
          {user?.admin && <a href="#admin">Admin</a>}
          {user ? (
            <button
              onClick={() => {
                delete sessionStorage.token;
                U(null);
                go("browse");
              }}
            >
              Sign out
            </button>
          ) : (
            <a className="btn" href="#login">
              Sign in
            </a>
          )}
        </nav>
      </header>
      <main>
        {err && <p role="alert">{err}</p>}
        {page === "login" || reg ? (
          <form onSubmit={auth}>
            <small>SkillNest / Account</small>
            <h2>{reg ? "Create account" : "Welcome back"}</h2>
            <label>
              Email
              <input required type="email" name="email" />
            </label>
            <label>
              Password
              <input
                required
                minLength="8"
                placeholder="At least 8 characters"
                type="password"
                name="password"
              />
            </label>
            <button>{reg ? "Register" : "Sign in"}</button>
            <p>
              <a href={reg ? "#login" : "#register"}>
                {reg
                  ? "Already registered? Sign in"
                  : "New here? Create account"}
              </a>
            </p>
          </form>
        ) : !ready ? (
          <p>Loading courses…</p>
        ) : page === "admin" && user?.admin ? (
          edit ? (
            <Editor
              item={edit}
              cancel={() => E(null)}
              save={(e) => {
                e.preventDefault();
                manage(
                  edit._id,
                  Object.fromEntries(new FormData(e.target)),
                  edit._id ? "PUT" : "POST",
                );
              }}
            />
          ) : (
            <>
              <small>Admin / {courses.length} courses</small>
              <div className="row">
                <h2>Course manager</h2>
                <button onClick={() => E({})}>+ New course</button>
              </div>
              {courses.map((i) => (
                <div className="row" key={i._id}>
                  <strong>{i.title}</strong>
                  <span>
                    {i.category} · {i.time}
                  </span>
                  <button className="light" onClick={() => E(i)}>
                    Edit
                  </button>
                  <button
                    className="light"
                    onClick={() =>
                      confirm("Delete " + i.title + " and its enrollments?") &&
                      manage(i._id, undefined, "DELETE")
                    }
                  >
                    Delete
                  </button>
                </div>
              ))}
            </>
          )
        ) : page === "mine" && user ? (
          <>
            <small>{user.email}</small>
            <h2>My learning</h2>
            <Cards items={courses.filter((i) => user.ids.includes(i._id))} />
          </>
        ) : c ? (
          <>
            <a href="#browse">← All courses</a>
            <section>
              <Art c={c} />
              <article>
                <small>
                  {c.category} / {c.time}
                </small>
                <h2>{c.title}</h2>
                <p>{c.summary}</p>
                <h3>What you’ll learn</h3>
                {c.topics.split("|").map((x, i) => (
                  <p key={i}>✓　{x}</p>
                ))}
                {user?.ids.includes(c._id) ? (
                  <a className="btn" href="#mine">
                    Enrolled · My learning
                  </a>
                ) : (
                  <button
                    onClick={() =>
                      user
                        ? run(async () => {
                            U(await api("enroll/" + page, {}));
                            go("mine");
                          })
                        : (R(page), go("login"))
                    }
                  >
                    Enroll for free →
                  </button>
                )}
              </article>
            </section>
          </>
        ) : (
          <>
            <small>✦　Course library</small>
            <h1>
              Find your next <em>skill.</em>
            </h1>
            <div className="filters">
              {["All", ...categories].map((x) => (
                <button
                  key={x}
                  className={filter === x ? "" : "light"}
                  onClick={() => F(x)}
                >
                  {x}
                </button>
              ))}
              <input
                aria-label="Search courses"
                placeholder="Search courses…"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
            <Cards
              items={courses.filter(
                (i) =>
                  (filter === "All" || filter === i.category) &&
                  i.title.toLowerCase().includes(q.trim().toLowerCase()),
              )}
            />
          </>
        )}
      </main>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
