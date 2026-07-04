function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

document.addEventListener("DOMContentLoaded", () => {
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Payment successful! Redirecting...");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1500);
    });
  }

  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      if (action === "book") {
        window.location.href = "checkout.html";
      } else if (action === "notify") {
        showToast("We'll notify you when matched!");
      }
    });
  });
});
