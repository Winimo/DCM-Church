const forms = document.querySelectorAll(".track-form");

forms.forEach((form) => {
    // Automatically find all required fields, the bar, and status text INSIDE this specific form
    const requiredFields = form.querySelectorAll("[required]");
    const bar = form.querySelector(".bar");
    const statusText = form.querySelector(".form-status");
    const textarea = form.querySelector("textarea");

    form.addEventListener("input", () => {
        const missing = [];

        // Check every required field in this form (works for 3, 5, or 20 fields)
        requiredFields.forEach((field) => {
            if (field.value.trim() === "") {
                // Grab the name from data-label (or fallback to 'Field')
                missing.push(field.dataset.label || "Field");
            }
        });

        // Calculate completion percentage dynamically
        const totalFields = requiredFields.length;
        const completedCount = totalFields - missing.length;
        const progressPercent = (completedCount / totalFields) * 100;

        bar.style.height = "10px";
        bar.style.width = progressPercent + "%";
        bar.style.backgroundColor = completedCount === totalFields ? "green" : "orange";

        // Build the status message
        let message = missing.length > 0 
            ? `Still needed (${missing.length})` 
            : "All required fields complete!";

        // If this form has a textarea with a maxlength, include remaining characters
        if (textarea && textarea.maxLength > 0) {
            const remaining = textarea.maxLength - textarea.value.length;
            message += ` | ${remaining} characters left`;
        }

        statusText.textContent = message;
    });
});

 forms.forEach(function(form) {
const emailInput = document.getElementById('email');
const errorMsg = document.getElementById('errorMsg');
const submitBtn = form.querySelector('.prayer-button');

  // Simple, reliable pattern: text + @ + text + . + 2 or more letters
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

form.addEventListener('submit', function(event) {
const emailValue = emailInput.value.trim();

if (!emailPattern.test(emailValue)) {
    event.preventDefault(); // Stops the form from submitting
      errorMsg.textContent = 'Please enter a valid email address.';
    } else {
      errorMsg.textContent = ''; // Clear any previous errors
      // Disable the button so users can't double-submit
      submitBtn.disabled = true;
      
      // Inject the spinner icon + loading text
      submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';
    }
})
});
const checkBoxes = document.querySelectorAll('input[type="checkbox"]');
checkBoxes.forEach((box) => {
    box.addEventListener('change', () => {
      if (box.checked) {
        checkBoxes.forEach((other) => {
          if (other !== box) other.checked = false;
        });
      }
    });
  });

const carouselContainer = document.querySelector('.home-ministry');
const totalMinistries = carouselContainer.querySelectorAll('.home-ministry div').length;
let currentMinistryIndex = 0;

const updateCarousel = () => {
  currentMinistryIndex = (currentMinistryIndex + 1) % totalMinistries;
  carouselContainer.style.transform = `translateX(-${currentMinistryIndex * 200}px)`;
};

setInterval(updateCarousel, 1000);


  