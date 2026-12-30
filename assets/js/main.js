(function () {
  "use strict";

  // Current year in footer
  var yearEls = document.querySelectorAll("[data-year]");
  for (var i = 0; i < yearEls.length; i++) {
    yearEls[i].textContent = new Date().getFullYear();
  }

  // Mobile menu
  var toggle = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!e.target.closest(".site-header")) setOpen(false);
    });
  }

  // Estimate form (Web3Forms)
  var form = document.getElementById("estimate-form");
  if (form) {
    var statusEl = document.getElementById("estimate-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var keyInput = form.querySelector('input[name="access_key"]');
    var fallback = "Please call or text (904) 654-9059 or email Nunnlawncare@icloud.com.";
    var setStatus = function (msg, ok) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = "form-status " + (ok ? "is-ok" : "is-err");
    };

    // Message when someone returns from the no-JavaScript fallback redirect
    if (/[?&]sent=1/.test(window.location.search)) {
      setStatus("Thanks! Your request was sent. We'll get back to you soon.", true);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var key = (keyInput && keyInput.value || "").replace(/\s+/g, "");
      if (!key || key.indexOf("YOUR_") === 0) {
        setStatus("Online requests are not switched on yet. " + fallback, false);
        return;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.label = submitBtn.innerHTML;
        submitBtn.textContent = "Sending...";
      }
      setStatus("", false);
      statusEl.className = "form-status";

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      })
        .then(function (res) { return res.json().then(function (json) { return { ok: res.ok, json: json }; }); })
        .then(function (result) {
          if (result.ok && result.json && result.json.success) {
            form.reset();
            setStatus("Thanks! Your request was sent. We'll get back to you soon — usually within one business day. For anything urgent, call or text (904) 654-9059.", true);
            if (statusEl && statusEl.scrollIntoView) statusEl.scrollIntoView({ block: "center", behavior: "smooth" });
          } else {
            setStatus("Sorry, the form did not send. " + fallback, false);
          }
        })
        .catch(function () {
          setStatus("Sorry, the form did not send. " + fallback, false);
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            if (submitBtn.dataset.label) submitBtn.innerHTML = submitBtn.dataset.label;
          }
        });
    });
  }

  // Header shadow on scroll
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
})();
