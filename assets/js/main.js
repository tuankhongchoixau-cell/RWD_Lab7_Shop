
(function () {

    // ==============================
    // 1. CẤU HÌNH GIỎ HÀNG
    // ==============================

    const CART_KEY = "cart";

    // Đọc giỏ hàng từ localStorage
    function getCart() {

        try {
            const cart = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            if (!Array.isArray(cart)) return [];

            return cart
                .filter(item =>
                    item &&
                    Number.isFinite(Number(item.id)) &&
                    Number(item.qty) > 0
                )
                .map(item => ({
                    id: Number(item.id),
                    qty: Math.floor(Number(item.qty))
                }));

        } catch (error) {
            return [];
        }
    }


    // ==============================
    // 2. CẬP NHẬT BADGE GIỎ HÀNG
    // ==============================

    function updateCartBadge() {

        const cartCount = document.getElementById("cartCount");

        if (!cartCount) return;

        const cart = getCart();

        const totalQuantity = cart.reduce(function (total, item) {
            return total + item.qty;
        }, 0);

        cartCount.textContent = totalQuantity;
    }

    // Cho phép cart.js sử dụng hàm này
    window.updateCartBadge = updateCartBadge;

    // Cập nhật khi tải trang
    updateCartBadge();

    // Cập nhật khi giỏ hàng thay đổi ở tab khác
    window.addEventListener("storage", function (event) {

        if (event.key === CART_KEY || event.key === null) {
            updateCartBadge();
        }

    });


    // ==============================
    // 3. TOAST THÔNG BÁO
    // ==============================

    let toastTimer;

    function showToast(message) {

        let toast = document.getElementById("shopToast");

        // Tạo toast nếu chưa tồn tại
        if (!toast) {

            toast = document.createElement("div");

            toast.id = "shopToast";
            toast.className = "shop-toast";

            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");

            document.body.appendChild(toast);
        }

        toast.textContent = "✓ " + message;

        toast.classList.remove("show");

        clearTimeout(toastTimer);

        // Kích hoạt lại hiệu ứng
        void toast.offsetWidth;

        toast.classList.add("show");

        // Ẩn sau 2 giây
        toastTimer = setTimeout(function () {

            toast.classList.remove("show");

        }, 2000);
    }


    // ==============================
    // 4. THÊM SẢN PHẨM VÀO GIỎ
    // ==============================

    function addToCart(id) {

        const productId = Number(id);

        const product = (window.products || []).find(function (item) {
            return Number(item.id) === productId;
        });

        if (!product) return;

        const cart = getCart();

        // Kiểm tra sản phẩm đã tồn tại chưa
        const existingItem = cart.find(function (item) {
            return item.id === productId;
        });

        if (existingItem) {

            // Nếu đã có thì tăng số lượng
            existingItem.qty++;

        } else {

            // Nếu chưa có thì thêm dòng mới
            cart.push({
                id: productId,
                qty: 1
            });

        }

        // Lưu vào localStorage
        try {

            localStorage.setItem(
                CART_KEY,
                JSON.stringify(cart)
            );

        } catch (error) {

            alert("Không thể lưu giỏ hàng. Vui lòng thử lại.");
            return;
        }

        // Cập nhật badge
        updateCartBadge();

        // Hiển thị thông báo
        showToast("Đã thêm vào giỏ");
    }

    window.addToCart = addToCart;


    // ==============================
    // 5. MENU MOBILE
    // ==============================

    const menuToggle = document.getElementById("menuToggle");
    const siteNav = document.getElementById("siteNav");

    if (menuToggle && siteNav) {

        menuToggle.addEventListener("click", function () {

            const isOpen = siteNav.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", isOpen);
        });

        siteNav.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                siteNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");
            });

        });

        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape") {

                siteNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");
            }

        });

        window.addEventListener("resize", function () {

            if (window.innerWidth >= 768) {

                siteNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");
            }

        });
    }


    // ==============================
    // 6. SLIDER BANNER
    // ==============================

    let current = 0;

    const slides = document.querySelectorAll(".slide");

    const prevButton = document.getElementById("prevSlide");
    const nextButton = document.getElementById("nextSlide");

    let slideInterval = null;

    function showSlide(index) {

        if (slides.length === 0) return;

        slides.forEach(function (slide) {
            slide.classList.remove("active");
        });

        current = (index + slides.length) % slides.length;

        slides[current].classList.add("active");
    }

    if (prevButton) {

        prevButton.addEventListener("click", function () {

            showSlide(current - 1);

            resetAutoSlide();
        });
    }

    if (nextButton) {

        nextButton.addEventListener("click", function () {

            showSlide(current + 1);

            resetAutoSlide();
        });
    }

    function startAutoSlide() {

        if (slides.length <= 1) return;

        slideInterval = setInterval(function () {

            showSlide(current + 1);

        }, 4000);
    }

    function resetAutoSlide() {

        clearInterval(slideInterval);

        startAutoSlide();
    }

    if (slides.length > 0) {

        showSlide(0);

        startAutoSlide();
    }


    // ==============================
    // 7. DỮ LIỆU SẢN PHẨM
    // ==============================

    const products = window.products || [];

    const productList = document.getElementById("productList");

    const searchInput = document.getElementById("searchInput");

    const categoryFilter = document.getElementById("categoryFilter");

    const sortSelect = document.getElementById("sortSelect");


    // Chuẩn hóa tìm kiếm không dấu
    function normalizeText(text) {

        return String(text)
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }


    // Chống chèn HTML ngoài ý muốn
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


    // Định dạng tiền Việt Nam
    function formatCurrency(price) {

        return Number(price).toLocaleString("vi-VN") + " ₫";
    }


    // ==============================
    // 8. TẠO DANH MỤC
    // ==============================

    function renderCategories() {

        if (!categoryFilter) return;

        const categories = [...new Set(
            products.map(product => product.category)
        )];

        categoryFilter.innerHTML =
            '<option value="all">Tất cả danh mục</option>';

        categories.forEach(function (category) {

            categoryFilter.innerHTML += `
                <option value="${escapeHTML(category)}">
                    ${escapeHTML(category)}
                </option>
            `;
        });
    }


    // ==============================
    // 9. HIỂN THỊ SẢN PHẨM
    // ==============================

    function renderProducts(productArray) {

        if (!productList) return;

        if (productArray.length === 0) {

            productList.innerHTML = `
                <div class="empty-products">
                    <div class="empty-product-icon">🔍</div>

                    <h3>Không tìm thấy sản phẩm</h3>

                    <p>Vui lòng thử từ khóa khác.</p>
                </div>
            `;

            return;
        }

        productList.innerHTML = "";

        productArray.forEach(function (product) {

            const originalImage = product.img
                .replace("/optimized/", "/original/")
                .replace(/\.webp$/i, ".jpg");

            productList.innerHTML += `
                <article class="product-card">

                    <div class="product-image">

                        <span class="image-placeholder">🍔</span>    
                    <img
                        src="${escapeHTML(product.img)}"
                        data-fallback="${escapeHTML(originalImage)}"
                        alt="${escapeHTML(product.name)}"
                        width="300"
                        height="220"
                        loading="lazy"
                        decoding="async">
                        <span class="product-category">
                            ${escapeHTML(product.category)}
                        </span>

                    </div>

                    <div class="product-info">

                        <h3>${escapeHTML(product.name)}</h3>

                        <p class="product-price">
                            ${formatCurrency(product.price)}
                        </p>

                        <button
                            class="add-cart-btn"
                            data-id="${Number(product.id)}">

                            🛒 Thêm vào giỏ

                        </button>

                    </div>

                </article>
            `;
        });


        // Xử lý ảnh WebP và ảnh dự phòng
        productList.querySelectorAll(".product-image img").forEach(
            function (image) {

                image.addEventListener("error", function () {

                    if (!image.dataset.fallbackUsed) {

                        image.dataset.fallbackUsed = "true";

                        image.src = image.dataset.fallback;

                    } else {

                        image.style.display = "none";

                        image.closest(".product-image")
                            .classList.add("no-image");
                    }
                });

            }
        );


        // Sự kiện thêm vào giỏ hàng
        productList.querySelectorAll(".add-cart-btn").forEach(
            function (button) {

                button.addEventListener("click", function () {

                    const id = Number(button.dataset.id);

                    addToCart(id);
                });

            }
        );
    }


    // ==============================
    // 10. TÌM KIẾM VÀ LỌC
    // ==============================

    function filterAndSortProducts() {

        if (!productList) return;

        const keyword = searchInput
            ? normalizeText(searchInput.value.trim())
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value
            : "all";

        const sortType = sortSelect
            ? sortSelect.value
            : "default";


        let result = products.filter(function (product) {

            const name = normalizeText(product.name);

            const matchesName = name.includes(keyword);

            const matchesCategory =
                selectedCategory === "all" ||
                product.category === selectedCategory;

            return matchesName && matchesCategory;
        });


        // Sắp xếp giá tăng dần
        if (sortType === "asc") {

            result.sort(function (a, b) {
                return a.price - b.price;
            });

        }

        // Sắp xếp giá giảm dần
        else if (sortType === "desc") {

            result.sort(function (a, b) {
                return b.price - a.price;
            });
        }


        renderProducts(result);
    }


    if (searchInput) {

        searchInput.addEventListener("input", filterAndSortProducts);
    }

    if (categoryFilter) {

        categoryFilter.addEventListener("change", filterAndSortProducts);
    }

    if (sortSelect) {

        sortSelect.addEventListener("change", filterAndSortProducts);
    }


    // ==============================
    // 11. KHỞI CHẠY
    // ==============================

    renderCategories();

    filterAndSortProducts();

})();
