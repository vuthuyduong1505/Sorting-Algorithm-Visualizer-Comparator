# Sorting Lab - Trực quan hóa và So sánh thuật toán sắp xếp

Sorting Lab là một ứng dụng web giúp mô phỏng và trực quan hóa cách thức hoạt động của các thuật toán sắp xếp phổ biến. Với giao diện trực quan và các tính năng mạnh mẽ, người dùng có thể dễ dàng theo dõi từng bước chạy của thuật toán và so sánh hiệu suất giữa chúng.

## 🌟 Tính năng chính

*   **Mô phỏng đơn (Single View):**
    *   Trực quan hóa chi tiết từng bước của quá trình sắp xếp.
    *   Hỗ trợ 5 thuật toán: **Bubble Sort, Selection Sort, Insertion Sort, Quick Sort, Merge Sort**.
    *   Theo dõi thống kê chi tiết theo thời gian thực: Số lần so sánh, số lần hoán đổi, thời gian chạy (ms), tốc độ khung hình (FPS) và hiệu suất (ops/s).
*   **So sánh thuật toán (Compare View):**
    *   Cho phép chạy song song 2 thuật toán khác nhau cùng lúc trên cùng một tập dữ liệu ngẫu nhiên.
    *   Giúp thấy rõ sự khác biệt về tốc độ cũng như cách tiếp cận của từng thuật toán.
*   **Tùy chỉnh linh hoạt:**
    *   Thay đổi số lượng phần tử của mảng.
    *   Điều chỉnh tốc độ mô phỏng nhanh chậm tùy ý.
    *   Hỗ trợ các thao tác điều khiển: Tạo mảng mới, Bắt đầu, Tạm dừng, Đặt lại.
*   **Giao diện hiện đại (UI/UX):**
    *   Thiết kế theo phong cách Glassmorphism (hiệu ứng kính mờ) hiện đại, thân thiện với người dùng.

## 🛠 Cài đặt và sử dụng

Dự án này được xây dựng hoàn toàn bằng HTML, CSS và JavaScript thuần (Vanilla). Do đó, bạn không cần cài đặt thêm thư viện hay framework nào.

1.  Clone repository này về máy:
    ```bash
    git clone https://github.com/vuthuyduong1505/Sorting-Algorithm-Visualizer-Comparator.git
    ```
2.  Mở thư mục dự án và chạy trực tiếp file `index.html` bằng bất kỳ trình duyệt web nào.
3.  (Tùy chọn) Bạn có thể sử dụng các tiện ích như **Live Server** trên VS Code để khởi chạy dự án với tính năng tự động làm mới.

## 📂 Cấu trúc thư mục

```text
├── assets/
│   ├── css/
│   │   └── style.css       # Chứa các mã định dạng và hiệu ứng giao diện
│   └── js/
│       └── main.js         # Logic mô phỏng và triển khai các thuật toán
├── index.html              # Trang chủ giao diện người dùng
├── .gitignore              # Cấu hình bỏ qua các file rác của Git
└── README.md               # File tài liệu dự án (bạn đang đọc)
```
