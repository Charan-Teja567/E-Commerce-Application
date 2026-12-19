
// ========================================
// ShopEase - Authentication JavaScript
// ========================================

// ========================================
// LOGIN
// ========================================

async function login(event) {

    event.preventDefault();

    const emailInput =
        document.getElementById("email");

    const passwordInput =
        document.getElementById("password");

    const message =
        document.getElementById("loginMessage");

    if (!emailInput || !passwordInput) {
        console.error("Email or password field not found.");
        return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // ========================================
    // VALIDATION
    // ========================================

    if (!email || !password) {

        if (message) {
            message.textContent =
                "Please enter email and password.";

            message.style.color = "red";
        }

        return;
    }

    try {

        // ========================================
        // SIGNIN API
        // ========================================

        const response = await fetch(
            "http://localhost:8080/users/signin",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        if (!response.ok) {

            const errorText = await response.text();

            console.error("Login failed:", errorText);

            if (message) {
                message.textContent =
                    "Invalid email or password.";

                message.style.color = "red";
            }

            return;
        }

        // ========================================
        // GET JWT
        // ========================================

        const token = await response.text();

        console.log("Login successful");
        console.log("JWT received");

        // ========================================
        // SAVE JWT AND USER EMAIL
        // ========================================

        localStorage.setItem("token", token);
        localStorage.setItem("userEmail", email);

        // Remove previous user's cart ID.
        // We will fetch the correct cart below.

        localStorage.removeItem("cartId");

        // ========================================
        // GET LOGGED-IN USER'S CART
        // ========================================

        const cartResponse = await fetch(
            "http://localhost:8080/cart/me",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!cartResponse.ok) {

            const errorText = await cartResponse.text();

            console.error(
                "Cart initialization failed:",
                cartResponse.status,
                errorText
            );

            if (message) {
                message.textContent =
                    "Login successful, but unable to load your cart.";

                message.style.color = "red";
            }

            return;
        }

        const cart = await cartResponse.json();

        // ========================================
        // SAVE ACTUAL CART ID
        // ========================================

        localStorage.setItem(
            "cartId",
            cart.cartId
        );

        console.log(
            "User cart loaded:",
            cart
        );

        // ========================================
        // SUCCESS MESSAGE
        // ========================================

        if (message) {
            message.textContent =
                "Login successful!";

            message.style.color = "green";
        }

        // ========================================
        // REDIRECT
        // ========================================

        setTimeout(function () {

            window.location.href = "products.html";

        }, 500);

    } catch (error) {

        console.error("Login error:", error);

        if (message) {
            message.textContent =
                "Unable to connect to the server. Make sure Spring Boot is running.";

            message.style.color = "red";
        }
    }
}

// ========================================
// LOGOUT
// ========================================

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("cartId");

    window.location.href = "login.html";
}

// ========================================
// CONNECT LOGIN FORM
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const loginForm =
            document.getElementById("loginForm");

        if (loginForm) {

            loginForm.addEventListener(
                "submit",
                login
            );
        }
    }
);
