// Bộ học liệu chuẩn Tiếng Việt thiết kế riêng cho Bé 2 Tuổi

const VIETNAMESE_ALPHABET = [
  { letter: 'A', lower: 'a', word: 'Con Cá', emoji: '🐟', color: '#FF6B6B', speak: 'Chữ A. Con cá!' },
  { letter: 'Ă', lower: 'ă', word: 'Mặt Trăng', emoji: '🌙', color: '#FF9F1C', speak: 'Chữ Á. Mặt trăng!' },
  { letter: 'Â', lower: 'â', word: 'Đám Mây', emoji: '☁️', color: '#3CA9FF', speak: 'Chữ Ớ. Đám mây!' },
  { letter: 'B', lower: 'b', word: 'Quả Bóng', emoji: '⚽', color: '#2EC4B6', speak: 'Chữ Bờ. Quả bóng!' },
  { letter: 'C', lower: 'c', word: 'Con Cún', emoji: '🐶', color: '#FF7A3D', speak: 'Chữ Cờ. Con cún!' },
  { letter: 'D', lower: 'd', word: 'Quả Dưa Hấu', emoji: '🍉', color: '#38C976', speak: 'Chữ Dờ. Quả dưa hấu!' },
  { letter: 'Đ', lower: 'đ', word: 'Đoàn Tàu', emoji: '🚂', color: '#E63946', speak: 'Chữ Đờ. Đoàn tàu!' },
  { letter: 'E', lower: 'e', word: 'Que Kem', emoji: '🍦', color: '#FF6B9D', speak: 'Chữ E. Que kem!' },
  { letter: 'Ê', lower: 'ê', word: 'Con Ếch', emoji: '🐸', color: '#43AA8B', speak: 'Chữ Ê. Con ếch!' },
  { letter: 'G', lower: 'g', word: 'Con Gà', emoji: '🐔', color: '#F8961E', speak: 'Chữ Gờ. Con gà!' },
  { letter: 'H', lower: 'h', word: 'Bông Hoa', emoji: '🌻', color: '#F9C74F', speak: 'Chữ Hờ. Bông hoa!' },
  { letter: 'I', lower: 'i', word: 'Con Khỉ', emoji: '🐵', color: '#9B6BFF', speak: 'Chữ I. Con khỉ!' },
  { letter: 'K', lower: 'k', word: 'Cái Kẹo', emoji: '🍬', color: '#FF5D8F', speak: 'Chữ Ca. Cái kẹo!' },
  { letter: 'L', lower: 'l', word: 'Quả Lê', emoji: '🍐', color: '#6BCB77', speak: 'Chữ Lờ. Quả lê!' },
  { letter: 'M', lower: 'm', word: 'Con Mèo', emoji: '🐱', color: '#FF8552', speak: 'Chữ Mờ. Con mèo!' },
  { letter: 'N', lower: 'n', word: 'Quả Nho', emoji: '🍇', color: '#845EC2', speak: 'Chữ Nờ. Quả nho!' },
  { letter: 'O', lower: 'o', word: 'Con Ong', emoji: '🐝', color: '#F4A261', speak: 'Chữ O. Con ong!' },
  { letter: 'Ô', lower: 'ô', word: 'Ô Tô', emoji: '🚗', color: '#277DA1', speak: 'Chữ Ô. Ô tô!' },
  { letter: 'Ơ', lower: 'ơ', word: 'Cái Nơ', emoji: '🎀', color: '#F15BB5', speak: 'Chữ Ơ. Cái nơ!' },
  { letter: 'P', lower: 'p', word: 'Đèn Pin', emoji: '🔦', color: '#577590', speak: 'Chữ Pờ. Đèn pin!' },
  { letter: 'Q', lower: 'q', word: 'Quả Cam', emoji: '🍊', color: '#FB8500', speak: 'Chữ Quờ. Quả cam!' },
  { letter: 'R', lower: 'r', word: 'Con Rùa', emoji: '🐢', color: '#2A9D8F', speak: 'Chữ Rờ. Con rùa!' },
  { letter: 'S', lower: 's', word: 'Ngôi Sao', emoji: '⭐', color: '#E9C46A', speak: 'Chữ Sờ. Ngôi sao!' },
  { letter: 'T', lower: 't', word: 'Quả Táo', emoji: '🍎', color: '#E63946', speak: 'Chữ Tờ. Quả táo!' },
  { letter: 'U', lower: 'u', word: 'Đu Đủ', emoji: '🥭', color: '#F77F00', speak: 'Chữ U. Quả đu đủ!' },
  { letter: 'Ư', lower: 'ư', word: 'Sư Tử', emoji: '🦁', color: '#D97706', speak: 'Chữ Ư. Sư tử!' },
  { letter: 'V', lower: 'v', word: 'Con Vịt', emoji: '🦆', color: '#00B4D8', speak: 'Chữ Vờ. Con vịt!' },
  { letter: 'X', lower: 'x', word: 'Xe Đạp', emoji: '🚲', color: '#7209B7', speak: 'Chữ Xờ. Xe đạp!' },
  { letter: 'Y', lower: 'y', word: 'Chim Yến', emoji: '🐦', color: '#3A86FF', speak: 'Chữ Y. Chim yến!' }
];

const NUMBER_WORDS_VI = [
  'Không', 'Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười'
];

const COUNTING_THEMES = [
  { num: 1, emoji: '🌞', name: 'ông mặt trời', color: '#FF9F1C' },
  { num: 2, emoji: '🦆', name: 'chú vịt vàng', color: '#00B4D8' },
  { num: 3, emoji: '🍎', name: 'quả táo đỏ', color: '#E63946' },
  { num: 4, emoji: '🐶', name: 'bạn cún con', color: '#FF7A3D' },
  { num: 5, emoji: '⭐', name: 'ngôi sao sáng', color: '#F4A261' },
  { num: 6, emoji: '🍓', name: 'quả dâu tây', color: '#FF5D8F' },
  { num: 7, emoji: '🐟', name: 'chú cá nhỏ', color: '#3CA9FF' },
  { num: 8, emoji: '🎈', name: 'quả bóng bay', color: '#9B6BFF' },
  { num: 9, emoji: '🌻', name: 'bông hoa vàng', color: '#38C976' },
  { num: 10, emoji: '🐝', name: 'chú ong chăm chỉ', color: '#FB8500' }
];

// Tọa độ chuẩn hóa [0..1] cho bài Tập Tô Nét Cỡ Lớn dành cho Bé 2 Tuổi
const TRACING_ITEMS = [
  {
    id: 'net-doc', label: 'Nét |', title: 'Nét thẳng đứng', speak: 'Bé kéo từ trên xuống dưới nhé!',
    strokes: [ [[0.5, 0.16], [0.5, 0.38], [0.5, 0.60], [0.5, 0.84]] ]
  },
  {
    id: 'net-ngang', label: 'Nét —', title: 'Nét nằm ngang', speak: 'Bé kéo sang ngang nhé!',
    strokes: [ [[0.18, 0.5], [0.40, 0.5], [0.62, 0.5], [0.82, 0.5]] ]
  },
  {
    id: 'net-tron', label: 'Hình ○', title: 'Hình tròn', speak: 'Bé vẽ vòng tròn giống quả bóng nhé!',
    strokes: [ [[0.5, 0.18], [0.27, 0.28], [0.18, 0.5], [0.27, 0.72], [0.5, 0.82], [0.73, 0.72], [0.82, 0.5], [0.73, 0.28], [0.5, 0.18]] ]
  },
  {
    id: 'so-1', label: 'Số 1', title: 'Số Một', speak: 'Mình cùng tô số Một nào!',
    strokes: [ [[0.36, 0.30], [0.52, 0.18], [0.52, 0.42], [0.52, 0.64], [0.52, 0.84]] ]
  },
  {
    id: 'so-2', label: 'Số 2', title: 'Số Hai', speak: 'Mình cùng tô số Hai giống chú vịt nhé!',
    strokes: [ [[0.28, 0.32], [0.48, 0.18], [0.70, 0.28], [0.66, 0.50], [0.45, 0.68], [0.28, 0.82], [0.52, 0.82], [0.74, 0.82]] ]
  },
  {
    id: 'so-3', label: 'Số 3', title: 'Số Ba', speak: 'Bé tô số Ba nhé!',
    strokes: [ [[0.30, 0.24], [0.54, 0.18], [0.70, 0.32], [0.48, 0.48], [0.72, 0.65], [0.54, 0.82], [0.30, 0.76]] ]
  },
  {
    id: 'chu-o', label: 'Chữ O', title: 'Chữ O tròn', speak: 'O tròn như quả trứng gà!',
    strokes: [ [[0.5, 0.17], [0.26, 0.30], [0.20, 0.52], [0.28, 0.74], [0.5, 0.83], [0.72, 0.74], [0.80, 0.52], [0.74, 0.30], [0.5, 0.17]] ]
  },
  {
    id: 'chu-a', label: 'Chữ A', title: 'Chữ A', speak: 'Bé tô chữ A thật đẹp nhé!',
    strokes: [
      [[0.5, 0.18], [0.36, 0.50], [0.22, 0.82]],
      [[0.5, 0.18], [0.64, 0.50], [0.78, 0.82]],
      [[0.32, 0.58], [0.50, 0.58], [0.68, 0.58]]
    ]
  },
  {
    id: 'chu-c', label: 'Chữ C', title: 'Chữ Cờ', speak: 'Bé tô chữ Cờ cong cong nhé!',
    strokes: [ [[0.72, 0.26], [0.50, 0.18], [0.28, 0.32], [0.24, 0.52], [0.30, 0.73], [0.52, 0.82], [0.72, 0.74]] ]
  },
  {
    id: 'chu-i', label: 'Chữ I', title: 'Chữ I', speak: 'Bé kéo thẳng chữ I nhé!',
    strokes: [ [[0.5, 0.18], [0.5, 0.40], [0.5, 0.62], [0.5, 0.82]] ]
  },
  {
    id: 'chu-l', label: 'Chữ L', title: 'Chữ Lờ', speak: 'Bé tô chữ Lờ nhé!',
    strokes: [ [[0.34, 0.18], [0.34, 0.50], [0.34, 0.80], [0.54, 0.80], [0.72, 0.80]] ]
  },
  {
    id: 'chu-t', label: 'Chữ T', title: 'Chữ Tờ', speak: 'Bé tô chữ Tờ nhé!',
    strokes: [
      [[0.24, 0.22], [0.50, 0.22], [0.76, 0.22]],
      [[0.50, 0.22], [0.50, 0.52], [0.50, 0.82]]
    ]
  }
];

const STICKER_FRIENDS = [
  { stars: 1, emoji: '🐶', name: 'Cún Bông', say: 'Gâu gâu! Cún Bông chào bé giỏi!' },
  { stars: 3, emoji: '🐱', name: 'Mèo Mướp', say: 'Meo meo! Bé ngoan quá đi!' },
  { stars: 5, emoji: '🐰', name: 'Thỏ Trắng', say: 'Thỏ Trắng tặng bé củ cà rốt nè!' },
  { stars: 8, emoji: '🐼', name: 'Gấu Trúc', say: 'Gấu Trúc yêu bé nhiều lắm!' },
  { stars: 12, emoji: '🦁', name: 'Sư Tử Nhí', say: 'Gầm gừ! Bé dũng cảm lắm!' },
  { stars: 16, emoji: '🐘', name: 'Voi Con', say: 'Voi Con vẫy vòi khen bé nè!' },
  { stars: 20, emoji: '🐬', name: 'Cá Heo', say: 'Cá Heo bơi lội mừng bé học giỏi!' },
  { stars: 25, emoji: '🦄', name: 'Kỳ Lân Hồng', say: 'Tuyệt vời! Bé đã mở khóa Kỳ Lân phép thuật!' }
];
