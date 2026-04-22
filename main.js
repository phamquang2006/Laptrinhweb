// kiểm tra login
function checkLoginStatus(){
    const userMenu = document.getElementById("userMenu");
    if(!userMenu) return; // trang không có menu thì bỏ qua
    const isLogin = localStorage.getItem("isLogin");
    if(isLogin === "true"){
        userMenu.onclick = () =>
            location.href="/assets/html/user.html";
    }else{
        userMenu.onclick = () =>
            location.href="/assets/html/login.html";
    }
}
// login 
async function dangNhap(){
    const usernameEl = document.getElementById("username");
    const passwordEl = document.getElementById("password");
    if(!usernameEl || !passwordEl) return;

    const username = usernameEl.value.trim();
    const password = passwordEl.value.trim();

    if(!username || !password){
        alert("Vui lòng nhập tài khoản và mật khẩu!");
        return;
    }

    try {
        const res = await fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        let data = {};
        try {
            data = await res.json();
        } catch (_) {
            data = {};
        }

        if(res.ok){
            localStorage.setItem("isLogin","true");
            localStorage.setItem("userName", username);
            alert("Đăng nhập thành công!");
            location.href="/index.html";
        } else {
            alert(data.message || "Đăng nhập thất bại!");
        }
    } catch (err) {
        alert("Không kết nối được server. Vui lòng kiểm tra lại server Node.");
    }
}
//captcha
let currentCaptcha = "";
function generateCaptcha(){
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    currentCaptcha = "";
    for(let i=0;i<5;i++){
        currentCaptcha += chars[Math.floor(Math.random()*chars.length)];
    }
    const captchaBox = document.getElementById("captcha");
    if(captchaBox) captchaBox.innerText = currentCaptcha;
}
// login bang sbd
function dangNhapSBD(){
    const sbdInput = document.getElementById("sbd");
    const cccdInput = document.getElementById("cccd");
    // nếu trang không có input thì thoát (tránh lỗi trang khác)
    if(!sbdInput || !cccdInput) return;
    const sbd = sbdInput.value.trim();
    const cccd = cccdInput.value.trim();

    if(sbd !== "" && cccd !== ""){
        localStorage.setItem("isLogin","true");
        localStorage.setItem("userName","Thi sinh");
        localStorage.setItem("sbd",sbd);
        addNotification("Dang nhap bang so bao danh thanh cong: " + sbd + ".");
        alert("Đăng nhập thành công!");
        window.location.href = "/index.html";
    }
    else{
        alert("Vui lòng nhập đầy đủ Số Báo Danh và CCCD!");
    }
}
//logout
function logout(){
    localStorage.removeItem("isLogin");
    localStorage.removeItem("userName");
    location.href="/assets/html/login.html";
}
//CHẶN TRANG LOGIN KHI ĐÃ LOGIN
function blockLoginPage(){
    if(localStorage.getItem("isLogin")==="true"){
        location.href="/index.html";
    }
}
// BẢO VỆ TRANG (PHẢI LOGIN) 
function requireLogin(){
    if(localStorage.getItem("isLogin")!=="true"){
        alert("Vui lòng đăng nhập!");
        location.href="/assets/html/login.html";
    }
}
//CHẠY SAU KHI HTML LOAD 
document.addEventListener("DOMContentLoaded", function(){
    checkLoginStatus();
    const logo = document.getElementById("logo");
    if(logo){
        logo.onclick = function() {
            window.location.href = "../../index.html";
        };
    }

    const soNVEl = document.getElementById("soNV");
    const soTienEl = document.getElementById("soTien");
    if(soNVEl && soTienEl){
        soNVEl.innerText = soNV;
        soTienEl.innerText = soTien.toLocaleString();
    }
});
document.addEventListener("DOMContentLoaded", function(){
    if(document.getElementById("captcha")){
        generateCaptcha();
    }
});
// lấy tất cả menu
var menus = document.querySelectorAll('.navbar__page');
menus.forEach(function(menu) {
    menu.addEventListener('click', function () {
        var name = this.innerText.trim();
        if (name === "Trang Chủ") {
            window.location.href = "../../index.html";
        }
         if (name === "Tra Cứu Điểm Thi") {
            window.location.href = "/assets/html/tracuudiemthi.html";
        }
        if (name === "Tra Cứu Nguyện Vọng") {
            window.location.href = "/assets/html/tracuunguyenvong.html";
        }
        if (name === "Đăng Kí Nguyện Vọng") {
            window.location.href = "/assets/html/dangkynv.html";
        }
        if (name === "Thanh Toán") {
            window.location.href = "/assets/html/thanhtoan.html";
        }
        if (name === "Hướng Dẫn") {
            window.location.href = "/assets/html/huongdan.html";
        }
    });
});
let danhSachNV = [];

/* đăng ký */
function dangKy(){

    let truong = document.querySelectorAll("select")[0].value;
    let nganh = document.querySelectorAll("select")[1].value;
    let tohop = document.querySelectorAll("select")[2].value;

    if(!truong || !nganh || !tohop){
        alert("Vui lòng chọn đầy đủ thông tin!");
        return;
    }

    danhSachNV.push({ truong, nganh, tohop });

    addNotification("Da dang ky nguyen vong: " + truong + " - " + nganh + " (" + tohop + ").");

    hienThi();

    localStorage.setItem("dsNV", JSON.stringify(danhSachNV));
    localStorage.setItem("soNV", danhSachNV.length);
}

/* hiển thị */
function hienThi(){
    let tbody = document.getElementById("dsNV");
    if(!tbody) return;

    tbody.innerHTML = "";

    danhSachNV.forEach((nv, index)=>{
        tbody.innerHTML += `
            <tr>
                <td>${index+1}</td>
                <td>${nv.truong}</td>
                <td>${nv.nganh}</td>
                <td>${nv.tohop}</td>
            </tr>
        `;
    });

    let box = document.getElementById("ketqua");
    if(box) box.style.display = "block";
}
/* ===== LẤY DỮ LIỆU ===== */
let soNV = parseInt(localStorage.getItem("soNV")) || 0;
let soTien = soNV * 10000;

/* ===== QR THANH TOAN ===== */
const qrData = {
    momo: {
        img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOMO_THANHTOAN",
        text: "Quét QR MoMo để thanh toán"
    },
    zalopay: {
        img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=ZALOPAY_THANHTOAN",
        text: "Quét QR ZaloPay để thanh toán"
    },
    bank: {
        vietcombank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=VCB_TRANSFER",
            text: "Quét QR Vietcombank để chuyển khoản"
        },
        techcombank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=TCB_TRANSFER",
            text: "Quét QR Techcombank để chuyển khoản"
        },
        mbbank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MBB_TRANSFER",
            text: "Quét QR MB Bank để chuyển khoản"
        },
        bidv: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=BIDV_TRANSFER",
            text: "Quét QR BIDV để chuyển khoản"
        },
        agribank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=AGRIBANK_TRANSFER",
            text: "Quét QR Agribank để chuyển khoản"
        },
        acb: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=ACB_TRANSFER",
            text: "Quét QR ACB để chuyển khoản"
        },
        vpbank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=VPBANK_TRANSFER",
            text: "Quét QR VPBank để chuyển khoản"
        },
        sacombank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=SACOMBANK_TRANSFER",
            text: "Quét QR Sacombank để chuyển khoản"
        },
        tpbank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=TPBANK_TRANSFER",
            text: "Quét QR TPBank để chuyển khoản"
        },
        hdbank: {
            img: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=HDBANK_TRANSFER",
            text: "Quét QR HDBank để chuyển khoản"
        }
    }
};

let selected = "";
let selectedBank = "";

/* ===== CHỌN PHƯƠNG THỨC ===== */
function chon(el, method){
    document.querySelectorAll(".method").forEach(m=>m.classList.remove("active"));
    el.classList.add("active");

    selected = method;
    selectedBank = "";

    const bankOptions = document.getElementById("bankOptions");
    const qrBox = document.getElementById("qrBox");

    document.querySelectorAll(".bank-item").forEach(b=>b.classList.remove("active"));

    if(method === "bank"){
        bankOptions.style.display = "grid";
        qrBox.style.display = "none";
        document.getElementById("qrImg").src = "";
        document.getElementById("qrText").innerText = "Vui lòng chọn ngân hàng để hiện mã thanh toán";
        return;
    }

    bankOptions.style.display = "none";
    qrBox.style.display = "block";
    document.getElementById("qrImg").src = qrData[method].img;
    document.getElementById("qrText").innerText = qrData[method].text;
}

function chonNganHang(el, bankKey){
    if(selected !== "bank") return;

    document.querySelectorAll(".bank-item").forEach(b=>b.classList.remove("active"));
    el.classList.add("active");

    selectedBank = bankKey;

    document.getElementById("qrBox").style.display = "block";
    document.getElementById("qrImg").src = qrData.bank[bankKey].img;
    document.getElementById("qrText").innerText = qrData.bank[bankKey].text;
}

/* ===== THANH TOÁN ===== */
function thanhToan(){

    if(soNV === 0){
        alert("Bạn chưa đăng ký nguyện vọng!");
        return;
    }

    if(selected === ""){
        alert("Vui lòng chọn phương thức!");
        return;
    }

    if(selected === "bank" && selectedBank === ""){
        alert("Vui lòng chọn ngân hàng trước khi thanh toán!");
        return;
    }

    if(selected === "bank"){
        addNotification("Da thanh toan le phi xet tuyen qua ngan hang: " + selectedBank + ". So tien: " + soTien.toLocaleString() + " VND.");
    }else if(selected === "momo"){
        addNotification("Da thanh toan le phi xet tuyen qua MoMo. So tien: " + soTien.toLocaleString() + " VND.");
    }else if(selected === "zalopay"){
        addNotification("Da thanh toan le phi xet tuyen qua ZaloPay. So tien: " + soTien.toLocaleString() + " VND.");
    }

    alert("Thanh toán thành công!\nSố tiền: " + soTien.toLocaleString() + " VNĐ");

    localStorage.removeItem("soNV");
}

/* load lại */
window.onload = function(){
    let data = localStorage.getItem("dsNV");

    if(data){
        danhSachNV = JSON.parse(data);
        hienThi();
    }
}

/* lấy danh sách thông báo */
let notifications = JSON.parse(localStorage.getItem("notiList")) || [];

/* thêm thông báo */
function addNotification(message){

    setTimeout(() => {

        notifications.unshift(message);

        localStorage.setItem("notiList", JSON.stringify(notifications));

        renderNotification();

    }, 10000); // delay 10s
}

/* hiển thị */
function renderNotification(){

    let list = document.getElementById("notifyList");
    if(!list) return;

    list.innerHTML = "";

    if(notifications.length === 0){
        list.innerHTML = "<li class='empty'>Chưa có thông báo</li>";
        return;
    }

    notifications.forEach(noti => {
        list.innerHTML += `<li>${noti}</li>`;
    });
}

/* load lại khi vào trang */
window.addEventListener("load", renderNotification);