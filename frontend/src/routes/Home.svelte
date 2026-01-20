<script>
  import { api, clearToken, getToken } from "../lib/api";

  let me = null;
  let msg = "";
  let loading = true;

  async function load() {
    msg = "";
    loading = true;

    if (!getToken()) {
      window.location.hash = "#/login";
      return;
    }

    try {
      const res = await api("/me");
      me = res.user;
    } catch (e) {
      msg = e.message;
      clearToken();
      window.location.hash = "#/login";
    } finally {
      loading = false;
    }
  }

  function logout() {
    clearToken();
    window.location.hash = "#/login";
  }

  load();
</script>

<h2 class="title">Home</h2>
<p class="muted">
  This page is protected. You can only see it if you’re logged in.
</p>

{#if loading}
  <div class="notice">Loading your profile…</div>
{:else if me}
  <div class="kv">
    <div class="kv-item"><span>Email</span><span>{me.email}</span></div>
    <div class="kv-item"><span>User ID</span><span>{me.id}</span></div>
    <div class="kv-item">
      <span>Token</span><span class="muted">Valid (JWT)</span>
    </div>
  </div>

  <div style="height:14px;"></div>

  <button class="btn btn-ghost" on:click={logout}>Logout</button>
{/if}

{#if msg}
  <div class="notice error">{msg}</div>
{/if}
