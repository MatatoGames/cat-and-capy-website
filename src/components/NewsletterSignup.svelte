<script lang="ts">
  import { KIT_FORM_ID, RHYTHM_TAG_ID, kitSubscribeUrl } from "../lib/newsletter";
  import { stickerImage } from "../lib/cats";
  import { pop } from "../lib/sound";

  interface Props {
    /** "full" for the main page section, "compact" for the links page and /rhythm, "inline" for a slim one-line form inside a game card */
    variant?: "full" | "compact" | "inline";
    /** Text on the submit button */
    cta?: string;
    /** "inline" only: small line under the heading */
    note?: string;
  }
  let { variant = "full", cta = "Count me in!", note = "" }: Props = $props();

  let email = $state("");
  let olderThan13 = $state(false);
  let honeypot = $state("");
  let status = $state<"idle" | "sending" | "verify" | "done" | "error">("idle");
  let errorText = $state("");

  const uid = Math.random().toString(36).slice(2, 8);
  const action = KIT_FORM_ID ? kitSubscribeUrl(KIT_FORM_ID) : "";
  const celebrate = ["BeanTheChonk", "Lucy", "TysonCat", "WalterEugene", "ChocoHanakuso"];

  async function submit(e: SubmitEvent): Promise<void> {
    e.preventDefault();
    if (status === "sending") return;
    if (!olderThan13) {
      status = "error";
      errorText = "Please confirm you're 13 or older.";
      return;
    }
    if (honeypot) {
      status = "done"; // quietly ignore bots
      return;
    }
    status = "sending";
    errorText = "";

    // Local preview without a Kit form: pretend it worked so the flow can be tested
    if (!KIT_FORM_ID) {
      await new Promise((r) => setTimeout(r, 600));
      status = "done";
      pop(1.3);
      return;
    }

    const body = new FormData();
    body.append("email_address", email.trim());
    // Everyone who signs up asked for early access to the rhythm game
    if (RHYTHM_TAG_ID) body.append("tags[]", RHYTHM_TAG_ID);

    try {
      const res = await fetch(action, { method: "POST", body, headers: { Accept: "application/json" } });
      const data = (await res.json().catch(() => ({}))) as { status?: string; url?: string; errors?: { messages?: string[] } };
      if (data.status === "quarantined" && data.url) {
        // Kit's spam filter wants a quick robot check; its page finishes the signup
        status = "verify";
        setTimeout(() => window.location.assign(data.url!), 1200);
      } else if (res.ok && data.status !== "failed") {
        status = "done";
        pop(1.3);
      } else {
        status = "error";
        errorText = data.errors?.messages?.[0] ?? "That didn't work. Check the email address and try again.";
      }
    } catch {
      status = "error";
      errorText = "Couldn't reach the signup service. Check your connection and try again.";
    }
  }
</script>

<div class="signup {variant}">
  {#if status === "done"}
    <div class="done" role="status">
      <div class="cats" aria-hidden="true">
        {#each celebrate as id, i (id)}
          <img src={stickerImage(id)} alt="" style="--i:{i}" />
        {/each}
      </div>
      <p class="big">You're in! 🎉</p>
      <p>Check your inbox 💌</p>
    </div>
  {:else if status === "verify"}
    <div class="done" role="status">
      <p class="big">One more step!</p>
      <p>Quick robot check…</p>
    </div>
  {:else}
    <form method="post" {action} onsubmit={submit}>
      {#if variant === "inline"}
        <p class="what">💌 Cat &amp; Capy newsletter{#if note}<small>{note}</small>{/if}</p>
      {/if}
      <label class="visually-hidden" for="email-{uid}">Email address</label>
      <div class="row">
      <input
          id="email-{uid}"
          type="email"
          name="email_address"
          required
          autocomplete="email"
          inputmode="email"
          placeholder={variant === "inline" ? "Your email" : "you@example.com"}
          bind:value={email}
          disabled={status === "sending"}
        />
      </div>

      {#if variant === "inline"}
        <label class="age">
          <input type="checkbox" required bind:checked={olderThan13} disabled={status === "sending"} />
          <span>I'm 13 or older</span>
          <a href="https://matatogames.com/catandcapy-privacy-policy.html" target="_blank" rel="noopener">Privacy</a>
        </label>
        <button class="btn btn--sun submit" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Signing up…" : cta}
        </button>
      {:else}
      <label class="check">
        <input type="checkbox" required bind:checked={olderThan13} disabled={status === "sending"} />
        <span>I'm 13 or older</span>
      </label>
      {/if}
      {#if RHYTHM_TAG_ID}<input type="hidden" name="tags[]" value={RHYTHM_TAG_ID} />{/if}

      {#if variant !== "inline"}
      <button class="btn btn--sun submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Signing up…" : cta}
      </button>
      {/if}

      <!-- Bots fill in fields people can't see -->
      <input class="visually-hidden" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" bind:value={honeypot} />

      {#if status === "error"}
        <p class="error" role="alert">{errorText}</p>
      {/if}

      {#if variant !== "inline"}
      <p class="fine">
        Cat &amp; Capy news, now and then. No spam, unsubscribe anytime.
        <a href="https://matatogames.com/catandcapy-privacy-policy.html" target="_blank" rel="noopener">Privacy policy</a>
      </p>
      {/if}
    </form>
  {/if}
</div>

<style>
  .signup {
    background: #fff; border: 3px solid var(--navy); border-radius: 24px;
    box-shadow: 0 6px 0 var(--navy); padding: clamp(18px, 4vw, 28px);
    text-align: left; color: var(--navy);
  }
  .full { max-width: 640px; margin: 28px auto 0; }

  input[type="email"] {
    display: block; width: 100%; font: 700 1.05rem var(--body); color: var(--navy);
    padding: 12px 16px; border-radius: 14px; border: 2.5px solid var(--navy); background: var(--cream);
  }
  input[type="email"]::placeholder { color: #8a83a0; }
  input[type="email"]:focus { outline: 3px solid var(--orange); outline-offset: 1px; background: #fff; }
  .submit { margin-top: 14px; cursor: pointer; font-size: 1.1rem; }
  .submit:disabled { opacity: .7; cursor: progress; }
  @media (max-width: 480px) { .submit { width: 100%; } }

  .check {
    display: flex; gap: 10px; align-items: flex-start; margin-top: 12px; cursor: pointer;
    font-weight: 700; font-size: .95rem; line-height: 1.4; color: var(--ink);
    background: var(--cream-2); border-radius: 14px; padding: 10px 12px;
  }
  .check input { flex: none; width: 20px; height: 20px; margin-top: 1px; accent-color: var(--berry); }

  .fine { margin: 12px 0 0; font-size: .8rem; color: var(--ink-soft); }
  .fine a { color: var(--berry); font-weight: 800; }
  .error { margin: 10px 0 0; color: var(--berry); font-weight: 800; }

  .done { text-align: center; padding: 6px 0; }
  .done .big { font: 400 1.8rem var(--display); color: var(--navy); margin: 8px 0 4px; }
  .done p { margin: 0; font-weight: 700; color: var(--ink-soft); }
  .cats { display: flex; justify-content: center; height: 72px; }
  .cats img {
    width: 64px; height: auto; margin: 0 -8px; align-self: flex-end;
    animation: hop .6s cubic-bezier(.3, 1.6, .5, 1) calc(var(--i) * 90ms) both;
  }
  @keyframes hop { from { transform: translateY(40px) scale(.4); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .cats img { animation: none; } }

  /* Slim form inside a game card: no white box, email + button on one line */
  .inline { background: none; border: 0; box-shadow: none; padding: 0; color: #fff; }
  /* one box, items stacked: email, 13+ tick, button */
  .inline form {
    display: flex; flex-direction: column; gap: 8px;
    padding: 10px; border-radius: 18px;
    background: rgba(30, 27, 58, .55); border: 2px solid rgba(255, 255, 255, .35);
  }
  .inline .what { margin: 0 0 0 4px; font: 400 1rem/1.2 var(--display); letter-spacing: .02em; color: #fff; }
  .inline .what small { display: block; font: 700 .8rem/1.3 var(--body); letter-spacing: 0; color: var(--sun); }
  .inline input[type="email"] { padding: 8px 14px; font-size: 1rem; border-radius: 999px; border-width: 2.5px; background: #fff; }
  .inline .age {
    display: flex; align-items: center; gap: 8px; cursor: pointer;
    font: 800 .9rem var(--body); color: #fff;
  }
  .inline .age input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--sun); }
  .inline .age a { margin-left: auto; color: #fff; font-size: .8rem; opacity: .9; }
  .inline .submit { margin: 0; width: 100%; padding: .4em 1em; font-size: 1.05rem; box-shadow: 0 3px 0 var(--navy); border-width: 2.5px; }
  @media (max-width: 700px) {
    .inline form { gap: 6px; padding: 8px; }
    .inline input[type="email"] { padding: 6px 12px; }
    .inline .submit { padding: .3em 1em; font-size: 1rem; }
  }
  .inline .error { color: #fff; background: var(--berry); border-radius: 10px; padding: 4px 10px; margin: 0; font-size: .85rem; }
  .inline .done { text-align: left; padding: 0; }
  .inline .done .big { font-size: 1.3rem; color: #fff; margin: 0; }
  .inline .done p { color: #fff; }
  .inline .cats { display: none; }

  .visually-hidden {
    position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
</style>
