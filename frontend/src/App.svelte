<script>
  import Login from "./routes/Login.svelte";
  import Register from "./routes/Register.svelte";
  import Home from "./routes/Home.svelte";
  import { getToken } from "./lib/api";

  let route = window.location.hash.replace("#", "") || "/login";
  const onHash = () =>
    (route = window.location.hash.replace("#", "") || "/login");
  window.addEventListener("hashchange", onHash);

  // If already logged in, default to home
  if (getToken() && route === "/login") window.location.hash = "#/home";

  const is = (r) => route === r;
</script>

<div class="container">
  <div class="shell">
    <section class="card">
      <div class="card-inner">
        <div class="brand">
          <div class="logo"></div>
          <div>
            <h1 class="h1">Svelte Auth Starter</h1>
            <p class="sub">Register, login, and a protected home page.</p>
          </div>
        </div>

        <div style="height:14px;"></div>

        <nav class="nav">
          <a class:active={is("/login")} href="#/login">Login</a>
          <a class:active={is("/register")} href="#/register">Register</a>
          <a class:active={is("/home")} href="#/home">Home</a>
        </nav>

        <div style="height:16px;"></div>

        {#if route === "/login"}
          <Login />
        {:else if route === "/register"}
          <Register />
        {:else if route === "/home"}
          <Home />
        {:else}
          <p class="muted">Not found</p>
        {/if}
      </div>
    </section>

    <aside class="card">
      <div class="card-inner">
        <h2 class="title">Tips</h2>
        <p class="muted">
          Use a real email + a password you can remember. This demo stores a JWT
          in localStorage.
        </p>

        <div style="height:10px;"></div>

        <div class="kv">
          <div class="kv-item">
            <span>Frontend</span><span>localhost:5173</span>
          </div>
          <div class="kv-item">
            <span>Backend</span><span>localhost:4000</span>
          </div>
          <div class="kv-item">
            <span>DB</span><span>Postgres (Docker)</span>
          </div>
        </div>

        <div style="height:14px;"></div>

        <p class="muted">
          Next upgrade: move auth to <b>httpOnly cookies</b> for better security.
        </p>
      </div>
    </aside>
  </div>
</div>
