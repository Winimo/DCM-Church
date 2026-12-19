const forms = document.querySelectorAll(".track-form");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

forms.forEach(function(form) {
  const standardFields = form.querySelectorAll('input[required]:not([type="checkbox"]):not([type="radio"]), textarea[required], select[required]');
  const choiceGroups = form.querySelectorAll('.checkbox-group[data-required="true"]');
  
  const emailInput = form.querySelector('input[type="email"]');
  const statusText = form.querySelector('.form-status');
  const textStatus = document.getElementById("formStatus");
  const progressBar = form.querySelector('.bar');
  const errorMsg = form.querySelector('.error-msg');
  const submitBtn = form.querySelector('button[type="submit"]');

  function updateFormProgress() {
    let completedCount = 0;

    // 1. Count filled text, email, date, and textarea inputs
    standardFields.forEach(function(field) {
      if (field.value.trim() !== '') {
        completedCount++;
      }
    });

    // 2. Count choice groups with at least 1 checkbox checked
    choiceGroups.forEach(function(group) {
      if (group.querySelector('input:checked') !== null) {
        completedCount++;
      }
    });

    const totalQuestions = standardFields.length + choiceGroups.length;
    const remaining = totalQuestions - completedCount;

    if (statusText) {
      statusText.textContent = `${remaining} fields remaining`;
    }

    if (progressBar && totalQuestions > 0) {
      const percentage = (completedCount / totalQuestions) * 100;
      progressBar.style.width = `${percentage}%`;

      if (percentage < 30) {
        progressBar.style.backgroundColor = '#e74c3c'; // Red (0% - 29%)
      } else if (percentage < 70) {
        progressBar.style.backgroundColor = '#f39c12'; // Orange (30% - 69%)
      } else if (percentage < 100) {
        progressBar.style.backgroundColor = '#3498db'; // Blue (70% - 99%)
      } else {
        progressBar.style.backgroundColor = '#2ecc71'; // Green (100% complete)
      }
    }
  }

  // Update progress on typing or clicking checkboxes/radios
  form.addEventListener('input', updateFormProgress);
  form.addEventListener('change', updateFormProgress);
  updateFormProgress(); // Run immediately on page load

  // Single async submit handler for Validation + Formspree + WhatsApp
  form.addEventListener('submit', async function(event) {
    event.preventDefault(); // Always stop default reload so fetch & WhatsApp can run

    // 1. Honeypot spam check (optional if you added id="botcheck")
    const botCheck = form.querySelector('#botcheck');
    if (botCheck && botCheck.checked) return;

    // 2. Validate inputs
    let isValid = true;
    let validationMessage = '';

    if (emailInput && emailInput.value.trim() !== '' && !emailPattern.test(emailInput.value.trim())) {
      isValid = false;
      validationMessage = 'Please enter a valid email address.';
    }

    choiceGroups.forEach(function(group) {
      if (group.querySelector('input:checked') === null) {
        isValid = false;
        if (!validationMessage) {
          validationMessage = 'Please select an option for all Yes/No and multiple-choice questions.';
        }
      }
    });

    if (!isValid) {
      if (errorMsg) errorMsg.textContent = validationMessage;
      return; // Stop here if validation fails
    }

    // 3. Passed validation: update UI
    if (errorMsg) errorMsg.textContent = '';
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Submit';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';
    }
    if (textStatus) textStatus.textContent = "Sending inquiry...";

    // 4. Grab form values safely (using optional chaining in case a field isn't on every form)
    const name = form.querySelector('#fullName')?.value.trim() || '';
    const extraMessage = form.querySelector('#parentMessage')?.value.trim() || '';

    const deptSelect = form.querySelector('#departmentSelect');
    const selectedWhatsApp = deptSelect ? deptSelect.value.replace(/\s+/g, '') : '';
    const departmentName = deptSelect 
      ? deptSelect.options[deptSelect.selectedIndex].getAttribute('data-dept') 
      : 'General Office';

    // 5. Send data to Formspree in the background
    const formData = new FormData(form);
    if (deptSelect) {
      formData.set("Department", departmentName);
    }

    try {
      // Replace YOUR_FORM_ID with your actual Formspree ID
      await fetch("https://formspree.io/f/maejdznq", {
        method: "POST",
        body: formData,
        headers: {
          "Accept": "application/json"
        }
      });

      if (textStatus) textStatus.textContent = "Email saved! Opening WhatsApp...";
    } catch (error) {
      if (textStatus) textStatus.textContent = "Opening WhatsApp...";
    }

    // 6. Build and open WhatsApp URL (if a valid WhatsApp number is selected)
    if (selectedWhatsApp && selectedWhatsApp !== "none") {
      let message1 = `Hello (${departmentName}), I submitted an inquiry on the website.%0A%0A` +
                     `*Name:* ${name}%0A`;

      if (extraMessage) {
        message1 += `%0A*Question:* ${extraMessage}`;
      }

      const whatsappURL = `https://wa.me/${selectedWhatsApp}?text=${message1}`;
      window.open(whatsappURL, "_blank");
    }

    // 7. Reset form, progress bar, and button
    form.reset();
    updateFormProgress();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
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
