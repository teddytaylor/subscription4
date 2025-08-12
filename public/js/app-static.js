// Static version of the User Subscription Workflow for deployment
// This version simulates backend functionality for demonstration purposes

class SubscriptionWorkflowStatic {
    constructor() {
        this.selectedTier = null;
        this.tierData = {
            basic: { name: 'Basic', price: 29 },
            professional: { name: 'Professional', price: 79 },
            enterprise: { name: 'Enterprise', price: 199 }
        };
        
        // Simulate local storage for demo data
        this.registrations = JSON.parse(localStorage.getItem('demo_registrations') || '[]');
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupFormValidation();
        this.updateStats();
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
            
            // Simulate API call
            await this.submitToLocalStorage(formData);
            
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

    async submitToLocalStorage(formData) {
        // Convert FormData to object
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // Add metadata
        data.selectedTier = this.selectedTier;
        data.registrationDate = new Date().toISOString();
        data.id = Date.now();
        
        // Store in localStorage for demo
        this.registrations.push(data);
        localStorage.setItem('demo_registrations', JSON.stringify(this.registrations));
        
        // Simulate network delay
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Registration stored locally:', data);
                this.updateStats();
                resolve();
            }, 1500);
        });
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

    updateStats() {
        // Update any stats displays if they exist
        const totalUsers = this.registrations.length;
        const tierCounts = this.registrations.reduce((acc, reg) => {
            acc[reg.selectedTier] = (acc[reg.selectedTier] || 0) + 1;
            return acc;
        }, {});
        
        console.log('Demo Statistics:', {
            totalUsers,
            tierCounts,
            registrations: this.registrations
        });
    }

    // Method to export data for analysis
    exportDemoData() {
        const data = {
            registrations: this.registrations,
            summary: {
                total: this.registrations.length,
                byTier: this.registrations.reduce((acc, reg) => {
                    acc[reg.selectedTier] = (acc[reg.selectedTier] || 0) + 1;
                    return acc;
                }, {}),
                exportDate: new Date().toISOString()
            }
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'subscription-demo-data.json';
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize the static application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.subscriptionApp = new SubscriptionWorkflowStatic();
    
    // Add export functionality to window for testing
    window.exportDemoData = () => window.subscriptionApp.exportDemoData();
});

// Add interactive enhancements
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
});
