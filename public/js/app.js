// User Subscription Workflow JavaScript
class SubscriptionWorkflow {
    constructor() {
        this.selectedTier = null;
        this.tierData = {
            basic: { name: 'Basic', price: 29 },
            professional: { name: 'Professional', price: 79 },
            enterprise: { name: 'Enterprise', price: 199 }
        };
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupFormValidation();
    }

    bindEvents() {
        // Tier selection buttons
        document.querySelectorAll('.select-tier-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tier = e.target.getAttribute('data-tier');
                this.selectTier(tier);
            });
        });

        // Back button
        document.getElementById('back-btn').addEventListener('click', () => {
            this.showTierSelection();
        });

        // Form submission
        document.getElementById('subscription-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmission();
        });

        // Real-time validation
        const inputs = document.querySelectorAll('input[required], select[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    selectTier(tier) {
        this.selectedTier = tier;
        
        // Update UI to show selected tier
        document.querySelectorAll('.tier-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        document.querySelector(`[data-tier="${tier}"]`).classList.add('selected');
        
        // Show registration form
        this.showRegistrationForm();
    }

    showRegistrationForm() {
        const tierData = this.tierData[this.selectedTier];
        
        // Update selected plan display
        document.getElementById('selected-plan').innerHTML = `
            <strong>Selected Plan:</strong> ${tierData.name} - $${tierData.price}/month
        `;
        
        // Hide tier selection and show form
        document.getElementById('subscription-tiers').style.display = 'none';
        document.getElementById('registration-form').style.display = 'block';
        
        // Smooth scroll to form
        document.getElementById('registration-form').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    showTierSelection() {
        document.getElementById('registration-form').style.display = 'none';
        document.getElementById('subscription-tiers').style.display = 'grid';
        
        // Clear form
        document.getElementById('subscription-form').reset();
        this.clearAllErrors();
        
        // Scroll to tiers
        document.getElementById('subscription-tiers').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    setupFormValidation() {
        // Email validation pattern
        const emailInput = document.getElementById('email');
        emailInput.addEventListener('input', () => {
            const email = emailInput.value;
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (email && !emailPattern.test(email)) {
                this.showFieldError('email', 'Please enter a valid email address');
            } else {
                this.clearFieldError(emailInput);
            }
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        
        // Required field validation
        if (field.hasAttribute('required') && !value) {
            this.showFieldError(fieldName, `${this.getFieldLabel(fieldName)} is required`);
            return false;
        }
        
        // Email validation
        if (fieldName === 'email' && value) {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(value)) {
                this.showFieldError(fieldName, 'Please enter a valid email address');
                return false;
            }
        }
        
        // Terms checkbox validation
        if (fieldName === 'terms' && !field.checked) {
            this.showFieldError(fieldName, 'You must agree to the terms and conditions');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }

    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        field.classList.add('error');
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    clearFieldError(field) {
        const fieldName = field.name || field.id;
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        field.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    }

    clearAllErrors() {
        document.querySelectorAll('.error').forEach(el => {
            el.classList.remove('error');
        });
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
        });
    }

    getFieldLabel(fieldName) {
        const labels = {
            firstName: 'First Name',
            lastName: 'Last Name',
            email: 'Email Address',
            terms: 'Terms and Conditions'
        };
        return labels[fieldName] || fieldName;
    }

    validateForm() {
        const requiredFields = document.querySelectorAll('input[required], select[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    async handleFormSubmission() {
        if (!this.validateForm()) {
            return;
        }
        
        const submitBtn = document.getElementById('submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        // Show loading state
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        
        try {
            // Collect form data
            const formData = new FormData(document.getElementById('subscription-form'));
            formData.append('selectedTier', this.selectedTier);
            
            // Simulate API call
            await this.submitToAPI(formData);
            
            // Show success message
            this.showSuccessMessage();
            
        } catch (error) {
            console.error('Submission error:', error);
            alert('There was an error processing your registration. Please try again.');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
        }
    }

    async submitToAPI(formData) {
        // Convert FormData to object for easier handling
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Add selected tier to data
        data.selectedTier = this.selectedTier;

        try {
            const response = await fetch('/api/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Registration failed');
            }

            console.log('Registration successful:', result);
            return result;

        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    showSuccessMessage() {
        const tierData = this.tierData[this.selectedTier];
        
        // Update success message
        document.getElementById('success-plan').textContent = tierData.name;
        
        // Hide form and show success
        document.getElementById('registration-form').style.display = 'none';
        document.getElementById('success-message').style.display = 'block';
        
        // Scroll to success message
        document.getElementById('success-message').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SubscriptionWorkflow();
});

// Add some interactive enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to tier cards
    document.querySelectorAll('.tier-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (!card.classList.contains('selected')) {
                card.style.transform = 'translateY(-8px) scale(1.02)';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            if (!card.classList.contains('selected')) {
                card.style.transform = '';
            }
        });
    });
    
    // Add smooth scrolling for better UX
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});
