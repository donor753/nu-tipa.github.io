"use strict";

const form = document.getElementById("feedbackForm");
const username = document.getElementById("username");
const email = document.getElementById("email");
const topic = document.getElementById("topic");
const message = document.getElementById("message");
const agreement = document.getElementById("agreement");
const result = document.getElementById("result");
const preview = document.getElementById("preview");
const charCount = document.getElementById("charCount");
const counter = document.querySelector(".counter");
const previewBtn = document.getElementById("previewBtn");
const theme = document.getElementById("theme");
const starButtons = document.querySelectorAll(".star");
const ratingText = document.getElementById("ratingText");

let selectedRating = 0;


function showError(input, errorId, text) {
    input.classList.add("invalid");
    input.classList.remove("valid");
    input.setAttribute("aria-invalid", "true");
    document.getElementById(errorId).textContent = text;
}

function clearError(input, errorId) {
    input.classList.remove("invalid");
    input.classList.add("valid");
    input.setAttribute("aria-invalid", "false");
    document.getElementById(errorId).textContent = "";
}

function validateName() {
    const value = username.value.trim();

    if (value.length < 2) {
        showError(username, "nameError", "Введите имя (минимум 2 символа)");
        return false;
    }

    clearError(username, "nameError");
    return true;
}

function validateEmail() {
    const value = email.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(value)) {
        showError(email, "emailError", "Введите корректный email");
        return false;
    }

    clearError(email, "emailError");
    return true;
}

function validateTopic() {
    if (topic.value === "") {
        showError(topic, "topicError", "Выберите тему обращения");
        return false;
    }

    clearError(topic, "topicError");
    return true;
}

function validateMessage() {
    const text = message.value.trim();

    if (text.length < 20) {
        showError(message, "messageError", "Сообщение должно содержать минимум 20 символов");
        return false;
    }

    if (text.length > 500) {
        showError(message, "messageError", "Сообщение не должно превышать 500 символов");
        return false;
    }

    clearError(message, "messageError");
    return true;
}

function validateAgreement() {
    if (!agreement.checked) {
        showError(agreement, "agreementError", "Необходимо согласие на обработку данных");
        return false;
    }

    clearError(agreement, "agreementError");
    return true;
}


function updateCounter() {
    const count = message.value.length;
    charCount.textContent = count;
    counter.classList.toggle("warning", count > 450);
}


function getFormData() {
    const selectedContact = document.querySelector('input[name="contact"]:checked');
    let contactText = "Не выбран";

    if (selectedContact !== null) {
        if (selectedContact.value === "email") {
            contactText = "Ответить по электронной почте";
        } else {
            contactText = "Ответ не требуется";
        }
    }

    return {
        name: username.value.trim(),
        email: email.value.trim(),
        topic: topic.value === "" ? "Не выбрана" : topic.options[topic.selectedIndex].text,
        message: message.value.trim(),
        contact: contactText,
        rating: selectedRating === 0 ? "Не указана" : selectedRating + " из 5"
    };
}

function addCardLine(container, label, value) {
    const paragraph = document.createElement("p");
    paragraph.textContent = label + ": " + (value || "Не указано");
    container.append(paragraph);
    return paragraph;
}

function renderCard(container, title, data) {
    container.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = title;
    container.append(heading);

    addCardLine(container, "Имя", data.name);
    addCardLine(container, "Email", data.email);
    addCardLine(container, "Тема", data.topic);
    addCardLine(container, "Способ связи", data.contact);
    addCardLine(container, "Оценка", data.rating);
    const messageParagraph = addCardLine(container, "Сообщение", data.message);
    messageParagraph.classList.add("card-message");
}

function clearCards() {
    result.replaceChildren();
    result.className = "";
    preview.replaceChildren();
    preview.className = "";
}

function resetValidation() {
    const fields = [username, email, topic, message, agreement];

    fields.forEach(function (field) {
        field.classList.remove("valid", "invalid");
        field.removeAttribute("aria-invalid");
    });

    document.querySelectorAll(".error").forEach(function (error) {
        error.textContent = "";
    });

    updateCounter();
    selectedRating = 0;
    updateRating();
}

function showSuccess() {
    const data = getFormData();
    renderCard(result, "Обращение успешно подготовлено!", data);
    result.className = "success-card";

    const thanks = document.createElement("p");
    thanks.textContent = `Спасибо, ${data.name}! Ваша обратная связь очень важна для нас.`;
    result.append(thanks);

    form.reset();
    resetValidation();
}

function showPreview() {
    clearCards();
    renderCard(preview, "Предварительный просмотр", getFormData());
    preview.className = "preview-card";
}

function updateRating() {
    starButtons.forEach(function (button) {
        const value = Number(button.dataset.rating);
        button.classList.toggle("selected", value <= selectedRating);
        button.setAttribute("aria-pressed", String(value === selectedRating));
    });

    if (selectedRating === 0) {
        ratingText.textContent = "Оценка не выбрана.";
    } else {
        ratingText.textContent = `Ваша оценка: ${selectedRating} из 5`;
    }
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearCards();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isTopicValid = validateTopic();
    const isMessageValid = validateMessage();
    const isAgreementValid = validateAgreement();
    const isFormValid = isNameValid && isEmailValid && isTopicValid &&
        isMessageValid && isAgreementValid;

    console.log("Данные формы:", getFormData(), "Согласие:", agreement.checked);

    if (isFormValid) {
        console.log("Все данные корректны!");
        showSuccess();
    } else {
        console.log("Форма содержит ошибки!");
        form.querySelector(".invalid").focus();
    }
});

username.addEventListener("input", validateName);
email.addEventListener("input", validateEmail);
topic.addEventListener("change", validateTopic);
agreement.addEventListener("change", validateAgreement);

message.addEventListener("input", function () {
    updateCounter();
    validateMessage();
});

form.addEventListener("input", clearCards);
form.addEventListener("change", clearCards);
previewBtn.addEventListener("click", showPreview);

starButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        selectedRating = Number(button.dataset.rating);
        updateRating();
        clearCards();
    });
});

theme.addEventListener("change", function () {
    document.body.classList.toggle("dark", theme.value === "dark");
});

updateCounter();
updateRating();
