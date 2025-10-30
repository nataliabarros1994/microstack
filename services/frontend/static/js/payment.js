// Payment.js - Complete payment handling for MicroStack pricing page

// Global variables
let currentPlanPrice = 0;
let currentPlanName = '';

/**
 * Open payment modal with plan details
 */
function openPaymentModal(planName, price) {
    currentPlanName = planName.charAt(0).toUpperCase() + planName.slice(1);
    currentPlanPrice = price;

    // Update modal content
    document.getElementById('modalPlanName').textContent = currentPlanName;
    document.getElementById('summaryPlanName').textContent = currentPlanName;
    document.getElementById('totalAmount').textContent = `$${price.toFixed(2)}`;

    // Reset form
    document.getElementById('paymentForm').reset();
    resetValidation();

    // Show credit card by default and hide installments initially
    document.getElementById('creditCard').checked = true;
    document.getElementById('installmentSection').style.display = 'block';
    updateInstallmentText();

    // Show modal
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    paymentModal.show();
}

/**
 * Format card number with spaces (####  ####  #### ####)
 */
document.addEventListener('DOMContentLoaded', function() {
    const cardNumberInput = document.getElementById('cardNumber');
    const expiryDateInput = document.getElementById('expiryDate');
    const cvvInput = document.getElementById('cvv');

    // Card number formatting
    cardNumberInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = '';

        for (let i = 0; i < value.length && i < 16; i++) {
            if (i > 0 && i % 4 === 0) {
                formattedValue += ' ';
            }
            formattedValue += value[i];
        }

        e.target.value = formattedValue;

        // Remove invalid class when user starts typing
        if (e.target.classList.contains('is-invalid') && value.length > 0) {
            e.target.classList.remove('is-invalid');
        }
    });

    // Expiry date formatting (MM/YY)
    expiryDateInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }

        e.target.value = value;

        // Remove invalid class when user starts typing
        if (e.target.classList.contains('is-invalid') && value.length > 0) {
            e.target.classList.remove('is-invalid');
        }
    });

    // CVV - only numbers
    cvvInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);

        // Remove invalid class when user starts typing
        if (e.target.classList.contains('is-invalid') && e.target.value.length > 0) {
            e.target.classList.remove('is-invalid');
        }
    });

    // Card type toggle
    const creditCardRadio = document.getElementById('creditCard');
    const debitCardRadio = document.getElementById('debitCard');
    const installmentSection = document.getElementById('installmentSection');

    creditCardRadio.addEventListener('change', function() {
        if (this.checked) {
            installmentSection.style.display = 'block';
            updateInstallmentText();
        }
    });

    debitCardRadio.addEventListener('change', function() {
        if (this.checked) {
            installmentSection.style.display = 'none';
        }
    });

    // Installment change
    document.getElementById('installments').addEventListener('change', updateInstallmentText);

    // Form submission
    document.getElementById('paymentForm').addEventListener('submit', handlePaymentSubmission);
});

/**
 * Update installment calculation text
 */
function updateInstallmentText() {
    const installments = parseInt(document.getElementById('installments').value);
    const installmentText = document.getElementById('installmentText');

    if (installments === 1) {
        installmentText.textContent = `Total: $${currentPlanPrice.toFixed(2)}`;
    } else {
        const monthlyPayment = currentPlanPrice / installments;
        const total = currentPlanPrice;
        installmentText.textContent = `${installments}x of $${monthlyPayment.toFixed(2)} = $${total.toFixed(2)} total`;
    }
}

/**
 * Validate card number (Luhn algorithm) with detailed error messages
 */
function validateCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');

    if (cleaned.length === 0) {
        return { valid: false, error: 'Card number is required' };
    }

    if (!/^\d+$/.test(cleaned)) {
        return { valid: false, error: 'Card number must contain only digits' };
    }

    if (cleaned.length < 13) {
        return { valid: false, error: 'Card number is too short (minimum 13 digits)' };
    }

    if (cleaned.length > 19) {
        return { valid: false, error: 'Card number is too long (maximum 19 digits)' };
    }

    if (cleaned.length !== 16 && cleaned.length !== 15 && cleaned.length !== 13) {
        return { valid: false, error: 'Invalid card number length' };
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned[i]);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    if ((sum % 10) !== 0) {
        return { valid: false, error: 'Invalid card number (failed checksum validation)' };
    }

    return { valid: true, error: null };
}

/**
 * Validate expiry date with detailed error messages
 */
function validateExpiryDate(expiryDate) {
    if (!expiryDate || expiryDate.length === 0) {
        return { valid: false, error: 'Expiry date is required' };
    }

    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
        return { valid: false, error: 'Expiry date must be in MM/YY format' };
    }

    const [month, year] = expiryDate.split('/').map(num => parseInt(num));

    if (month < 1 || month > 12) {
        return { valid: false, error: 'Invalid month (must be 01-12)' };
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    if (year < currentYear) {
        return { valid: false, error: 'Card has expired (invalid year)' };
    }

    if (year === currentYear && month < currentMonth) {
        return { valid: false, error: 'Card has expired (invalid month)' };
    }

    return { valid: true, error: null };
}

/**
 * Validate CVV with detailed error messages
 */
function validateCVV(cvv, cardBrand) {
    if (!cvv || cvv.length === 0) {
        return { valid: false, error: 'CVV is required' };
    }

    if (!/^\d+$/.test(cvv)) {
        return { valid: false, error: 'CVV must contain only digits' };
    }

    const length = cvv.length;

    // American Express requires 4 digits, others require 3
    if (cardBrand === 'amex') {
        if (length < 4) {
            return { valid: false, error: 'American Express CVV must be 4 digits' };
        }
        if (length > 4) {
            return { valid: false, error: 'CVV is too long (American Express requires exactly 4 digits)' };
        }
        return { valid: true, error: null };
    }

    if (length < 3) {
        return { valid: false, error: 'CVV must be at least 3 digits' };
    }

    if (length > 4) {
        return { valid: false, error: 'CVV is too long (maximum 4 digits)' };
    }

    return { valid: true, error: null };
}

/**
 * Reset validation state
 */
function resetValidation() {
    document.querySelectorAll('.form-control, .form-select').forEach(field => {
        field.classList.remove('is-invalid');
        const feedback = field.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.textContent = '';
        }
    });
}

/**
 * Show validation error message
 */
function showValidationError(fieldId, message) {
    const field = document.getElementById(fieldId);
    field.classList.add('is-invalid');

    // Find or create invalid-feedback element
    let feedback = field.nextElementSibling;
    if (!feedback || !feedback.classList.contains('invalid-feedback')) {
        feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        field.parentNode.insertBefore(feedback, field.nextSibling);
    }
    feedback.textContent = message;
    feedback.style.display = 'block';
}

/**
 * Handle payment form submission
 */
async function handlePaymentSubmission(e) {
    e.preventDefault();

    let isValid = true;
    resetValidation();

    // Get form values
    const fullName = document.getElementById('fullName').value.trim();
    const cardBrand = document.getElementById('cardBrand').value;
    const cardNumber = document.getElementById('cardNumber').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    const cardType = document.querySelector('input[name="cardType"]:checked').value;
    const installments = cardType === 'credit' ? document.getElementById('installments').value : '1';

    // Validate full name
    if (fullName.length < 3) {
        showValidationError('fullName', 'Full name must be at least 3 characters');
        isValid = false;
    }

    // Validate card brand
    if (!cardBrand) {
        showValidationError('cardBrand', 'Please select a card brand');
        isValid = false;
    }

    // Validate card number with detailed error messages
    const cardValidation = validateCardNumber(cardNumber);
    if (!cardValidation.valid) {
        showValidationError('cardNumber', cardValidation.error);
        isValid = false;
    }

    // Validate expiry date with detailed error messages
    const expiryValidation = validateExpiryDate(expiryDate);
    if (!expiryValidation.valid) {
        showValidationError('expiryDate', expiryValidation.error);
        isValid = false;
    }

    // Validate CVV with detailed error messages
    const cvvValidation = validateCVV(cvv, cardBrand);
    if (!cvvValidation.valid) {
        showValidationError('cvv', cvvValidation.error);
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    // Show loading state
    const submitBtn = document.getElementById('submitPaymentBtn');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';

    // Simulate payment processing (2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Send payment completion to backend and trigger email
    try {
        // Extract email from full name (simple approach - in production, add separate email field)
        const userEmail = prompt('Please enter your email address for confirmation:') || 'customer@example.com';

        const response = await fetch('/api/payment/complete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_name: fullName,
                user_email: userEmail,
                plan_name: currentPlanName,
                amount: currentPlanPrice,
                payment_method: cardType
            })
        });

        const result = await response.json();

        if (!result.success) {
            console.error('Payment completion failed:', result.message);
        }
    } catch (error) {
        console.error('Error sending payment completion:', error);
    }

    // Hide payment modal
    const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
    paymentModal.hide();

    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;

    // Show success modal
    setTimeout(() => {
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();

        // Reset form after modal closes
        document.getElementById('successModal').addEventListener('hidden.bs.modal', function() {
            document.getElementById('paymentForm').reset();
            resetValidation();
        }, { once: true });
    }, 500);
}

/**
 * Pay with PayPal (simulate redirect)
 */
async function payWithPayPal() {
    // Get user email for confirmation
    const userEmail = prompt('Please enter your email address for PayPal payment:') || 'customer@example.com';
    const userName = prompt('Please enter your full name:') || 'Customer';

    // Hide payment modal
    const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
    paymentModal.hide();

    // Show PayPal redirect modal
    setTimeout(async () => {
        const paypalModal = new bootstrap.Modal(document.getElementById('paypalModal'));
        paypalModal.show();

        // Simulate redirect delay (3 seconds)
        setTimeout(async () => {
            // Send payment completion to backend
            try {
                await fetch('/api/payment/complete', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_name: userName,
                        user_email: userEmail,
                        plan_name: currentPlanName,
                        amount: currentPlanPrice,
                        payment_method: 'paypal'
                    })
                });
            } catch (error) {
                console.error('Error sending payment completion:', error);
            }

            paypalModal.hide();

            // Show success modal
            setTimeout(() => {
                const successModal = new bootstrap.Modal(document.getElementById('successModal'));
                successModal.show();
            }, 500);
        }, 3000);
    }, 500);
}

/**
 * Pay with Payoneer (simulate redirect)
 */
async function payWithPayoneer() {
    // Get user email for confirmation
    const userEmail = prompt('Please enter your email address for Payoneer payment:') || 'customer@example.com';
    const userName = prompt('Please enter your full name:') || 'Customer';

    // Hide payment modal
    const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
    paymentModal.hide();

    // Show Payoneer redirect modal
    setTimeout(async () => {
        const payoneerModal = new bootstrap.Modal(document.getElementById('payoneerModal'));
        payoneerModal.show();

        // Simulate redirect delay (3 seconds)
        setTimeout(async () => {
            // Send payment completion to backend
            try {
                await fetch('/api/payment/complete', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_name: userName,
                        user_email: userEmail,
                        plan_name: currentPlanName,
                        amount: currentPlanPrice,
                        payment_method: 'payoneer'
                    })
                });
            } catch (error) {
                console.error('Error sending payment completion:', error);
            }

            payoneerModal.hide();

            // Show success modal
            setTimeout(() => {
                const successModal = new bootstrap.Modal(document.getElementById('successModal'));
                successModal.show();
            }, 500);
        }, 3000);
    }, 500);
}

// Log when script loads
console.log('Payment.js loaded successfully');
