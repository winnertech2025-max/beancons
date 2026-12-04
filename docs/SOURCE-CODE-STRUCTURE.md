# Sơ đồ cấu trúc mã nguồn — Beacon English Happy Farm

Tài liệu này là bản đọc nhanh mã nguồn hiện tại. Dùng nó khi cần xác định một màn chơi, thay asset, sửa lời thoại, hoặc test một luồng trước khi deploy.

## 1. Công nghệ và điểm khởi chạy

| Phần | Công nghệ | Vai trò |
|---|---|---|
| Web shell | React + TypeScript | Tạo khung trang, video loading, thông báo xoay màn hình và một phiên Phaser duy nhất. |
| Game | Phaser 3 | Vẽ toàn bộ game 2D, scene, tween, drag/tap và điều hướng trong game. |
| Build | Vite | Chạy dev, build static sang `dist/`. |
| State | Zustand + LocalStorage | Lưu sao, kho đồ, avatar, tiến độ, âm thanh và phần thưởng. |
| Audio | HTML Audio + Web Speech API | Nhạc nền/SFX và đọc Anh trước, Việt sau. |
| E2E QA | Playwright | Test canvas bằng chuột thật, không chỉ kiểm tra build. |

```mermaid
flowchart TD
  A[index.html] --> B[src/main.tsx]
  B --> C[src/App.tsx]
  C --> D[Loading video + orientation guard]
  C --> E[Phaser.Game]
  E --> F[src/game/config/gameConfig.ts]
  F --> G[BootScene]
  G --> H[Welcome / Avatar / Intro]
  H --> I[FarmMapScene]
  I --> J[Mini-game scenes]
  J --> K[Zustand store + LocalStorage]
  J --> L[AudioManager]
```

## 2. Cây thư mục quan trọng

```text
happy-farm-web-game/
├── public/assets/                # Asset tĩnh, URL bắt đầu bằng /assets/
│   ├── drive/                    # Art khách cung cấp từ Drive, theo từng khu
│   ├── audio/                    # SFX ngắn
│   ├── nhacnen.mp3               # Nhạc nền
│   └── kling_...mp4              # Video loading
├── src/
│   ├── App.tsx                   # React shell, loading, responsive, khởi tạo Phaser
│   ├── App.css                   # Canvas/container/loading styles
│   ├── main.tsx                  # React mount point
│   ├── data/                     # Dữ liệu từ vựng và question bank cũ
│   ├── store/gameStore.ts        # State duy nhất cần lưu
│   └── game/
│       ├── config/               # Scene list, world size, manifest, map metadata
│       ├── scenes/               # Một class Phaser cho mỗi màn/mini-game
│       ├── objects/              # UI/object tái sử dụng
│       └── systems/              # Audio, progress, question validation
├── tests/e2e/                    # Browser QA bằng Playwright
├── docs/                         # Kịch bản, mapping asset, QA, kiến trúc
├── vite.config.ts                # Cấu hình Vite
└── vercel.json                   # Header cache cho Vercel
```

## 3. Luồng khởi động và điều hướng

```mermaid
flowchart LR
  A[App.tsx] --> B[Video loading, tối đa 5 giây]
  B --> C[BootScene]
  C --> D[WelcomeScene]
  D --> E[AvatarScene]
  E --> F[IntroScene]
  F --> G[FarmMapScene]
  G --> H[CropFarm]
  G --> I[CowFarm]
  G --> J[FishingLake]
  G --> K[MemoryHome]
  G --> L[ChickenFarm]
  G --> M[SheepFarm]
  G --> N[Warehouse]
  G --> O[FarmShop]
  H & I & J & K & L & M & N & O --> G
```

`gameConfig.ts` là nơi đăng ký toàn bộ scene. Kích thước thiết kế cố định là **1536 × 1024**; Phaser dùng `FIT` và `CENTER_BOTH` để không méo hình. Điện thoại dọc nhỏ hơn 700 px hiển thị hướng dẫn xoay ngang thay vì ép canvas bị cắt.

## 4. Vai trò từng scene

| File | Scene key | Trách nhiệm |
|---|---|---|
| `BootScene.ts` | `Boot` | Tải asset nhẹ cho opening, xác thực question bank, đợi loading video kết thúc. |
| `WelcomeScene.ts` | `Welcome` | Màn chào đầu game. |
| `AvatarScene.ts` | `Avatar` | Chọn bé trai/bé gái và lưu vào state. |
| `IntroScene.ts` | `Intro` | NPC giới thiệu trước khi vào bản đồ. |
| `FarmMapScene.ts` | `FarmMap` | Bản đồ tổng, hotspot từng khu, hiển thị sao/cửa hàng/âm thanh. |
| `CropFarmScene.ts` | `CropFarm` | Trồng, chăm sóc và thu hoạch vườn. |
| `CowFarmScene.ts` | `CowFarm` | Cho bò ăn, vắt sữa, chất bình sữa lên xe. |
| `FishingLakeScene.ts` | `FishingLake` | Câu cá, đáp án từ vựng và 20 level miễn phí hiện có. |
| `MemoryHomeScene.ts` | `MemoryHome` | Lật hai thẻ giống nhau: 4 thẻ ở Level 1, 6 thẻ ở Level 2. |
| `ChickenFarmScene.ts` | `ChickenFarm` | Làm quen gà, cho ăn/uống, trứng và hoạt động liên quan. |
| `SheepFarmScene.ts` | `SheepFarm` | Cho cừu ăn, cắt lông, đếm cừu. |
| `WarehouseScene.ts` | `Warehouse` | Chọn đơn, nghe tên hàng, xếp hàng lên xe và giao hàng. |
| `FarmShopScene.ts` | `FarmShop` | Đổi sao lấy đồ trang trí. |
| `VocabularyScene.ts`, `QuizScene.ts`, `ResultScene.ts` | `Vocabulary`, `Quiz`, `Result` | Luồng học/quiz cũ, vẫn được đăng ký để dùng lại. |

## 5. Quy tắc viết một màn chơi Phaser

Hầu hết mini-game kế thừa `BaseScene` để dùng chung tiêu đề, nút quay lại, nút âm thanh, panel và bầu trời nền.

```mermaid
classDiagram
  class PhaserScene {
    +preload()
    +create()
  }
  class BaseScene {
    +title()
    +backButton()
    +soundToggle()
    +panel()
    +sky()
  }
  class CowFarmScene
  class ChickenFarmScene
  class MemoryHomeScene
  class SheepFarmScene
  PhaserScene <|-- BaseScene
  BaseScene <|-- CowFarmScene
  BaseScene <|-- ChickenFarmScene
  BaseScene <|-- MemoryHomeScene
  BaseScene <|-- SheepFarmScene
```

Mẫu luồng trong một scene:

1. `preload()` chỉ tải art đặc thù của scene đó.
2. `create()` dựng trạng thái mở đầu.
3. Một hàm riêng cho từng bước, ví dụ `feed()`, `milking()`, `delivery()`.
4. Tap/drag đổi state, phát SFX/voice và cập nhật HUD.
5. Khi hoàn thành: gọi `useFarmStore.getState().reward(...)` và/hoặc `complete(...)`, rồi đưa trẻ sang bước kế tiếp hoặc về `FarmMap`.

Không tạo một `Phaser.Game` mới khi đổi màn: chỉ dùng `this.scene.start('SceneKey')`.

## 6. State và lưu tiến độ

File trung tâm: `src/store/gameStore.ts`.

```mermaid
flowchart TD
  A[Scene action] --> B[useFarmStore action]
  B --> C[Zustand in-memory state]
  B --> D[localStorage: happy-farm-state-v3]
  C --> E[HUD: sao / inventory / unlock]
  D --> F[Khôi phục khi tải lại trang]
```

Các field chính:

| Field | Ý nghĩa |
|---|---|
| `stars` | Tổng sao hiện có. |
| `avatar` | `girl` / `boy` / `null`. |
| `musicEnabled`, `voiceEnabled`, `soundEnabled` | Ba trạng thái âm thanh tách biệt. |
| `learned` | Từ đã học. |
| `inventory` | Số lượng vật phẩm như trứng, sữa, rau. |
| `ownedItems` | Đồ đã mua từ shop. |
| `completedActivities` | Hoạt động đã hoàn thành. |
| `rewardEvents` | Chống cộng sao trùng khi người chơi replay. |
| `bestScores` | Điểm/sao cao nhất theo vòng. |

`ProgressManager.ts` là lớp tương thích cho các scene cũ. Code mới nên gọi store trực tiếp nếu cần action đầy đủ; code cũ có thể tiếp tục dùng `ProgressManager`.

## 7. Asset và audio

| Nơi | Cách dùng |
|---|---|
| `src/game/config/assets.ts` | Manifest asset dùng chung và asset Fishing theo level. Không dồn background nặng của mini-game vào Boot. |
| `public/assets/drive/` | Giữ nguyên đường dẫn art khách cung cấp; mỗi scene có thể `preload()` art riêng. |
| `AudioManager.ts` | `playSfx()` cho phản hồi ngắn; `speakBilingual(english, vietnamese)` luôn đọc Anh trước Việt sau. |
| `App.tsx` | Khởi động `nhacnen.mp3` chỉ sau thao tác người dùng để tuân thủ autoplay policy. |

Khi nhận asset mới từ Drive:

1. Đặt file đúng thư mục theo khu, ưu tiên tên dễ hiểu.
2. Kiểm tra kích thước/alpha trước khi đưa vào scene.
3. Khai báo ở manifest nếu là asset dùng chung; nếu chỉ dùng một mini-game, preload tại scene đó.
4. Chạy browser QA để kiểm tra 404, crop, tỉ lệ và hit area.
5. Cập nhật `docs/GAME-ASSET-MAPPING.md` và `docs/QA-REPORT.md`.

## 8. Tái sử dụng UI và tránh lỗi tương tác

| File | Dùng khi |
|---|---|
| `BaseScene.ts` | Header, Back, sound/music/voice control, panel cơ bản. |
| `GameButton.ts` | Nút chữ dạng chung; dùng khi không có asset nút được khách cung cấp. |
| `AnimalCard.ts` | Card từ vựng/động vật tái sử dụng. |

Nguyên tắc: asset UI riêng của từng khu được ưu tiên hơn `GameButton`. Với image đã `setDisplaySize`, hover/tween phải nhân với scale hiện tại hoặc thay đổi `displayWidth`/`displayHeight`; không set scale literal `1`, vì dễ làm nút nhảy phóng to sai.

## 9. Test và QA

```text
tests/e2e/
├── welcome.spec.ts      Opening/loading
├── map-access.spec.ts   Hotspot Map
├── crop.spec.ts         Vườn
├── cow.spec.ts          Bò + xe tải
├── fishing.spec.ts      Hồ câu cá
├── memory.spec.ts       Ngôi nhà/lật thẻ
├── chicken.spec.ts      Chuồng gà
├── sheep.spec.ts        Chuồng cừu
├── warehouse.spec.ts    Nhà kho
├── shop.spec.ts         Cửa hàng
└── visual-audit.spec.ts Ảnh entry scene toàn game
```

Lệnh cần chạy trước khi báo hoàn thành mini-game:

```bash
npm run build
npm run lint
npx playwright test tests/e2e/<scene>.spec.ts --workers=1 --reporter=line
```

Sau mỗi thay đổi scene/mini-game phải có browser QA thật: trạng thái đầu, tương tác, sai/retry, thành công, back/home, tiến độ lưu lại, console/request errors và portrait. Ghi kết quả thực tế vào `docs/QA-REPORT.md`.

## 10. Build, Vercel và cache

```mermaid
flowchart LR
  A[npm run build] --> B[dist/]
  B --> C[Vercel static deployment]
  C --> D[vercel.json headers]
  D --> E[/assets/* cached 1 ngày]
  E --> F[stale-while-revalidate 7 ngày]
```

- Build command: `npm run build`
- Output directory: `dist`
- `vercel.json` cache asset trong 24 giờ và cho phép CDN phục vụ bản cũ trong lúc tự làm mới tối đa 7 ngày. Cách này giảm request lặp lại nhưng không khóa asset Drive mới quá lâu.
- Chỉ push sau khi build, lint, browser QA và `git diff --check` pass.

## 11. Đọc tiếp theo mục đích

| Cần làm gì | Đọc/sửa ở đâu |
|---|---|
| Đổi luồng game theo kịch bản | Scene tương ứng + `docs/SCRIPT-2-TRACEABILITY.md`. |
| Biết asset nào đã dùng/chưa dùng | `docs/GAME-ASSET-MAPPING.md`, `docs/ASSET-INVENTORY.md`. |
| Kiểm tra lỗi cũ và bằng chứng QA | `docs/QA-REPORT.md`. |
| Xem vấn đề toàn dự án | `docs/GAME-WIDE-QUALITY-AUDIT.md`. |
| Thêm điểm Map mới | `FarmMapScene.ts`, asset sign và `gameStore.ts`. |
| Sửa âm thanh | `AudioManager.ts`, `BaseScene.ts`, `App.tsx`. |
| Sửa loading/khung canvas | `App.tsx` và `App.css`. |
