"use strict";

const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const popupClose = document.getElementById("popupClose");
const popupOk = document.getElementById("popupOk");
const openPopupButtons = document.querySelectorAll(".open-popup");

const contactForm = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const messageError = document.getElementById("messageError");

function showPopup(title, text) {
  popupTitle.textContent = title;
  popupText.textContent = text;
  popup.classList.add("show");
}

function hidePopup() {
  popup.classList.remove("show");
}

openPopupButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const subject = button.dataset.subject || "Новий запит на квиток";
    showPopup("Запит прийнято", `${subject}. Ми зв'яжемося з вами найближчим часом.`);
  });
});

popupClose.addEventListener("click", hidePopup);
popupOk.addEventListener("click", hidePopup);

popup.addEventListener("click", (event) => {
  if (event.target === popup) {
    hidePopup();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && popup.classList.contains("show")) {
    hidePopup();
  }
});

document.querySelectorAll(".nav a[href^='#']").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);

    if (!target) return;

    const headerOffset = document.querySelector(".header").offsetHeight + 10;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({ top: targetTop, behavior: "smooth" });
  });
});

function setError(element, text) {
  element.textContent = text;
}

function clearErrors() {
  setError(nameError, "");
  setError(emailError, "");
  setError(messageError, "");
}

function validateForm() {
  clearErrors();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();

  let isValid = true;
  const nameRegex = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'\-\s]{2,}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!nameRegex.test(name)) {
    setError(nameError, "Вкажіть коректне ім'я (мінімум 2 символи).");
    isValid = false;
  }

  if (!emailRegex.test(email)) {
    setError(emailError, "Вкажіть коректний email.");
    isValid = false;
  }

  if (message.length < 10) {
    setError(messageError, "Повідомлення має містити щонайменше 10 символів.");
    isValid = false;
  }

  return isValid;
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const endpoint = "https://httpbin.org/get";
  const params = new URLSearchParams({
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    message: messageInput.value.trim()
  });

  submitBtn.disabled = true;
  const originalButtonText = submitBtn.textContent;
  submitBtn.textContent = "Надсилаємо...";

  try {
    const response = await fetch(`${endpoint}?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    contactForm.reset();
    showPopup("Дані відправлено", "Форма успішно надіслана. Дякуємо за звернення.");
  } catch {
    showPopup("Помилка відправки", "Не вдалося надіслати запит. Спробуйте ще раз.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalButtonText;
  }
});