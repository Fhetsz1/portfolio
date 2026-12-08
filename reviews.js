// reviews.js — sends the review to your Cloudflare Worker endpoint
(function () {
  const form = document.getElementById("review-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  const honeypot = document.getElementById("rv-website");

  if (!form || !statusEl || !submitBtn) return;

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "status " + type;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("rv-name").value.trim();
    const review = document.getElementById("rv-text").value.trim();
    const ratingEl = document.querySelector('input[name="rating"]:checked');
    const rating = ratingEl ? Number(ratingEl.value) : NaN;

    if (!name || !review || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      setStatus("Please fill in your name, pick a rating and write a short review.", "error");
      return;
    }

    // Honeypot: bots fill this, humans don't. Pretend it worked.
    if (honeypot && honeypot.value.trim()) {
      form.reset();
      setStatus("Thanks! Your review was sent.", "success");
      return;
    }

    const endpoint = ((window.CONFIG && window.CONFIG.endpointUrl) || "").trim();
    if (!endpoint || endpoint.includes("YOUR_WORKER_URL_HERE")) {
      setStatus("Reviews aren't set up yet — add your endpoint URL in config.js.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    setStatus("Sending your review…", "info");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, rating, review }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "HTTP " + res.status);
      }

      form.reset();
      setStatus("Thanks! Your review was sent. ✦", "success");
    } catch (err) {
      console.error("Review send failed:", err);
      setStatus("Something went wrong sending your review. Please try again later.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send review";
    }
  });
})();
