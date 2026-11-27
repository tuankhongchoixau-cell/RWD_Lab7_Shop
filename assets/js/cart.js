
// ========================================
// RWD SHOP - BÀI 5
// GIỎ HÀNG VÀ ĐẶT HÀNG
// ========================================

(function () {

    // ====================================
    // 1. KHAI BÁO
    // ====================================

    const CART_KEY = "cart";
    const ORDER_KEY = "orders";

    const products = window.products || [];

    const cartItemsContainer = document.getElementById("cartItems");
    const summaryQuantity = document.getElementById("summaryQuantity");
    const summaryTotal = document.getElementById("summaryTotal");

    const orderForm = document.getElementById("orderForm");

    const customerName = document.getElementById("customerName");
    const customerPhone = document.getElementById("customerPhone");
    const customerAddress = document.getElementById("customerAddress");
    const customerNote = document.getElementById("customerNote");

    const nameError = document.getElementById("nameError");
    const phoneError = document.getElementById("phoneError");
    const addressError = document.getElementById("addressError");

    const orderFormMessage = document.getElementById("orderFormMessage");

    const orderSuccess = document.getElementById("orderSuccess");
    const successMessage = document.getElementById("successMessage");


    // ====================================
    // 2. ĐỌC GIỎ HÀNG
    // ====================================

    function getCart() {

        try {

            const cart = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            if (!Array.isArray(cart)) return [];

            return cart.filter(function (item) {

                return item &&
                    Number.isInteger(Number(item.id)) &&
                    Number(item.qty) >= 1;

            }).map(function (item) {

                return {
                    id: Number(item.id),
                    qty: Math.floor(Number(item.qty))
                };

            });

        } catch (error) {

            return [];

        }

    }


    // ====================================
    // 3. LƯU GIỎ HÀNG
    // ====================================

    function saveCart(cart) {

        try {

            localStorage.setItem(
                CART_KEY,
                JSON.stringify(cart)
            );

            if (window.updateCartBadge) {
                window.updateCartBadge();
            }

            renderCart();

        } catch (error) {

            alert("Không thể lưu giỏ hàng. Vui lòng thử lại.");

        }

    }


    // ====================================
    // 4. ĐỌC DANH SÁCH ĐƠN HÀNG
    // ====================================

    function getOrders() {

        try {

            const orders = JSON.parse(
                localStorage.getItem(ORDER_KEY) || "[]"
            );

            return Array.isArray(orders) ? orders : [];

        } catch (error) {

            return [];

        }

    }


    // ====================================
    // 5. ĐỊNH DẠNG TIỀN VÀ HTML
    // ====================================

    function formatCurrency(price) {

        return Number(price).toLocaleString("vi-VN") + " ₫";

    }


    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];

        });

    }


    // ====================================
    // 6. HIỂN THỊ GIỎ HÀNG TRỐNG
    // ====================================

    function renderEmptyCart() {

        cartItemsContainer.innerHTML = `

            <div class="empty-cart">

                <div class="empty-cart-icon">🛒</div>

                <h3>Giỏ hàng của bạn đang trống</h3>

                <p>
                    Hãy khám phá các món ăn ngon
                    và thêm sản phẩm vào giỏ hàng nhé!
                </p>

                <a href="index.html#products" class="btn-primary">
                    Quay lại trang sản phẩm
                </a>

            </div>

        `;

        summaryQuantity.textContent = "0";
        summaryTotal.textContent = "0 ₫";

    }


    // ====================================
    // 7. HIỂN THỊ DANH SÁCH GIỎ HÀNG
    // ====================================

    function renderCart() {

        if (!cartItemsContainer) return;

        const cart = getCart();

        if (cart.length === 0) {

            renderEmptyCart();

            return;

        }

        let totalQuantity = 0;
        let totalPrice = 0;
        let html = "";


        cart.forEach(function (item) {

            const product = products.find(function (p) {

                return Number(p.id) === Number(item.id);

            });

            if (!product) return;

            const qty = Math.max(
                1,
                Math.floor(Number(item.qty) || 1)
            );

            const subtotal = product.price * qty;

            totalQuantity += qty;
            totalPrice += subtotal;

            const originalImage = product.img
                .replace("/optimized/", "/original/")
                .replace(/\.webp$/i, ".jpg");


            html += `

                <tr>

                    <td data-label="Sản phẩm">

                        <div class="cart-product">

                            <img
                                src="${escapeHTML(product.img)}"
                                data-fallback="${escapeHTML(originalImage)}"
                                alt="${escapeHTML(product.name)}"
                                class="cart-product-img"
                                width="100"
                                height="100"
                                loading="lazy">

                            <div class="cart-product-info">

                                <h3>
                                    ${escapeHTML(product.name)}
                                </h3>

                                <span class="cart-product-category">
                                    ${escapeHTML(product.category)}
                                </span>

                            </div>

                        </div>

                    </td>


                    <td data-label="Đơn giá">

                        <span class="cart-unit-price">
                            ${formatCurrency(product.price)}
                        </span>

                    </td>


                    <td data-label="Số lượng">

                        <div class="cart-quantity">

                            <button
                                type="button"
                                class="cart-qty-btn"
                                data-action="decrease"
                                data-id="${Number(item.id)}"
                                aria-label="Giảm số lượng">
                                −
                            </button>

                            <span class="cart-qty">
                                ${qty}
                            </span>

                            <button
                                type="button"
                                class="cart-qty-btn"
                                data-action="increase"
                                data-id="${Number(item.id)}"
                                aria-label="Tăng số lượng">
                                +
                            </button>

                        </div>

                    </td>


                    <td data-label="Thành tiền">

                        <strong class="cart-subtotal">
                            ${formatCurrency(subtotal)}
                        </strong>

                    </td>


                    <td data-label="Thao tác">

                        <button
                            type="button"
                            class="cart-remove-btn"
                            data-action="remove"
                            data-id="${Number(item.id)}">
                            🗑 Xóa
                        </button>

                    </td>

                </tr>

            `;

        });


        if (html === "") {

            renderEmptyCart();

            return;

        }


        cartItemsContainer.innerHTML = `

            <div class="cart-table-wrap">

                <table class="cart-table">

                    <thead>

                        <tr>
                            <th>Sản phẩm</th>
                            <th>Đơn giá</th>
                            <th>Số lượng</th>
                            <th>Thành tiền</th>
                            <th>Thao tác</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${html}

                    </tbody>

                </table>

            </div>

        `;


        // Cập nhật tổng đơn hàng
        summaryQuantity.textContent = totalQuantity;

        summaryTotal.textContent = formatCurrency(totalPrice);


        // Xử lý ảnh dự phòng
        cartItemsContainer.querySelectorAll(".cart-product-img")
            .forEach(function (image) {

                image.addEventListener("error", function () {

                    if (!image.dataset.fallbackUsed) {

                        image.dataset.fallbackUsed = "true";

                        image.src = image.dataset.fallback;

                    } else {

                        image.style.display = "none";

                    }

                });

            });

    }


    // ====================================
    // 8. TĂNG, GIẢM VÀ XÓA SẢN PHẨM
    // ====================================

    if (cartItemsContainer) {

        cartItemsContainer.addEventListener("click", function (event) {

            const button = event.target.closest("button[data-action]");

            if (!button) return;

            const id = Number(button.dataset.id);

            const action = button.dataset.action;

            const cart = getCart();

            const itemIndex = cart.findIndex(function (item) {

                return item.id === id;

            });

            if (itemIndex === -1) return;


            if (action === "increase") {

                cart[itemIndex].qty++;

            }

            else if (action === "decrease") {

                cart[itemIndex].qty = Math.max(
                    1,
                    cart[itemIndex].qty - 1
                );

            }

            else if (action === "remove") {

                cart.splice(itemIndex, 1);

            }

            saveCart(cart);

        });

    }


    // ====================================
    // 9. KIỂM TRA FORM ĐẶT HÀNG
    // ====================================

    function setFieldError(input, errorElement, message) {

        errorElement.textContent = message;

        input.classList.toggle("invalid", Boolean(message));

        input.setAttribute(
            "aria-invalid",
            message ? "true" : "false"
        );

    }


    // Kiểm tra họ tên
    function validateName() {

        const value = customerName.value.trim();

        if (value === "") {

            setFieldError(
                customerName,
                nameError,
                "Vui lòng nhập họ và tên."
            );

            return false;

        }

        setFieldError(customerName, nameError, "");

        return true;

    }


    // Kiểm tra số điện thoại
    function validatePhone() {

        const value = customerPhone.value.trim();

        const phoneRegex = /^0\d{9}$/;

        if (value === "") {

            setFieldError(
                customerPhone,
                phoneError,
                "Vui lòng nhập số điện thoại."
            );

            return false;

        }

        if (!phoneRegex.test(value)) {

            setFieldError(
                customerPhone,
                phoneError,
                "Số điện thoại không hợp lệ. Cần 10 chữ số và bắt đầu bằng 0."
            );

            return false;

        }

        setFieldError(customerPhone, phoneError, "");

        return true;

    }


    // Kiểm tra địa chỉ
    function validateAddress() {

        const value = customerAddress.value.trim();

        if (value === "") {

            setFieldError(
                customerAddress,
                addressError,
                "Vui lòng nhập địa chỉ nhận hàng."
            );

            return false;

        }

        setFieldError(customerAddress, addressError, "");

        return true;

    }


    // Kiểm tra tất cả trường bắt buộc
    function validateForm() {

        const nameValid = validateName();

        const phoneValid = validatePhone();

        const addressValid = validateAddress();

        return nameValid && phoneValid && addressValid;

    }


    // Hiển thị lỗi ngay khi nhập hoặc rời khỏi ô
    if (customerName) {

        customerName.addEventListener("input", validateName);

        customerName.addEventListener("blur", validateName);

    }

    if (customerPhone) {

        customerPhone.addEventListener("input", validatePhone);

        customerPhone.addEventListener("blur", validatePhone);

    }

    if (customerAddress) {

        customerAddress.addEventListener("input", validateAddress);

        customerAddress.addEventListener("blur", validateAddress);

    }


    // ====================================
    // 10. ĐẶT HÀNG
    // ====================================

    if (orderForm) {

        orderForm.addEventListener("submit", function (event) {

            event.preventDefault();

            orderFormMessage.textContent = "";

            orderSuccess.hidden = true;


            // Kiểm tra thông tin
            const isValid = validateForm();

            if (!isValid) {

                const firstInvalid = orderForm.querySelector(".invalid");

                if (firstInvalid) {
                    firstInvalid.focus();
                }

                return;

            }


            // Kiểm tra giỏ hàng
            const cart = getCart();

            if (cart.length === 0) {

                orderFormMessage.textContent =
                    "Giỏ hàng của bạn đang trống. Vui lòng chọn sản phẩm trước khi đặt hàng.";

                return;

            }


            // Lấy thông tin sản phẩm đầy đủ
            const orderItems = [];

            cart.forEach(function (item) {

                const product = products.find(function (p) {

                    return Number(p.id) === Number(item.id);

                });

                if (!product) return;

                const qty = Number(item.qty);

                orderItems.push({

                    id: product.id,

                    name: product.name,

                    price: product.price,

                    category: product.category,

                    img: product.img,

                    qty: qty,

                    subtotal: product.price * qty

                });

            });


            if (orderItems.length === 0) {

                orderFormMessage.textContent =
                    "Không tìm thấy thông tin sản phẩm trong giỏ hàng.";

                return;

            }


            // Tính tổng tiền
            const total = orderItems.reduce(function (sum, item) {

                return sum + item.subtotal;

            }, 0);


            // Tạo đơn hàng
            const order = {

                orderId: "RWD-" + Date.now(),

                customer: {

                    name: customerName.value.trim(),

                    phone: customerPhone.value.trim(),

                    address: customerAddress.value.trim(),

                    note: customerNote.value.trim()

                },

                items: orderItems,

                total: total,

                createdAt: new Date().toISOString()

            };


            // Lưu đơn hàng
            try {

                const orders = getOrders();

                orders.push(order);

                localStorage.setItem(
                    ORDER_KEY,
                    JSON.stringify(orders)
                );


                // Xóa giỏ hàng
                localStorage.setItem(
                    CART_KEY,
                    JSON.stringify([])
                );


            } catch (error) {

                orderFormMessage.textContent =
                    "Không thể lưu đơn hàng. Vui lòng thử lại.";

                return;

            }


            // Cập nhật badge
            if (window.updateCartBadge) {
                window.updateCartBadge();
            }


            // Hiển thị giỏ hàng trống
            renderCart();


            // Xóa dữ liệu form
            orderForm.reset();

            setFieldError(customerName, nameError, "");

            setFieldError(customerPhone, phoneError, "");

            setFieldError(customerAddress, addressError, "");


            // Hiển thị thông báo thành công
            successMessage.textContent =
                "Đơn hàng " + order.orderId +
                " đã được lưu thành công. Cảm ơn bạn đã mua hàng!";

            orderSuccess.hidden = false;


            // Cuộn đến thông báo
            orderSuccess.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }


    // ====================================
    // 11. KHỞI CHẠY
    // ====================================

    renderCart();


    // Đồng bộ khi giỏ hàng đổi ở tab khác
    window.addEventListener("storage", function (event) {

        if (event.key === CART_KEY || event.key === null) {

            renderCart();

        }

    });

})();
