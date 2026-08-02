const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const year = document.getElementById("year");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("open");
  });
}

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const submitButton = contactForm.querySelector('button[type="submit"]');

    if (!name || !email || !message) {
      formStatus.textContent = "Please fill in all fields.";
      formStatus.style.color = "#b00020";
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      formStatus.style.color = "#b00020";
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
    }

    formStatus.textContent = "Sending...";
    formStatus.style.color = "#5f6673";

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!response.ok) {
        const errorPayload = await response.json();
        const firstError =
          errorPayload.errors && errorPayload.errors.length > 0
            ? errorPayload.errors[0]
            : "Unable to submit. Please try again.";
        formStatus.textContent = firstError;
        formStatus.style.color = "#b00020";
        return;
      }

      formStatus.textContent = "Thanks! Your message has been received.";
      formStatus.style.color = "#1f7a1f";
      contactForm.reset();
    } catch (_error) {
      formStatus.textContent = "Network error. Please try again.";
      formStatus.style.color = "#b00020";
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}
