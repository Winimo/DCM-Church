const forms = document.querySelectorAll(".track-form");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

forms.forEach(function(form) {
  const standardFields = form.querySelectorAll('input[required]:not([type="checkbox"]):not([type="radio"]), textarea[required], select[required]');
  const choiceGroups = form.querySelectorAll('.checkbox-group[data-required="true"]');
  
  const emailInput = form.querySelector('input[type="email"]');
  const progressText = form.querySelector('.form-status');
  const submitStatus = form.querySelector('.submit-status');
  const progressBar = form.querySelector('.bar');
  const errorMsg = form.querySelector('.error-msg');
  const submitBtn = form.querySelector('button[type="submit"]');

  function updateFormProgress() {
    let completedCount = 0;

    standardFields.forEach(field => {
      if (field.value.trim() !== '') completedCount++;
    });

    choiceGroups.forEach(group => {
      if (group.querySelector('input:checked') !== null) completedCount++;
    });

    const totalQuestions = standardFields.length + choiceGroups.length;
    const remaining = totalQuestions - completedCount;

    if (progressText) {
      progressText.textContent = `${remaining} fields remaining`;
    }

    if (progressBar && totalQuestions > 0) {
      const percentage = (completedCount / totalQuestions) * 100;
      progressBar.style.width = `${percentage}%`;
      if (percentage < 30) progressBar.style.backgroundColor = '#e74c3c';
      else if (percentage < 70) progressBar.style.backgroundColor = '#f39c12';
      else if (percentage < 100) progressBar.style.backgroundColor = '#3498db';
      else progressBar.style.backgroundColor = '#2ecc71';
    }
  }

  form.addEventListener('input', updateFormProgress);
  form.addEventListener('change', updateFormProgress);
  updateFormProgress();

  form.addEventListener('submit', async function(event) {
    event.preventDefault();

    // 1. Honeypot check
    const botCheck = form.querySelector('input[name="botcheck"]');
    if (botCheck && botCheck.checked) return;

    // 2. Validation
    let isValid = true;
    let validationMessage = '';

    if (emailInput && emailInput.value.trim() !== '' && !emailPattern.test(emailInput.value.trim())) {
      isValid = false;
      validationMessage = 'Please enter a valid email address.';
    }

    choiceGroups.forEach(group => {
      if (group.querySelector('input:checked') === null) {
        isValid = false;
        if (!validationMessage) {
          validationMessage = 'Please select an option for all required questions.';
        }
      }
    });

    if (!isValid) {
      if (errorMsg) errorMsg.textContent = validationMessage;
      return;
    }

    // 3. UI loading state
    if (errorMsg) errorMsg.textContent = '';
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Submit';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';
    }
    if (submitStatus) submitStatus.textContent = "Sending inquiry...";

    // 4. Determine WhatsApp number & Department (from dropdown OR form data-whatsapp)
    const deptSelect = form.querySelector('#departmentSelect, .departmentSelect, .dept-select');
    let targetWhatsApp = form.getAttribute('data-whatsapp') || '';
    let departmentName = '';

    if (deptSelect && deptSelect.value) {
      targetWhatsApp = deptSelect.value;
      departmentName = deptSelect.options[deptSelect.selectedIndex].getAttribute('data-dept') || deptSelect.options[deptSelect.selectedIndex].text;
    }
    // Strip all spaces/dashes from the phone number
    targetWhatsApp = targetWhatsApp.replace(/[\s\-+]/g, '');

    // 5. Prepare FormData & automatically build WhatsApp message from all named fields
    const formData = new FormData(form);
    if (departmentName) {
      formData.set("Department", departmentName);
    }

    const greeting = form.getAttribute('data-greeting') || "Hello, I submitted a form on your website.";
    let whatsappLines = [greeting, ""];

    formData.forEach((value, key) => {
      // Skip hidden bot fields or empty values
      if (key !== "botcheck" && key !== "access_key" && value.toString().trim() !== "") {
        whatsappLines.push(`*${key}:* ${value.toString().trim()}`);
      }
    });

    // 6. Send to Formspree/Web3Forms endpoint specified on this form
    const endpoint = form.getAttribute('data-endpoint');
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: "POST",
          body: formData,
          headers: { "Accept": "application/json" }
        });
        if (submitStatus) submitStatus.textContent = "Saved! Opening WhatsApp...";
      } catch (error) {
        if (submitStatus) submitStatus.textContent = "Opening WhatsApp...";
      }
    }

    // 7. Reset form
    form.reset();
    updateFormProgress();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }

    // 8. Open WhatsApp if a valid number is present
    if (targetWhatsApp && targetWhatsApp !== "none") {
      const encodedMessage = encodeURIComponent(whatsappLines.join("\n"));
      const whatsappURL = `https://wa.me/${targetWhatsApp}?text=${encodedMessage}`;
      window.location.href = whatsappURL;
      return;
    }
  });
});


const carouselContainer = document.querySelector('.home-ministry');
if (carouselContainer) {
  const totalMinistries = carouselContainer.querySelectorAll('.home-ministry div').length;
  const mobileCarousel = window.matchMedia('(max-width: 768px)');
  let currentMinistryIndex = 0;

  const updateCarousel = () => {
    currentMinistryIndex = (currentMinistryIndex + 1) % totalMinistries;
    const slideWidth = mobileCarousel.matches ? 320 : 200;
    carouselContainer.style.transform = `translateX(-${currentMinistryIndex * slideWidth}px)`;
  };

  setInterval(updateCarousel, 800);
}
