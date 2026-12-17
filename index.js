const forms = document.querySelectorAll(".track-form");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

forms.forEach(function(form) {
  const standardFields = form.querySelectorAll('input[required]:not([type="checkbox"]):not([type="radio"]), textarea[required], select[required]');
  const choiceGroups = form.querySelectorAll('.checkbox-group[data-required="true"]');
  
  const emailInput = form.querySelector('input[type="email"]');
  const statusText = form.querySelector('.form-status');
  const progressBar = form.querySelector('.bar');
  const errorMsg = form.querySelector('.error-msg'); // Make sure the HTML uses class="error-msg"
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
      const checkedInput = group.querySelector('input:checked');
      if (checkedInput !== null) {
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

  // Validate everything on Submit
  form.addEventListener('submit', function(event) {
    let isValid = true;
    let message = '';

    // Check email format
    if (emailInput && !emailPattern.test(emailInput.value.trim())) {
      isValid = false;
      message = 'Please enter a valid email address.';
    }

    // Check if any of the 5 checkbox groups are unanswered
    choiceGroups.forEach(function(group) {
      if (group.querySelector('input:checked') === null) {
        isValid = false;
        if (!message) {
          message = 'Please select an option for all Yes/No and multiple-choice questions.';
        }
      }
    });

    if (!isValid) {
      event.preventDefault();
      if (errorMsg) errorMsg.textContent = message;
    } else {
      if (errorMsg) errorMsg.textContent = '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';
      }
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
