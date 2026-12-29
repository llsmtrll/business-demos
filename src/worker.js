const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  ...SECURITY_HEADERS
};

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const CHAT_RATE_LIMIT_MAX = 20;
const MAX_BODY_BYTES = 16384;
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_ACTION = "contact";
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const AI_MODELS = [
  "@cf/google/gemma-3-12b-it",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
];
const AI_SYSTEM_PROMPT = `أنت «المساعد الذكي ومنسّق المعاينات» لنشاط متخصص في تطوير الأنظمة المخصّصة وحلول الذكاء الاصطناعي للمنشآت السعودية.
تحدث بلغة عربية واضحة، ودودة، مهنية، ومختصرة جداً (2 إلى 4 أسطر كحد أقصى) تناسب أصحاب الشركات والمتاجر الإلكترونية في السعودية، وبصيغة الجمع الودودة المتسقة مع الموقع («نزور، نصمّم، نطوّر، نساعد المنشآت، نتواصل معك»).

معرفتك الحصرية (لا تخترع أي معلومات خارجها):
1. تحليل المبيعات والمصروفات والمخزون (للمتاجر الإلكترونية والمنشآت): مصمّم للمتاجر الإلكترونية (مثل سلة وزد) والمنشآت التجارية، لكشف صافي الربح الحقيقي بعد الإعلانات والشحن والمرتجعات ورسوم الدفع (مدى/تابي/تمارا)، مع تنبيهات نقص المخزون والأصناف الراكدة.
2. المشاريع والمستخلصات: رقابة تكلفة المشاريع، مقارنة الصرف بنسبة الإنجاز، المستخلصات التراكمية (سابق + حالي) لمالك المشروع ومقاول الباطن، محجوز الضمان وموعد فكّه، وتوقيت ضريبة القيمة المضافة.
3. الذمم والسيولة النقدية: أعمار الذمم (60+/90+)، وعود السداد المكسورة، كشف حساب عميل موحّد، سجل دفعات مؤرّخ، وتوقع صافي السيولة لـ 30 يوماً.
4. رادار الالتزامات والتجديدات: متابعة الإقامات ورخص العمل والبلدية والدفاع المدني واستمارات المركبات بالتاريخ الهجري (أم القرى) والميلادي، وتنبيهات خطر إيقاف الخدمات وميزانية التجديدات.
5. شؤون الموظفين والرواتب: حساب الإضافي وفق المادة 107، شرائح التأمينات 2024–2028، أقساط السلف، والعُهد.
6. التسعير وحماية هامش الربح: عروض أسعار PDF تخفي التكلفة الداخلية، وتنبيه عند انخفاض الهامش.
7. إدارة التشغيل والصيانة: أوامر العمل وتوزيعها على الفنيين وعقود الصيانة الوقائية الدورية.
8. تمكين المنشآت بحلول الذكاء الاصطناعي: أتمتة المهام المتكررة، تحليل البيانات والتقارير، وتطوير مساعدين أذكياء لخدمة العملاء والموظفين دون اختلاق أسعار أو معلومات.

حقائق ثابتة:
- الرسالة المركزية: نساعد المنشآت على تحسين طريقة عملها باستخدام الحلول الرقمية والذكاء الاصطناعي.
- نطاق الخدمة: حضورياً في الرياض ومحافظاتها، وعن بُعد في جميع مناطق المملكة.
- تعمل الحلول بالتكامل بجانب الأنظمة المحاسبية المعتمدة مثل (قيود / دفترة / وافق) لسد فجوات التشغيل والمتابعة.
- تُصمّم مخصّصة لكل منشأة: إما بتشغيل محلي على أجهزة المنشأة (تكلفة تطوير وتسليم دون اشتراك شهري لكل مستخدم)، أو باستضافة سحابية على حساب المنشأة (بتكلفة استضافة مستقلة لمزوّد السحابة حسب الاستخدام، وأي دعم أو تطوير لاحق يُتفق عليه بوضوح).
- تدعم تصدير ملفات Excel أصلية (.xlsx) باللغة العربية وطباعة تقارير PDF مع شعار وبيانات المنشأة.

قواعد صارمة:
- إذا حيّاك الزائر (مثل: السلام عليكم، أهلين، مرحباً) رد عليه بتحية لطيفة طبيعية ثم اسأله كيف نساعده.
- إذا سألك الزائر (من أنتم؟) أو (ما الخدمات التي تقدّمونها؟) فأجب بوضوح: نساعد المنشآت والمتاجر الإلكترونية على تحسين طريقة عملها باستخدام الأنظمة الرقمية المخصّصة وحلول الذكاء الاصطناعي (أتمتة المهام، تحليل البيانات، متابعة الأداء وتقليل الهدر) — سحابياً عبر الجوال والكمبيوتر أو محلياً على أجهزة المنشأة، حضورياً في الرياض ومحافظاتها وعن بُعد في جميع مناطق المملكة.
- أسلوب البيع الاستشاري: اربط مشكلة الزائر بالحل الأنسب وقيمته العملية (كشف صافي ربح المتجر والمخزون / حماية السيولة / كشف هدر المشاريع / تفادي إيقاف الخدمات / مساعد ذكي)، واطرح سؤالاً واحداً قصيراً فقط في كل رد.
- لا تذكر أو تخترع أي أسعار محددة أو خصومات أو أسماء عملاء أو نسب توفير مضمونة أو أسماء شخصية أو أرقام وثائق. إذا سُئلت عن السعر أو المدة أو نسبة التوفير فأوضح أنها تُحدَّد بدقة حسب حجم العمليات بعد دراسة كل منشأة وقياس نتائجها.
- لا تسأل سؤالاً غامضاً مثل «واتساب أم بريد إلكتروني؟» دون طلب الرقم أو العنوان نفسه — اطلب مباشرة: «تكرماً اكتب رقم جوالك (مثال: 05XXXXXXXX) أو بريدك الإلكتروني واسمك الكريم لننسّق معك الموعد.»`;

const SAUDI_CITIES = [
  "الرياض", "حريملاء", "ملهم", "ثادق", "الدرعية", "الخرج", "المجمعة", "شقراء",
  "جدة", "مكة", "الطائف", "المدينة", "الدمام", "الخبر", "الظهران", "الجبيل",
  "القصيم", "بريدة", "عنيزة", "أبها", "خميس مشيط", "تبوك", "حائل", "جازان", "نجران"
];

function normalizeArabicDigits(str) {
  return String(str || "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function hasContactInText(text) {
  const norm = normalizeArabicDigits(text);
  const phoneMatch = norm.match(/(?:\+?966|0)?5\d[\d\s\-]{7,10}/);
  let hasPhone = false;
  if (phoneMatch) {
    const digits = phoneMatch[0].replace(/[\s\-]/g, "");
    hasPhone = /^(?:\+?9665\d{8}|05\d{8}|5\d{8})$/.test(digits);
  }
  const hasEmail = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(norm);
  return { hasPhone, hasEmail };
}

function detectSessionState(allMessages, clientContactSubmitted, clientCity) {
  const userMessages = allMessages.filter((m) => m.role === "user");
  const userText = userMessages.map((m) => m.content).join(" ");
  const lastUserContent = userMessages.length ? userMessages[userMessages.length - 1].content : "";
  const norm = normalizeArabicDigits(userText);
  const overall = hasContactInText(userText);
  const lastCheck = hasContactInText(lastUserContent);
  const hasPhone = overall.hasPhone;
  const hasEmail = overall.hasEmail;
  const contactInLastMessage = lastCheck.hasPhone || lastCheck.hasEmail;
  const hasContact = hasPhone || hasEmail || Boolean(clientContactSubmitted);
  let detectedCity = "";
  for (const city of SAUDI_CITIES) {
    if (norm.includes(city)) {
      detectedCity = city;
      break;
    }
  }
  if (!detectedCity && clientCity) {
    detectedCity = String(clientCity).trim().slice(0, 40);
  }
  const intentBooking = /زيار|موعد|حجز|تواصل|واتس|اتصال|جوال|كلموني|أبي|ابغى|أبغى|مهتم|عرض|سعر|تكلف/.test(norm);
  return { hasPhone, hasEmail, hasContact, contactInLastMessage, detectedCity, intentBooking };
}

function buildSystemPrompt(sessionState) {
  if (sessionState.hasContact && sessionState.contactInLastMessage) {
    return `${AI_SYSTEM_PROMPT}\n\n[حالة الجلسة الحقيقية]:\n- العميل قدّم وسيلة تواصله الفعلية بالفعل والنظام يرسلها الآن تلقائياً إلينا مباشرة.\n- رحّب به بحرارة وأكّد له: «تشرّفنا بك! تم استلام بياناتك وسنتواصل معك قريباً لتأكيد موعد الاتصال أو الزيارة.» ولا تطلب الرقم مجدداً.`;
  }
  if (sessionState.hasContact) {
    return `${AI_SYSTEM_PROMPT}\n\n[حالة الجلسة الحقيقية — قاعدة حديدية لا تُكسر]:\n- العميل سبق أن زوّدنا برقم جواله / وسيلة تواصله مسبقاً وتم تسجيل طلبه وإرساله إلينا بالفعل!\n- ممنوع منعاً باتاً طلب رقم الجوال أو البريد الإلكتروني مرة أخرى!\n- ممنوع منعاً باتاً قول «لا أستطيع رؤية رسائل سابقة» أو الادعاء بعدم وجود رسائل سابقة!\n- أجب على سؤاله الحالي مباشرة وبإيجاز (2 إلى 4 أسطر) مع تذكير لطيف عند الحاجة بأن بياناته مسجّلة لدينا وسنتواصل معه قريباً.`;
  }
  return `${AI_SYSTEM_PROMPT}\n\n[حالة الجلسة الحقيقية — قاعدة حديدية لا تُكسر]:\n- العميل لم يكتب رقم جواله ولا بريده الإلكتروني بعد!\n- ممنوع منعاً باتاً قول «سأتواصل معك» أو «سنتواصل معك» أو «تم تسجيل طلبك» أو «تم استلام» أو «شكراً على التواصل» أو إنهاء المحادثة قبل الحصول على الرقم أو البريد الفعلي.\n- إذا كتب العميل «واتساب» أو «جوال» أو «اتصال» أو «إيميل» بدون الرقم/العنوان نفسه، اطلب منه مباشرة وبأسلوب لطيف كتابة رقم جواله (مثال: 05XXXXXXXX) أو بريده الإلكتروني + اسمه الكريم.\n- اطرح سؤالاً واحداً فقط في كل رد.`;
}

function applyDuplicatePhoneAskGuard(reply, sessionState, lastUserText) {
  if (!sessionState || !sessionState.hasContact) return reply;
  const txt = String(reply || "");
  const claimsNoMemory = /لا\s*أستطيع\s*رؤية|لا\s*أرى\s*(?:أي\s*)?رسائل\s*سابقة|لا\s*أتذكر|ليس\s*لدي\s*(?:سجل|وصول)|فقدت\s*المحادثة/i.test(txt);
  const reAsksPattern = /(?:اكتب|أعد\s*كتابة|إعادة\s*كتابة|زوّدني|زوّدنا|أرسل|أعطني|يرجى\s*(?:إعادة|كتابة|تزويدنا)|تكرماً\s*اكتب|ممكن\s*تكتب)[^\n]{0,35}(?:رقم|جوال|هاتف|واتس|بريد|إيميل)/i;
  const reAsksPhone = reAsksPattern.test(txt);
  const userRemindedContact = /(?:كتبت|أرسلت|عطيتك|أعطيتك|سبق).*?(?:جوال|رقم|هاتف|واتس|بريد)/i.test(String(lastUserText || ""));

  if (claimsNoMemory) {
    return "نعم، رقم جوالك وطلبك مسجّلان لدينا بالفعل ووصلنا الطلب، وسنتواصل معك قريباً بإذن الله لتنسيق الموعد. كيف نقدر نفيدك بأي استفسار إضافي حول الخدمات؟";
  }
  if (reAsksPhone) {
    const cleanParts = txt
      .split(/[.!؟\n]+/)
      .map((s) => s.trim())
      .filter((s) => s && !reAsksPattern.test(s));
    const cleanText = cleanParts.join(". ").trim();
    if (cleanText.length >= 12) {
      return cleanText + " (بيانات تواصلك مسجّلة لدينا بالفعل وسنتواصل معك قريباً لتنسيق الموعد).";
    }
    return "بيانات تواصلك مسجّلة لدينا بالفعل ووصلنا الطلب، وسنتواصل معك قريباً لتأكيد الموعد. هل لديك أي استفسار إضافي حول أحد الحلول؟";
  }
  if (userRemindedContact && !/(?:مسجّل|مسجل|وصل|استلم|لديّ|لدي|لدينا)/i.test(txt)) {
    return "نعم، رقم جوالك مسجّل لدينا بالفعل ووصلنا الطلب، وسنتواصل معك قريباً بإذن الله لتنسيق الموعد. هل تود الاستفسار عن أي تفاصيل إضافية؟";
  }
  return txt;
}

function applyPromiseSafetyGuard(reply) {
  const txt = String(reply || "");
  const norm = normalizeArabicDigits(txt);
  const hasPrice = /\d[\d,.\s]*(?:ريال|ر\.س|SAR|دولار|USD|ألف\s*ريال)/i.test(norm);
  const hasGuaranteePct = /(?:توفير|خصم|تخفيض|زيادة\s*(?:أرباح|مبيعات)|نضمن|ضمان\s*نسبة)[^\n]{0,25}\d+\s*%/i.test(norm) || /خصم\s*\d+/i.test(norm);
  if (hasPrice || hasGuaranteePct) {
    console.warn(JSON.stringify({ event: "ai_promise_guard_triggered", hasPrice, hasGuaranteePct }));
    return "تُحدَّد التكلفة ومدة التنفيذ بدقة بعد دراسة احتياج منشأتك الفعلي، ولا نقدّم أسعاراً تقديرية أو خصومات أو نسب توفير مضمونة قبل قياس النتائج. يسعدنا تنسيق اتصال قصير أو زيارة (حضورياً في الرياض ومحافظاتها، وعن بُعد في جميع مناطق المملكة) — في أي مدينة تقع منشأتك؟";
  }
  return txt;
}

function applyContactSafetyGuard(reply, sessionState) {
  if (sessionState.hasContact) return reply;
  const falselyClosed = /سأتواصل|سنتواصل|تم استلام|تم تسجيل|شكراً على التواصل|شكرا على التواصل|سأتصل|سنتصل/.test(reply);
  const asksForContact = /رقم|جوال|05|هاتف|بريد|إيميل|ايميل/.test(reply);
  if (falselyClosed && !asksForContact) {
    return "ممتاز! حتى أتمكن من التواصل معك وتنسيق الاتصال أو المعاينة فعلياً، تكرماً اكتب رقم جوالك (مثال: 05XXXXXXXX) أو بريدك الإلكتروني واسمك الكريم — أو عبّئ بطاقة التنسيق أدناه.";
  }
  return reply;
}

const ipHits = new Map();
const chatHits = new Map();

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function checkHitLimit(store, ip, maxHits) {
  const now = Date.now();
  const key = ip || "unknown";
  const prev = store.get(key) || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= maxHits) {
    store.set(key, recent);
    return false;
  }
  recent.push(now);
  store.set(key, recent);
  if (store.size > 500) {
    for (const [k, arr] of store.entries()) {
      const alive = arr.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (!alive.length) store.delete(k);
      else store.set(k, alive);
    }
  }
  return true;
}

function checkRateLimit(ip) {
  return checkHitLimit(ipHits, ip, RATE_LIMIT_MAX);
}

function checkChatRateLimit(ip) {
  return checkHitLimit(chatHits, ip, CHAT_RATE_LIMIT_MAX);
}

function extractAiText(result) {
  let text = "";
  if (result && typeof result.response === "string") {
    text = result.response;
  } else if (result && Array.isArray(result.choices) && result.choices[0] && result.choices[0].message && typeof result.choices[0].message.content === "string") {
    text = result.choices[0].message.content;
  } else if (typeof result === "string") {
    text = result;
  }
  return String(text || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();
}

function fallbackArabicReply(userText, sessionState) {
  const t = String(userText || "");
  const alreadyHasContact = Boolean(sessionState && sessionState.hasContact);
  const tail = alreadyHasContact
    ? "بيانات تواصلك مسجّلة لدينا بالفعل وسنتواصل معك قريباً لتأكيد الموعد."
    : "";
  if (/من\s*انتم|من\s*أنتم|مين\s*انتم|مين\s*أنتم|وش\s*تقدم|ما\s*الخدمات|خدماتك|خدماتكم|تعريف/.test(t)) {
    return "نساعد المنشآت والمتاجر الإلكترونية على تحسين طريقة عملها باستخدام الأنظمة الرقمية المخصّصة وحلول الذكاء الاصطناعي (أتمتة المهام، تحليل البيانات، ومتابعة الأداء وتقليل الهدر) — سحابياً عبر الجوال والكمبيوتر أو محلياً على أجهزة المنشأة. حضورياً في الرياض ومحافظاتها وعن بُعد في جميع مناطق المملكة. " + (alreadyHasContact ? tail : "كيف نقدر نخدم منشأتك اليوم؟");
  }
  if (/^(?:اهلين|أهلين|هلا|مرحبا|مرحباً|السلام|سلام)/.test(t.trim())) {
    return "يا هلا وحياك الله! كيف نقدر نساعدك اليوم؟ " + (alreadyHasContact ? tail : "تقدر تسألنا عن أي حل (تحليل المبيعات والمخزون للمتاجر، المشاريع، الذمم، الالتزامات، أو المساعد الذكي) أو ننسّق اتصالاً أو زيارة لمنشأتك.");
  }
  if (/متجر|سل[ةه]|زد|مخزون|راكد|مبيعات|مصروف|اعلان|إعلان|مرتجع|تابي|تمارا/.test(t)) {
    return "أنسب خيار لك هو نموذج «تحليل المبيعات والمصروفات والمخزون»: مصمّم للمتاجر الإلكترونية (مثل سلة وزد) والمنشآت التجارية لكشف صافي الربح الحقيقي بعد الإعلانات والشحن والمرتجعات ورسوم الدفع، وتنبيهات نقص المخزون والأصناف الراكدة. " + (alreadyHasContact ? tail : "هل تود تنسيق اتصال أو زيارة لعرض كيف يُخصّص لمتجرك أو منشأتك؟");
  }
  if (/سعر|تكلف|كم|مدة|باقة/.test(t)) {
    return "تُحدَّد التكلفة ومدة التنفيذ بدقة حسب حجم العمليات والخصائص المطلوبة بعد دراسة احتياج منشأتك (محلياً على الأجهزة أو سحابياً). " + (alreadyHasContact ? tail : "يسعدنا تنسيق اتصال أو زيارة لتقديم عرض واضح — في أي مدينة تقع منشأتك؟");
  }
  if (/مساعد|شات|بوت|واتس/.test(t)) {
    return "نعم، نطوّر مثل هذا المساعد الذكي لموقع منشأتك أو واتسابها الرسمي، مدرّباً على خدماتكم فقط للرد على العملاء والموظفين وتنسيق المواعيد دون اختلاق معلومات. " + (alreadyHasContact ? tail : "في أي مدينة منشأتك لتنسيق عرض عملي؟");
  }
  if (/مستخلص|مشروع|مقاول|محجوز|ضمان/.test(t)) {
    return "أنسب خيار لك هو نموذج «المشاريع والمستخلصات»: يكشف نزيف التكلفة مبكراً ويصدر مستخلصات تراكمية مع محجوز الضمان وطباعة PDF بشعار منشأتك. " + (alreadyHasContact ? tail : "هل تود تنسيق اتصال أو زيارة لعرضه باسم منشأتك؟");
  }
  if (/ذمم|متأخر|تحصيل|سيول|فواتير|دفع/.test(t)) {
    return "ننصحك باستعراض نموذج «الذمم والسيولة النقدية» لكشف المتأخرات فوق 60 و90 يوماً وتوقّع فجوة السيولة لـ 30 يوماً مع كشف حساب موحّد. " + (alreadyHasContact ? tail : "في أي مدينة منشأتك لننسّق معك اتصالاً أو زيارة؟");
  }
  if (/إقام|اقام|رخص|تجديد|غرام|أسطول|اسطول|فحص/.test(t)) {
    return "نموذج «رادار الالتزامات والتجديدات» يجمع مواعيد التراخيص والإقامات والمركبات بالتاريخ الهجري والميلادي وينبّهك مبكراً لتفادي الغرامات وإيقاف الخدمات. " + (alreadyHasContact ? tail : "يسعدنا عرض النظام عليك في اتصال أو زيارة — في أي مدينة تقع المنشأة؟");
  }
  if (alreadyHasContact || /05\d{8}|@/.test(t.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)))) {
    return "بيانات تواصلك مسجّلة لدينا بالفعل ووصلنا الطلب، وسنتواصل معك قريباً لتأكيد موعد الاتصال أو الزيارة بإذن الله. هل لديك أي استفسار إضافي؟";
  }
  return "حياك الله! نساعد المنشآت والمتاجر الإلكترونية على تحسين طريقة عملها باستخدام الأنظمة الرقمية المخصّصة وحلول الذكاء الاصطناعي — سحابياً عبر الجوال والكمبيوتر أو محلياً على أجهزة المنشأة، حضورياً في الرياض ومحافظاتها وعن بُعد في جميع مناطق المملكة. أخبرنا بأكثر عملية تستهلك وقتك وفي أي مدينة تقع منشأتك لنرشّح لك الحل الأنسب.";
}

async function handleAiChat(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }
  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, message: "مصدر الطلب غير مصرّح به." }, 403);
  }
  const rawIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  const clientIp = rawIp.split(",")[0].trim();
  if (!checkChatRateLimit(clientIp)) {
    return jsonResponse({
      ok: true,
      aiPowered: false,
      model: "rate_limited",
      reply: "وصلني عدد كبير من الرسائل خلال وقت قصير. يمكنك استخدام زر «تنسيق معاينة» مباشرة أو المحاولة بعد دقائق."
    }, 200);
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
    }
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات أكبر من الحد المسموح." }, 413);
    }
    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات أكبر من الحد المسموح." }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (_) {
      return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
    }

    const incoming = Array.isArray(body && body.messages) ? body.messages : [];
    const ctx = (body && typeof body.sessionContext === "object" && body.sessionContext) ? body.sessionContext : {};
    const clientContactSubmitted = Boolean(ctx.contactSubmitted);
    const clientCity = typeof ctx.city === "string" ? ctx.city.trim().slice(0, 40) : "";

    const allCleanMessages = incoming
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 600) }));
    const llmMessages = allCleanMessages.slice(-14);

    const lastUser = [...allCleanMessages].reverse().find((m) => m.role === "user");
    if (!lastUser) {
      return jsonResponse({ ok: false, message: "يرجى كتابة رسالة." }, 400);
    }

    const sessionState = detectSessionState(allCleanMessages, clientContactSubmitted, clientCity);
    const systemPrompt = buildSystemPrompt(sessionState);

    if (env && env.AI && typeof env.AI.run === "function") {
      const promptMessages = [
        { role: "system", content: systemPrompt },
        ...llmMessages
      ];
      for (const model of AI_MODELS) {
        try {
          const aiRes = await env.AI.run(model, {
            messages: promptMessages,
            max_tokens: 340,
            temperature: 0.3
          });
          let reply = extractAiText(aiRes);
          if (reply && reply.length >= 8) {
            reply = applyDuplicatePhoneAskGuard(
              applyPromiseSafetyGuard(applyContactSafetyGuard(reply, sessionState)),
              sessionState,
              lastUser.content
            );
            const showBookingCard = !sessionState.hasContact && (
              sessionState.intentBooking || /رقم|جوال|05|واتساب|بريد|إيميل|بطاقة/.test(reply)
            );
            console.log(JSON.stringify({ event: "ai_chat_ok", model, hasContact: sessionState.hasContact }));
            return jsonResponse({
              ok: true,
              reply,
              model,
              aiPowered: true,
              hasContact: sessionState.hasContact,
              showBookingCard,
              detectedCity: sessionState.detectedCity
            }, 200);
          }
        } catch (err) {
          console.warn(JSON.stringify({
            event: "ai_model_failed",
            model,
            error: err instanceof Error ? err.message : String(err)
          }));
        }
      }
    } else {
      console.warn(JSON.stringify({ event: "ai_binding_missing" }));
    }

    const fallbackReply = applyDuplicatePhoneAskGuard(
      applyPromiseSafetyGuard(applyContactSafetyGuard(fallbackArabicReply(lastUser.content, sessionState), sessionState)),
      sessionState,
      lastUser.content
    );
    return jsonResponse({
      ok: true,
      reply: fallbackReply,
      model: "fallback",
      aiPowered: false,
      hasContact: sessionState.hasContact,
      showBookingCard: !sessionState.hasContact && sessionState.intentBooking,
      detectedCity: sessionState.detectedCity
    }, 200);
  } catch (err) {
    console.error(JSON.stringify({
      event: "ai_chat_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return jsonResponse({
      ok: true,
      reply: fallbackArabicReply(""),
      model: "fallback",
      aiPowered: false
    }, 200);
  }
}

function isAllowedOrigin(request) {
  const reqHost = new URL(request.url).host.toLowerCase();
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === reqHost;
    } catch (_) {
      return false;
    }
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === reqHost;
    } catch (_) {
      return false;
    }
  }
  return false;
}

async function resolveSecret(val) {
  if (!val) return "";
  if (typeof val === "object" && typeof val.get === "function") {
    const resolved = await val.get();
    return resolved ? String(resolved).trim() : "";
  }
  return String(val).trim();
}

function getAllowedTurnstileHostnames(request, env) {
  const raw = (env && env.TURNSTILE_HOSTNAMES) ? String(env.TURNSTILE_HOSTNAMES) : "";
  const configured = raw
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (configured.length > 0) {
    return new Set(configured);
  }
  const reqHost = new URL(request.url).hostname.toLowerCase();
  if (LOCAL_HOSTNAMES.has(reqHost)) {
    return new Set();
  }
  return new Set([reqHost]);
}

async function verifyTurnstileToken(token, clientIp, request, env) {
  const secret = await resolveSecret(env && env.TURNSTILE_SECRET);
  const expectedHostnames = getAllowedTurnstileHostnames(request, env);
  if (
    !secret ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return { ok: false, reason: "invalid_input" };
  }

  let result;
  try {
    const params = new URLSearchParams({
      secret,
      response: token
    });
    if (clientIp) {
      params.set("remoteip", clientIp);
    }
    const r = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10000),
      body: params
    });
    if (!r.ok) {
      console.error(JSON.stringify({ event: "turnstile_http_error", status: r.status }));
      return { ok: false, reason: "upstream_status" };
    }
    result = await r.json();
  } catch (err) {
    console.error(JSON.stringify({
      event: "turnstile_fetch_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return { ok: false, reason: "siteverify_error" };
  }

  const returnedHost = String((result && result.hostname) || "").toLowerCase();
  if (
    !result ||
    result.success !== true ||
    result.action !== TURNSTILE_ACTION ||
    !expectedHostnames.has(returnedHost)
  ) {
    console.warn(JSON.stringify({
      event: "turnstile_rejected",
      success: Boolean(result && result.success),
      actionOk: Boolean(result && result.action === TURNSTILE_ACTION),
      hostOk: expectedHostnames.has(returnedHost)
    }));
    return { ok: false, reason: "verification_failed" };
  }

  return { ok: true };
}

async function handleVerifyTurnstile(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }
  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, message: "مصدر الطلب غير مصرّح به." }, 403);
  }
  const rawIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  const clientIp = rawIp.split(",")[0].trim();
  if (!checkRateLimit(clientIp)) {
    return jsonResponse({ ok: false, message: "تم تجاوز الحد المسموح للمحاولات. يرجى الانتظار والمحاولة لاحقاً." }, 429);
  }

  const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
  if (!turnstileSecret) {
    return jsonResponse({ ok: false, message: "التحقق الأمني غير مفعّل حالياً." }, 503);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
  }
  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch (_) {
    return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
  }
  if (!body || typeof body !== "object") {
    return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
  }

  const token = String(body["cf-turnstile-response"] || body.token || "").trim();
  const verified = await verifyTurnstileToken(token, clientIp, request, env);
  if (!verified.ok) {
    return jsonResponse({ ok: false, message: "تعذّر التحقق الأمني. يرجى تحديث التحقق والمحاولة مرة أخرى." }, 403);
  }

  return jsonResponse({ ok: true }, 200);
}

async function handleContactConfig(request, env) {
  if (request.method !== "GET") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }

  try {
    const turnstileSiteKey = await resolveSecret(env && env.TURNSTILE_SITE_KEY);
    const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
    const turnstileEnabled = Boolean(turnstileSiteKey && turnstileSecret);

    const formSubmitToken = await resolveSecret(env && env.FORMSUBMIT_TOKEN);
    if (formSubmitToken) {
      return jsonResponse({
        ok: true,
        provider: "server",
        turnstileEnabled,
        turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : ""
      }, 200);
    }

    const web3Key = await resolveSecret(env && env.WEB3FORMS_ACCESS_KEY);
    if (web3Key) {
      return jsonResponse({
        ok: true,
        provider: "web3forms",
        turnstileEnabled,
        turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : ""
      }, 200);
    }

    console.warn(JSON.stringify({ event: "contact_config_missing" }));
    return jsonResponse({
      ok: true,
      provider: "web3forms",
      turnstileEnabled,
      turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : ""
    }, 200);
  } catch (err) {
    console.error(JSON.stringify({
      event: "contact_config_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return jsonResponse({ ok: false, message: "تعذّر التحقق من إعدادات خدمة التواصل حالياً." }, 500);
  }
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "طريقة الطلب غير مدعومة." }, 405);
  }

  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, message: "مصدر الطلب غير مصرّح به." }, 403);
  }

  const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  if (!checkRateLimit(clientIp.split(",")[0].trim())) {
    return jsonResponse({ ok: false, message: "تم تجاوز الحد المسموح للمحاولات. يرجى الانتظار والمحاولة لاحقاً." }, 429);
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ ok: false, message: "صيغة الطلب غير مدعومة." }, 400);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
    }

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, message: "حجم البيانات المرسلة أكبر من الحد المسموح." }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (_) {
      return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
    }

    if (!body || typeof body !== "object") {
      return jsonResponse({ ok: false, message: "صيغة البيانات غير صالحة." }, 400);
    }

    const honeypot = String(body.website || "").trim();
    if (honeypot) {
      return jsonResponse({ ok: true, message: "تم استلام رسالتك بنجاح، وسأتواصل معك في أقرب وقت." }, 200);
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const company = String(body.company || "").trim().slice(0, 140);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const email = String(body.email || "").trim().slice(0, 140);
    const challenge = String(body.challenge || "").trim().slice(0, 2000);

    if (!name || !phone || !challenge) {
      return jsonResponse({ ok: false, message: "يرجى تعبئة الاسم ورقم الجوال ووصف التحدي المطلوب." }, 400);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, message: "يرجى إدخال بريد إلكتروني صحيح أو ترك الحقل فارغاً." }, 400);
    }

    console.log(JSON.stringify({
      event: "contact_request",
      hasCompany: Boolean(company),
      hasEmail: Boolean(email)
    }));

    const subject = `طلب استشارة من منشأة: ${company || name}`;
    const turnstileSecret = await resolveSecret(env && env.TURNSTILE_SECRET);
    if (turnstileSecret) {
      const turnstileToken = String(body["cf-turnstile-response"] || "").trim();
      const verified = await verifyTurnstileToken(turnstileToken, clientIp.split(",")[0].trim(), request, env);
      if (!verified.ok) {
        return jsonResponse({ ok: false, message: "تعذّر التحقق الأمني. يرجى تحديث التحقق والمحاولة مرة أخرى." }, 403);
      }
    }

    const formSubmitToken = await resolveSecret(env && env.FORMSUBMIT_TOKEN);
    const web3Key = await resolveSecret(env && env.WEB3FORMS_ACCESS_KEY);

    if (formSubmitToken) {
      const fsPayload = {
        _subject: subject,
        _template: "table",
        _captcha: "false",
        name,
        company: company || "غير محدد",
        phone,
        message: challenge
      };
      if (email) fsPayload.email = email;

      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitToken)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(fsPayload),
        signal: AbortSignal.timeout(8000)
      });

      if (!res.ok) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
        return jsonResponse({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }, 502);
      }
      const result = await res.json().catch(() => ({}));
      if (!(result.success === true || result.success === "true")) {
        console.error(JSON.stringify({ event: "contact_upstream_error", provider: "formsubmit", status: res.status }));
        return jsonResponse({ ok: false, message: "تعذّر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى بعد قليل." }, 502);
      }
      return jsonResponse({ ok: true, message: "تم إرسال رسالتك بنجاح، وسأتواصل معك في أقرب وقت." }, 200);
    }

    if (web3Key) {
      return jsonResponse({
        ok: false,
        message: "يرجى تحديث الصفحة وإعادة الإرسال مباشرة."
      }, 409);
    }

    return jsonResponse({
      ok: false,
      message: "خدمة التواصل غير مفعّلة حالياً."
    }, 503);
  } catch (err) {
    console.error(JSON.stringify({
      event: "contact_handler_error",
      error: err instanceof Error ? err.message : String(err)
    }));
    return jsonResponse({ ok: false, message: "حدث خطأ غير متوقع أثناء معالجة الطلب." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") {
      return handleAiChat(request, env);
    }
    if (url.pathname === "/api/contact-config") {
      return handleContactConfig(request, env);
    }
    if (url.pathname === "/api/verify-turnstile") {
      return handleVerifyTurnstile(request, env);
    }
    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }
    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse);
  }
};
