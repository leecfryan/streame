<script>
  import { api } from "../lib/api";
  let email = "";
  let password = "";
  let msg = "";
  let ok = "";
  let loading = false;

  async function submit() {
    msg = "";
    ok = "";
    loading = true;
    try {
      await api("/auth/register", {
        method: "POST",
        body: { email, password },
      });
      ok = "Account created! Redirecting to login...";
      setTimeout(() => (window.location.hash = "#/login"), 600);
    } catch (e) {
      msg = e.message;
    } finally {
      loading = false;
    }
  }
</script>

<h2 class="title">Register</h2>
<p class="muted">Create an account in a few seconds.</p>

<div class="form">
  <div>
    <div class="label">Email</div>
    <input class="input" placeholder="you@example.com" bind:value={email} />
  </div>

  <div>
    <div class="label">Password</div>
    <input
      class="input"
      placeholder="Min 6 characters"
      type="password"
      bind:value={password}
    />
  </div>

  <div class="row">
    <button class="btn" on:click={submit} disabled={loading}>
      {loading ? "Creating..." : "Create account"}
    </button>
    <a class="muted" href="#/login">Already have an account? Login</a>
  </div>

  {#if ok}
    <div class="notice ok">{ok}</div>
  {/if}
  {#if msg}
    <div class="notice error">{msg}</div>
  {/if}
</div>
