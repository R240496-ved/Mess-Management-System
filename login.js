document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    if (localStorage.getItem('ce_logged_in') === 'true') {
        window.location.href = 'canteen.html';
        return;
    }

    // Modal close
    document.getElementById('closeSuccessModalBtn').addEventListener('click', () => {
        document.getElementById('successModal').classList.remove('active');
        window.location.href = 'canteen.html'; // redirect on close
    });

    // Form Submissions
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('sendOtpBtn').addEventListener('click', sendOtp);
    document.getElementById('signupForm').addEventListener('submit', handleSignupVerify);
});

function switchAuthView(view) {
    document.getElementById('authErrorMsg').style.display = 'none';
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const tabLogin = document.getElementById('tabLogin');
    const tabSignup = document.getElementById('tabSignup');

    if (view === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
        tabLogin.classList.remove('active');
        tabSignup.classList.add('active');
        switchSignupStep(1); // reset to step 1
    }
}

function switchSignupStep(step) {
    document.getElementById('authErrorMsg').style.display = 'none';
    if (step === 1) {
        document.getElementById('signupStep1').style.display = 'block';
        document.getElementById('signupStep2').style.display = 'none';
    } else {
        document.getElementById('signupStep1').style.display = 'none';
        document.getElementById('signupStep2').style.display = 'block';
    }
}

function sendOtp() {
    const email = document.getElementById('signupEmail').value.trim();
    const name = document.getElementById('signupName').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (!email || !name || !password) {
        showError('Please fill in all fields to register.');
        return;
    }

    const btn = document.getElementById('sendOtpBtn');
    btn.textContent = 'Sending Email...';
    btn.disabled = true;

    // Simulate sending email backend call
    setTimeout(() => {
        btn.textContent = 'Send Verification Email';
        btn.disabled = false;
        switchSignupStep(2);
    }, 1500);
}

function handleSignupVerify(e) {
    e.preventDefault();
    const otp = document.getElementById('signupOtp').value.trim();
    
    // Simulate backend verification
    if (otp !== '123456') {
        showError('Invalid verification code! (Hint: use 123456)');
        return;
    }

    // Mark as logged in locally
    localStorage.setItem('ce_logged_in', 'true');
    showSuccessModal('Email Verified! You can now log in.');
    
    // Optionally auto-transition back to login view:
    setTimeout(() => {
        switchAuthView('login');
        document.getElementById('successModal').classList.remove('active');
    }, 2000);
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showError('Please enter both email and password.');
        return;
    }

    // Simulate login success locally
    localStorage.setItem('ce_logged_in', 'true');
    window.location.href = 'canteen.html';
}

function showError(msg) {
    const errorBox = document.getElementById('authErrorMsg');
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
}

function showSuccessModal(title) {
    document.getElementById('successModalTitle').textContent = title;
    document.getElementById('successModal').classList.add('active');
}
