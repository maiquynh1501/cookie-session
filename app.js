// Tiện ích quản lý Cookie
const CookieUtil = {
    set: function(name, value, days) {
        let expires = "";
        if (days) {
            const date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            expires = "; expires=" + date.toUTCString();
        }
        document.cookie = name + "=" + (value || "")  + expires + "; path=/";
    },
    get: function(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for(let i=0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) == ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    },
    erase: function(name) {
        document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    }
};

// Quản lý trạng thái Navbar
function updateNavbar() {
    const username = sessionStorage.getItem('username');
    if (username) {
        document.getElementById('nav-login').style.display = 'none';
        document.getElementById('nav-logout').style.display = 'inline-block';
    } else {
        document.getElementById('nav-login').style.display = 'inline-block';
        document.getElementById('nav-logout').style.display = 'none';
    }
}

// Router cơ bản
function router() {
    let hash = window.location.hash || '#/';
    const app = document.getElementById('app');
    
    // Xóa nội dung cũ
    app.innerHTML = ''; 

    // 1. Kiểm tra và áp dụng theme từ Cookie cho body
    const currentTheme = CookieUtil.get('theme') || 'light';
    document.body.className = currentTheme;
    
    // Cập nhật trạng thái thanh menu (Navbar)
    updateNavbar();

    // 2. Xử lý các Route
    
    // GET / (Trang chủ)
    if (hash === '#/') {
        app.innerHTML = `
            <h2>Trang chủ</h2>
            <p>Chào mừng bạn đến với hệ thống.</p>
            <p>Giao diện (theme) hiện tại tải từ Cookie: <strong>${currentTheme}</strong></p>
            <div class="theme-container">
                <a href="#/set-theme/light" class="theme-btn">Chuyển sang giao diện Light</a>
                <a href="#/set-theme/dark" class="theme-btn" style="background-color: #333">Chuyển sang giao diện Dark</a>
            </div>
        `;
    }
    // GET /set-theme/:theme
    else if (hash.startsWith('#/set-theme/')) {
        const theme = hash.replace('#/set-theme/', '');
        // Chỉ chấp nhận 2 giá trị hợp lệ
        if (theme === 'light' || theme === 'dark') {
            CookieUtil.set('theme', theme, 7); // Lưu cookie trong 7 ngày
        } else {
            alert('Theme không hợp lệ!');
        }
        // Sau khi lưu thay đổi, quay lại trang chủ
        window.location.hash = '#/'; 
    }
    // GET /login
    else if (hash === '#/login') {
        const username = sessionStorage.getItem('username');
        if (username) {
            window.location.hash = '#/profile';
            return;
        }

        app.innerHTML = `
            <h2>Đăng nhập</h2>
            <form id="loginForm">
                <input type="text" id="username" placeholder="Nhập username" required />
                <button type="submit">Đăng nhập</button>
            </form>
        `;

        // POST /login (mô phỏng submit form)
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const user = document.getElementById('username').value.trim();
            if (user) {
                // Lưu username và loginTime (thời điểm đăng nhập) vào session
                sessionStorage.setItem('username', user);
                sessionStorage.setItem('loginTime', new Date().toLocaleString('vi-VN'));
                sessionStorage.setItem('profileVisitCount', '0'); // Khởi tạo bộ đếm truy cập
                alert('Đăng nhập thành công!');
                window.location.hash = '#/profile';
            }
        });
    }
    // GET /profile
    else if (hash === '#/profile') {
        // Kiểm soát truy cập: Chưa đăng nhập => Chuyển hướng
        if (!sessionStorage.getItem('username')) {
            alert('Bạn chưa đăng nhập. Vui lòng đăng nhập!');
            window.location.hash = '#/login';
            return;
        }

        // Tăng bộ đếm khi truy cập hoặc F5 route này
        let visitCount = parseInt(sessionStorage.getItem('profileVisitCount') || '0');
        visitCount += 1;
        sessionStorage.setItem('profileVisitCount', visitCount.toString());

        const user = sessionStorage.getItem('username');
        const loginTime = sessionStorage.getItem('loginTime');

        app.innerHTML = `
            <h2>Trang cá nhân</h2>
            <ul>
                <li><strong>Username:</strong> ${user}</li>
                <li><strong>Thời điểm đăng nhập:</strong> ${loginTime}</li>
                <li><strong>Số lần F5/truy cập trang profile trong phiên:</strong> ${visitCount}</li>
            </ul>
        `;
    }
    // GET /logout
    else if (hash === '#/logout') {
        // Xóa thông tin session
        sessionStorage.removeItem('username');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('profileVisitCount');
        
        alert('Đã đăng xuất thành công!');
        window.location.hash = '#/login';
    }
    // Khác
    else {
        app.innerHTML = `<h2>404 - Không tìm thấy trang</h2>`;
    }
}

// Lắng nghe sự kiện đổi route
window.addEventListener('hashchange', router);

// Khởi chạy khi tải trang (F5)
window.addEventListener('load', () => {
    // Router gọi lần đầu để xử lý trạng thái ngay khi khởi động
    router();
});
