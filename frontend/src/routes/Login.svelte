<script>
  import { api, setToken } from "../lib/api";
  let email = "";
  let password = "";
  let msg = "";
  let loading = false;

  async function submit() {
    msg = "";
    loading = true;
    try {
      const { token } = await api("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setToken(token);
      window.location.hash = "#/home";
    } catch (e) {
      msg = e.message;
    } finally {
      loading = false;
    }
  }
</script>

<h2 class="title">Login</h2>
<p class="muted">Welcome back. Enter your details to continue.</p>

<div class="form">
  <div>
    <div class="label">Email</div>
    <input class="input" placeholder="you@example.com" bind:value={email} />
  </div>

  <div>
    <div class="label">Password</div>
    <input
      class="input"
      placeholder="••••••••"
      type="password"
      bind:value={password}
    />
  </div>

  <div class="row">
    <button class="btn" on:click={submit} disabled={loading}>
      {loading ? "Logging in..." : "Login"}
    </button>
    <a class="muted" href="#/register">No account? Register</a>
  </div>

  {#if msg}
    <div class="notice error">{msg}</div>
  {/if}
</div>
