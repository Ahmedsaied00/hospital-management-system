async function handleLogin() {
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;

    if (!user || !pass) {
        Swal.fire({ icon: 'warning', title: 'Wait!', text: 'Please enter both username and password.' });
        return;
    }

    try {
        // بنبعت طلب للسيرفر بتاعنا (تأكدي إن الباك إيند شغال)
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await response.json();

        // لو الرد فيه مشكلة (يوزر غلط أو باسورد غلط)
        if (!response.ok) {
            Swal.fire({ icon: 'error', title: 'Login Failed', text: data.message || 'Invalid credentials' });
            return;
        }

        // لو اللوجين نجح، بنحفظ بيانات اليوزر في الـ Session
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('role', data.role);
        sessionStorage.setItem('username', data.username);

        Swal.fire({
            icon: 'success',
            title: `Welcome, ${data.username}!`,
            text: `Logged in as ${data.role}`,
            showConfirmButton: false,
            timer: 1500
        }).then(() => {
            // توجيه لصفحة الداشبورد
            window.location.href = "dashboard.html";
        });

    } catch (error) {
        console.error("Login Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the server.' });
    }
}