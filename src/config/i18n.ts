// 설문 모국어 표시 — 한국어 아래에 작게 함께 보여 줘요.
// ※ 번역은 Claude가 만든 초안이에요. 원어민 검수 전까지는 시험용 앱에서만 써요.
// 문항을 바꾸면 여기 번역도 함께 고쳐야 해요.
import type { QuestionId } from './questions';

export type LangCode = 'vi' | 'zh' | 'en' | 'tl' | 'km' | 'ja' | 'th' | 'ru';

export interface Translation {
  /** 언어 고르기 버튼에 보이는 이름 (그 언어로) */
  name: string;
  pick: string;
  notice: string;
  q: Record<QuestionId, string>;
  scale: string[];
  ages: string[];
  attends: string[];
  channels: string[];
  ageQ: string;
  attendQ: string;
  channelQ: string;
  goodQ: string;
  wishQ: string;
  nextQ: string;
  placeholder: string;
  submit: string;
  required: string;
}

/** (예전 방식) Vercel 환경변수 VITE_SHOW_LANG=on — 12/14부터 쓰지 않음. 회차마다 「모국어 표시」 스위치(cohort.showLang)로 켜고 끔 */
export const SHOW_LANG = import.meta.env.VITE_SHOW_LANG === 'on';

/** 언어 고르기 버튼 순서 */
export const LANG_ORDER: LangCode[] = ['vi', 'zh', 'en', 'tl', 'km', 'ja', 'th', 'ru'];

export const TRANSLATIONS: Record<LangCode, Translation> = {
  "vi": {
    "name": "Tiếng Việt",
    "pick": "Chọn ngôn ngữ của bạn",
    "notice": "Không hỏi tên và số điện thoại (ẩn danh). Câu trả lời chỉ dùng để cải thiện lớp học và sẽ được xóa sau 1 năm khi dự án kết thúc. Chỉ mất 2 phút.",
    "q": {
      "q7": "Bạn có nhận được thông báo trước đầy đủ về lịch học và đồ cần chuẩn bị không?",
      "q4": "Lịch học và địa điểm có thuận tiện không?",
      "q1": "Bạn có hài lòng với nội dung lớp học không?",
      "q8": "Bạn có dễ dàng hiểu lời giảng của giảng viên không?",
      "q2": "Bạn có hài lòng với cách giảng giải của giảng viên không?",
      "q3": "Phần thực hành tự sắp xếp có hữu ích không?",
      "q9": "Bạn có tự tin tự mình áp dụng cách sắp xếp đã học ở nhà không?",
      "q5": "Sau lớp học, không gian sống của bạn có thay đổi không?",
      "q10": "Nhìn chung, bạn có hài lòng với lớp học này không?",
      "q6": "Bạn có muốn giới thiệu lớp học này cho người khác không?"
    },
    "scale": [
      "Hoàn toàn không",
      "Không",
      "Bình thường",
      "Có",
      "Rất đúng"
    ],
    "ages": [
      "49 tuổi trở xuống",
      "50–59 tuổi",
      "60–69 tuổi",
      "70–79 tuổi",
      "80 tuổi trở lên"
    ],
    "attends": [
      "Tham gia tất cả",
      "Hơn một nửa",
      "Dưới một nửa"
    ],
    "channels": [
      "Thông báo của trung tâm",
      "Tin nhắn / KakaoTalk",
      "Người quen",
      "Khác"
    ],
    "ageQ": "Vui lòng chọn độ tuổi.",
    "attendQ": "Bạn đã tham gia lớp học đến mức nào?",
    "channelQ": "Bạn biết đến lớp học này bằng cách nào?",
    "goodQ": "Hãy viết tự do những điểm bạn thấy tốt.",
    "wishQ": "Hãy viết điều bạn mong muốn hoặc điều chưa hài lòng.",
    "nextQ": "Lần sau bạn muốn học lớp gì?",
    "placeholder": "Tối đa 200 ký tự (có thể viết bằng tiếng mẹ đẻ)",
    "submit": "Gửi",
    "required": "Vui lòng trả lời tất cả các câu có dấu sao (*)."
  },
  "zh": {
    "name": "中文",
    "pick": "请选择您的母语",
    "notice": "不询问姓名和电话（匿名）。回答仅用于改进课程，项目结束1年后删除。只需2分钟。",
    "q": {
      "q7": "课程时间和需准备物品是否事先充分告知？",
      "q4": "课程时间和地点方便吗？",
      "q1": "您对课程内容满意吗？",
      "q8": "讲师的讲解容易理解吗？",
      "q2": "您对讲师的讲解满意吗？",
      "q3": "亲自动手整理的实习对您有帮助吗？",
      "q9": "您有信心在家自己运用学到的整理方法吗？",
      "q5": "上课后，您的生活空间有变化吗？",
      "q10": "总体来说，您对这门课程满意吗？",
      "q6": "您愿意向别人推荐这门课程吗？"
    },
    "scale": [
      "完全不是",
      "不是",
      "一般",
      "是",
      "非常是"
    ],
    "ages": [
      "49岁及以下",
      "50–59岁",
      "60–69岁",
      "70–79岁",
      "80岁及以上"
    ],
    "attends": [
      "全部参加",
      "一半以上",
      "不到一半"
    ],
    "channels": [
      "中心通知",
      "短信 / KakaoTalk",
      "熟人介绍",
      "其他"
    ],
    "ageQ": "请选择您的年龄段。",
    "attendQ": "您参加了多少课程？",
    "channelQ": "您是怎么知道这门课程的？",
    "goodQ": "请自由写下您觉得好的地方。",
    "wishQ": "请写下您的希望或不满意的地方。",
    "nextQ": "下次您想学习什么课程？",
    "placeholder": "最多200字（可用母语书写）",
    "submit": "提交",
    "required": "请回答所有带星号（*）的问题。"
  },
  "en": {
    "name": "English",
    "pick": "Choose your language",
    "notice": "We do not ask your name or phone number (anonymous). Answers are used only to improve the class and are deleted 1 year after the program ends. It takes 2 minutes.",
    "q": {
      "q7": "Did you receive enough notice about the schedule and what to bring?",
      "q4": "Were the class schedule and location convenient?",
      "q1": "Are you satisfied with the class content?",
      "q8": "Was the instructor's explanation easy to understand?",
      "q2": "Are you satisfied with the instructor's explanations?",
      "q3": "Was the hands-on organizing practice helpful?",
      "q9": "Do you feel confident to try the organizing methods at home by yourself?",
      "q5": "Has your living space changed after the class?",
      "q10": "Overall, are you satisfied with this class?",
      "q6": "Would you recommend this class to others?"
    },
    "scale": [
      "Not at all",
      "No",
      "Neutral",
      "Yes",
      "Very much"
    ],
    "ages": [
      "49 or younger",
      "50–59",
      "60–69",
      "70–79",
      "80 or older"
    ],
    "attends": [
      "All sessions",
      "More than half",
      "Less than half"
    ],
    "channels": [
      "Center notice",
      "Text / KakaoTalk",
      "Friend or acquaintance",
      "Other"
    ],
    "ageQ": "Please choose your age group.",
    "attendQ": "How much of the class did you attend?",
    "channelQ": "How did you hear about this class?",
    "goodQ": "Please write what you liked.",
    "wishQ": "Please write what you wish for or what was disappointing.",
    "nextQ": "What class would you like to take next?",
    "placeholder": "Up to 200 characters (you may write in your language)",
    "submit": "Submit",
    "required": "Please answer all questions marked with a star (*)."
  },
  "tl": {
    "name": "Filipino",
    "pick": "Piliin ang iyong wika",
    "notice": "Hindi namin itatanong ang pangalan at numero ng telepono (anonymous). Gagamitin lang ang sagot para mapabuti ang klase at buburahin ito 1 taon matapos ang programa. 2 minuto lang ito.",
    "q": {
      "q7": "Nakatanggap ka ba ng sapat na abiso tungkol sa iskedyul at mga dadalhin?",
      "q4": "Maginhawa ba ang iskedyul at lugar ng klase?",
      "q1": "Nasiyahan ka ba sa nilalaman ng klase?",
      "q8": "Madali bang maintindihan ang paliwanag ng guro?",
      "q2": "Nasiyahan ka ba sa paliwanag ng guro?",
      "q3": "Nakatulong ba ang praktikal na pag-aayos?",
      "q9": "May tiwala ka bang gawin nang mag-isa sa bahay ang natutunang pag-aayos?",
      "q5": "Nagbago ba ang iyong tirahan pagkatapos ng klase?",
      "q10": "Sa kabuuan, nasiyahan ka ba sa klaseng ito?",
      "q6": "Irerekomenda mo ba ang klaseng ito sa iba?"
    },
    "scale": [
      "Hindi talaga",
      "Hindi",
      "Katamtaman",
      "Oo",
      "Oo, talaga"
    ],
    "ages": [
      "49 pababa",
      "50–59",
      "60–69",
      "70–79",
      "80 pataas"
    ],
    "attends": [
      "Lahat",
      "Higit sa kalahati",
      "Kulang sa kalahati"
    ],
    "channels": [
      "Abiso ng center",
      "Text / KakaoTalk",
      "Kakilala",
      "Iba pa"
    ],
    "ageQ": "Piliin ang iyong edad.",
    "attendQ": "Gaano karami ang dinaluhan mo sa klase?",
    "channelQ": "Paano mo nalaman ang klaseng ito?",
    "goodQ": "Isulat ang mga nagustuhan mo.",
    "wishQ": "Isulat ang iyong kahilingan o hindi nagustuhan.",
    "nextQ": "Anong klase ang gusto mong kunin sa susunod?",
    "placeholder": "Hanggang 200 titik (puwede sa sariling wika)",
    "submit": "Ipasa",
    "required": "Pakisagot ang lahat ng tanong na may bituin (*)."
  },
  "km": {
    "name": "ខ្មែរ",
    "pick": "សូមជ្រើសរើសភាសារបស់អ្នក",
    "notice": "យើងមិនសួរឈ្មោះ និងលេខទូរស័ព្ទទេ (អនាមិក)។ ចម្លើយប្រើតែដើម្បីកែលម្អថ្នាក់រៀន ហើយនឹងលុបចោល ១ឆ្នាំក្រោយគម្រោងបញ្ចប់។ ចំណាយពេលតែ ២នាទី។",
    "q": {
      "q7": "តើអ្នកទទួលបានការជូនដំណឹងជាមុនគ្រប់គ្រាន់អំពីកាលវិភាគ និងសម្ភារៈដែលត្រូវយកមកទេ?",
      "q4": "តើកាលវិភាគ និងទីកន្លែងរៀនងាយស្រួលទេ?",
      "q1": "តើអ្នកពេញចិត្តនឹងខ្លឹមសារមេរៀនទេ?",
      "q8": "តើការពន្យល់របស់គ្រូងាយយល់ទេ?",
      "q2": "តើអ្នកពេញចិត្តនឹងការពន្យល់របស់គ្រូទេ?",
      "q3": "តើការអនុវត្តរៀបចំដោយខ្លួនឯងមានប្រយោជន៍ទេ?",
      "q9": "តើអ្នកមានទំនុកចិត្តអនុវត្តវិធីរៀបចំដែលបានរៀននៅផ្ទះដោយខ្លួនឯងទេ?",
      "q5": "ក្រោយពីរៀន តើកន្លែងរស់នៅរបស់អ្នកបានផ្លាស់ប្តូរទេ?",
      "q10": "ជារួម តើអ្នកពេញចិត្តនឹងថ្នាក់នេះទេ?",
      "q6": "តើអ្នកចង់ណែនាំថ្នាក់នេះដល់អ្នកដទៃទេ?"
    },
    "scale": [
      "មិនសោះ",
      "មិន",
      "ធម្មតា",
      "បាទ/ចាស",
      "ខ្លាំងណាស់"
    ],
    "ages": [
      "៤៩ឆ្នាំចុះក្រោម",
      "៥០–៥៩ឆ្នាំ",
      "៦០–៦៩ឆ្នាំ",
      "៧០–៧៩ឆ្នាំ",
      "៨០ឆ្នាំឡើង"
    ],
    "attends": [
      "ទាំងអស់",
      "លើសពាក់កណ្តាល",
      "តិចជាងពាក់កណ្តាល"
    ],
    "channels": [
      "ការជូនដំណឹងពីមជ្ឈមណ្ឌល",
      "សារ / KakaoTalk",
      "អ្នកស្គាល់គ្នា",
      "ផ្សេងៗ"
    ],
    "ageQ": "សូមជ្រើសរើសអាយុរបស់អ្នក។",
    "attendQ": "តើអ្នកបានចូលរៀនប៉ុន្មាន?",
    "channelQ": "តើអ្នកដឹងពីថ្នាក់នេះតាមរយៈអ្វី?",
    "goodQ": "សូមសរសេរចំណុចដែលអ្នកពេញចិត្ត។",
    "wishQ": "សូមសរសេរសំណូមពរ ឬចំណុចដែលមិនពេញចិត្ត។",
    "nextQ": "តើលើកក្រោយអ្នកចង់រៀនថ្នាក់អ្វី?",
    "placeholder": "រហូតដល់ ២០០ តួអក្សរ (អាចសរសេរជាភាសាកំណើត)",
    "submit": "ផ្ញើ",
    "required": "សូមឆ្លើយសំណួរទាំងអស់ដែលមានសញ្ញាផ្កាយ (*)។"
  },
  "ja": {
    "name": "日本語",
    "pick": "母語を選んでください",
    "notice": "名前や電話番号はお聞きしません（匿名）。回答は講座の改善だけに使い、事業終了の1年後に削除します。2分で終わります。",
    "q": {
      "q7": "日程や持ち物の案内は事前に十分ありましたか？",
      "q4": "講座の日程と場所は便利でしたか？",
      "q1": "講座の内容に満足していますか？",
      "q8": "講師の説明は分かりやすかったですか？",
      "q2": "講師の説明に満足していますか？",
      "q3": "実際に片付けてみる実習は役に立ちましたか？",
      "q9": "学んだ片付け方法を家で一人でやってみる自信がつきましたか？",
      "q5": "講座の後、住まいの空間は変わりましたか？",
      "q10": "全体として、この講座に満足していますか？",
      "q6": "この講座を他の方にすすめたいですか？"
    },
    "scale": [
      "まったくそう思わない",
      "そう思わない",
      "普通",
      "そう思う",
      "とてもそう思う"
    ],
    "ages": [
      "40代以下",
      "50代",
      "60代",
      "70代",
      "80代以上"
    ],
    "attends": [
      "すべて参加",
      "半分以上",
      "半分未満"
    ],
    "channels": [
      "センターの案内",
      "ショートメッセージ・カカオトーク",
      "知人",
      "その他"
    ],
    "ageQ": "年代を選んでください。",
    "attendQ": "講座にどのくらい参加しましたか？",
    "channelQ": "この講座を何で知りましたか？",
    "goodQ": "良かった点を自由に書いてください。",
    "wishQ": "希望や残念だった点を書いてください。",
    "nextQ": "次に受けたい講座は何ですか？",
    "placeholder": "200字まで（母語で書いてもかまいません）",
    "submit": "送信",
    "required": "星印（*）の質問にすべて答えてください。"
  },
  "th": {
    "name": "ไทย",
    "pick": "กรุณาเลือกภาษาของคุณ",
    "notice": "ไม่ถามชื่อและเบอร์โทรศัพท์ (ไม่ระบุตัวตน) คำตอบใช้เพื่อปรับปรุงการอบรมเท่านั้น และจะลบหลังโครงการสิ้นสุด 1 ปี ใช้เวลาเพียง 2 นาที",
    "q": {
      "q7": "คุณได้รับแจ้งกำหนดการและสิ่งที่ต้องเตรียมล่วงหน้าอย่างเพียงพอหรือไม่?",
      "q4": "กำหนดการและสถานที่อบรมสะดวกหรือไม่?",
      "q1": "คุณพอใจกับเนื้อหาการอบรมหรือไม่?",
      "q8": "คำอธิบายของวิทยากรเข้าใจง่ายหรือไม่?",
      "q2": "คุณพอใจกับการอธิบายของวิทยากรหรือไม่?",
      "q3": "การฝึกจัดเก็บด้วยตนเองมีประโยชน์หรือไม่?",
      "q9": "คุณมั่นใจที่จะลองจัดเก็บตามที่เรียนมาด้วยตนเองที่บ้านหรือไม่?",
      "q5": "หลังการอบรม พื้นที่อยู่อาศัยของคุณเปลี่ยนไปหรือไม่?",
      "q10": "โดยรวมแล้ว คุณพอใจกับการอบรมนี้หรือไม่?",
      "q6": "คุณอยากแนะนำการอบรมนี้ให้ผู้อื่นหรือไม่?"
    },
    "scale": [
      "ไม่เลย",
      "ไม่",
      "ปานกลาง",
      "ใช่",
      "ใช่มาก"
    ],
    "ages": [
      "49 ปีหรือน้อยกว่า",
      "50–59 ปี",
      "60–69 ปี",
      "70–79 ปี",
      "80 ปีขึ้นไป"
    ],
    "attends": [
      "เข้าร่วมทั้งหมด",
      "มากกว่าครึ่ง",
      "น้อยกว่าครึ่ง"
    ],
    "channels": [
      "ประกาศของศูนย์",
      "ข้อความ / KakaoTalk",
      "คนรู้จัก",
      "อื่น ๆ"
    ],
    "ageQ": "กรุณาเลือกช่วงอายุ",
    "attendQ": "คุณเข้าร่วมการอบรมมากแค่ไหน?",
    "channelQ": "คุณรู้จักการอบรมนี้จากที่ใด?",
    "goodQ": "กรุณาเขียนสิ่งที่คุณชอบ",
    "wishQ": "กรุณาเขียนสิ่งที่อยากให้เพิ่มหรือสิ่งที่ไม่พอใจ",
    "nextQ": "ครั้งหน้าคุณอยากเรียนหัวข้ออะไร?",
    "placeholder": "ไม่เกิน 200 ตัวอักษร (เขียนเป็นภาษาของคุณได้)",
    "submit": "ส่ง",
    "required": "กรุณาตอบทุกข้อที่มีเครื่องหมายดอกจัน (*)"
  },
  "ru": {
    "name": "Русский",
    "pick": "Выберите ваш язык",
    "notice": "Мы не спрашиваем имя и номер телефона (анонимно). Ответы используются только для улучшения занятий и удаляются через 1 год после окончания программы. Займёт 2 минуты.",
    "q": {
      "q7": "Получили ли вы заранее достаточно информации о расписании и о том, что взять с собой?",
      "q4": "Удобны ли были расписание и место занятий?",
      "q1": "Вы довольны содержанием занятий?",
      "q8": "Было ли объяснение преподавателя понятным?",
      "q2": "Вы довольны объяснениями преподавателя?",
      "q3": "Была ли полезна практика по наведению порядка?",
      "q9": "Уверены ли вы, что сможете сами применить дома изученные способы?",
      "q5": "Изменилось ли ваше жилое пространство после занятий?",
      "q10": "В целом вы довольны этими занятиями?",
      "q6": "Порекомендовали бы вы эти занятия другим?"
    },
    "scale": [
      "Совсем нет",
      "Нет",
      "Средне",
      "Да",
      "Очень"
    ],
    "ages": [
      "До 49 лет",
      "50–59 лет",
      "60–69 лет",
      "70–79 лет",
      "80 лет и старше"
    ],
    "attends": [
      "Все",
      "Больше половины",
      "Меньше половины"
    ],
    "channels": [
      "Объявление центра",
      "SMS / KakaoTalk",
      "Знакомые",
      "Другое"
    ],
    "ageQ": "Выберите вашу возрастную группу.",
    "attendQ": "Сколько занятий вы посетили?",
    "channelQ": "Как вы узнали об этих занятиях?",
    "goodQ": "Напишите, что вам понравилось.",
    "wishQ": "Напишите ваши пожелания или что не понравилось.",
    "nextQ": "Какие занятия вы хотели бы пройти в следующий раз?",
    "placeholder": "До 200 знаков (можно на родном языке)",
    "submit": "Отправить",
    "required": "Пожалуйста, ответьте на все вопросы со звёздочкой (*)."
  }
};

/** 휴대폰(브라우저) 언어가 목록에 있으면 그 언어, 없으면 한국어만('') */
export function detectLang(): LangCode | '' {
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) || [];
  for (const raw of list) {
    const l = (raw || '').toLowerCase();
    if (l.startsWith('ko')) return '';
    if (l.startsWith('fil') || l.startsWith('tl')) return 'tl';
    const base = l.split('-')[0] as LangCode;
    if (LANG_ORDER.includes(base)) return base;
  }
  return '';
}
