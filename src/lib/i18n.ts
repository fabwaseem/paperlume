/**
 * Languages (Stage 9, Growth): the app in 11 languages, with starter
 * words localised for each region.
 *
 * The studio chrome is translated: the rail, the header, the Publish
 * panel's sections and the welcome card. Deeper panel copy falls back
 * to English until each string is translated; the dictionary test
 * holds every language to the same keys, so a missing translation is
 * a failing test, not a blank label. Arabic and Urdu read
 * right-to-left. A design's own words are never translated behind the
 * person's back: localised starter words apply when a design starts,
 * and the translate tool (Stage 5) handles the rest on request.
 */

import { create } from "zustand"
import type { Content } from "./design"

export type LangId = "en" | "es" | "fr" | "de" | "pt" | "it" | "nl" | "ar" | "ur" | "hi" | "ja"

export const LANGUAGES: { id: LangId; name: string; english: string; rtl?: boolean }[] = [
  { id: "en", name: "English", english: "English" },
  { id: "es", name: "Español", english: "Spanish" },
  { id: "fr", name: "Français", english: "French" },
  { id: "de", name: "Deutsch", english: "German" },
  { id: "pt", name: "Português", english: "Portuguese" },
  { id: "it", name: "Italiano", english: "Italian" },
  { id: "nl", name: "Nederlands", english: "Dutch" },
  { id: "ar", name: "العربية", english: "Arabic", rtl: true },
  { id: "ur", name: "اردو", english: "Urdu", rtl: true },
  { id: "hi", name: "हिन्दी", english: "Hindi" },
  { id: "ja", name: "日本語", english: "Japanese" },
]

export type StringKey =
  | "tab.templates" | "tab.content" | "tab.photo" | "tab.assets" | "tab.style" | "tab.size"
  | "tab.designs" | "tab.layers" | "tab.add" | "tab.brand" | "tab.ai" | "tab.bulk"
  | "tab.motion" | "tab.share" | "tab.publish" | "tab.platform"
  | "save" | "export" | "offline" | "language"
  | "publish.schedule" | "publish.calendar" | "publish.previews" | "publish.print"
  | "publish.mockups" | "publish.plans" | "publish.marketplace"
  | "welcome.title" | "welcome.name" | "welcome.start" | "welcome.help"

export const STRINGS: Record<LangId, Record<StringKey, string>> = {
  en: {
    "tab.templates": "Templates", "tab.content": "Content", "tab.photo": "Photo", "tab.assets": "Assets",
    "tab.style": "Style", "tab.size": "Size", "tab.designs": "Designs", "tab.layers": "Layers",
    "tab.add": "Add", "tab.brand": "Brand", "tab.ai": "Smart help", "tab.bulk": "Bulk",
    "tab.motion": "Motion", "tab.share": "Share", "tab.publish": "Publish", "tab.platform": "Platform",
    save: "Save", export: "Export", offline: "Offline", language: "Language",
    "publish.schedule": "Schedule a post", "publish.calendar": "Content calendar",
    "publish.previews": "Platform previews", "publish.print": "Order prints",
    "publish.mockups": "Product mockups", "publish.plans": "Plans", "publish.marketplace": "Template marketplace",
    "welcome.title": "What are you making?", "welcome.name": "Business or brand",
    "welcome.start": "Start designing", "welcome.help": "Help me start something",
  },
  es: {
    "tab.templates": "Plantillas", "tab.content": "Contenido", "tab.photo": "Foto", "tab.assets": "Recursos",
    "tab.style": "Estilo", "tab.size": "Tamaño", "tab.designs": "Diseños", "tab.layers": "Capas",
    "tab.add": "Añadir", "tab.brand": "Marca", "tab.ai": "Ayuda inteligente", "tab.bulk": "En lote",
    "tab.motion": "Movimiento", "tab.share": "Compartir", "tab.publish": "Publicar", "tab.platform": "Plataforma",
    save: "Guardar", export: "Exportar", offline: "Sin conexión", language: "Idioma",
    "publish.schedule": "Programar una publicación", "publish.calendar": "Calendario de contenido",
    "publish.previews": "Vistas previas", "publish.print": "Pedir impresiones",
    "publish.mockups": "Maquetas de producto", "publish.plans": "Planes", "publish.marketplace": "Mercado de plantillas",
    "welcome.title": "¿Qué vas a crear?", "welcome.name": "Tu nombre o negocio",
    "welcome.start": "Empezar a diseñar", "welcome.help": "Ayúdame a empezar",
  },
  fr: {
    "tab.templates": "Modèles", "tab.content": "Contenu", "tab.photo": "Photo", "tab.assets": "Ressources",
    "tab.style": "Style", "tab.size": "Taille", "tab.designs": "Designs", "tab.layers": "Calques",
    "tab.add": "Ajouter", "tab.brand": "Marque", "tab.ai": "Aide intelligente", "tab.bulk": "En lot",
    "tab.motion": "Animation", "tab.share": "Partager", "tab.publish": "Publier", "tab.platform": "Plateforme",
    save: "Enregistrer", export: "Exporter", offline: "Hors ligne", language: "Langue",
    "publish.schedule": "Programmer un post", "publish.calendar": "Calendrier de contenu",
    "publish.previews": "Aperçus par plateforme", "publish.print": "Commander des impressions",
    "publish.mockups": "Maquettes produit", "publish.plans": "Formules", "publish.marketplace": "Marché de modèles",
    "welcome.title": "Que créez-vous ?", "welcome.name": "Votre nom ou entreprise",
    "welcome.start": "Commencer", "welcome.help": "Aidez-moi à commencer",
  },
  de: {
    "tab.templates": "Vorlagen", "tab.content": "Inhalt", "tab.photo": "Foto", "tab.assets": "Medien",
    "tab.style": "Stil", "tab.size": "Größe", "tab.designs": "Designs", "tab.layers": "Ebenen",
    "tab.add": "Hinzufügen", "tab.brand": "Marke", "tab.ai": "Smarte Hilfe", "tab.bulk": "Stapel",
    "tab.motion": "Bewegung", "tab.share": "Teilen", "tab.publish": "Veröffentlichen", "tab.platform": "Plattform",
    save: "Speichern", export: "Exportieren", offline: "Offline", language: "Sprache",
    "publish.schedule": "Beitrag planen", "publish.calendar": "Inhaltskalender",
    "publish.previews": "Plattform-Vorschau", "publish.print": "Druck bestellen",
    "publish.mockups": "Produkt-Mockups", "publish.plans": "Tarife", "publish.marketplace": "Vorlagen-Marktplatz",
    "welcome.title": "Was gestaltest du?", "welcome.name": "Dein Name oder Geschäft",
    "welcome.start": "Design starten", "welcome.help": "Hilf mir beim Start",
  },
  pt: {
    "tab.templates": "Modelos", "tab.content": "Conteúdo", "tab.photo": "Foto", "tab.assets": "Recursos",
    "tab.style": "Estilo", "tab.size": "Tamanho", "tab.designs": "Designs", "tab.layers": "Camadas",
    "tab.add": "Adicionar", "tab.brand": "Marca", "tab.ai": "Ajuda inteligente", "tab.bulk": "Em lote",
    "tab.motion": "Movimento", "tab.share": "Partilhar", "tab.publish": "Publicar", "tab.platform": "Plataforma",
    save: "Guardar", export: "Exportar", offline: "Offline", language: "Idioma",
    "publish.schedule": "Agendar publicação", "publish.calendar": "Calendário de conteúdo",
    "publish.previews": "Pré-visualizações", "publish.print": "Encomendar impressões",
    "publish.mockups": "Maquetes de produto", "publish.plans": "Planos", "publish.marketplace": "Mercado de modelos",
    "welcome.title": "O que vai criar?", "welcome.name": "O seu nome ou negócio",
    "welcome.start": "Começar a desenhar", "welcome.help": "Ajude-me a começar",
  },
  it: {
    "tab.templates": "Modelli", "tab.content": "Contenuto", "tab.photo": "Foto", "tab.assets": "Risorse",
    "tab.style": "Stile", "tab.size": "Dimensione", "tab.designs": "Design", "tab.layers": "Livelli",
    "tab.add": "Aggiungi", "tab.brand": "Marchio", "tab.ai": "Aiuto intelligente", "tab.bulk": "In blocco",
    "tab.motion": "Movimento", "tab.share": "Condividi", "tab.publish": "Pubblica", "tab.platform": "Piattaforma",
    save: "Salva", export: "Esporta", offline: "Offline", language: "Lingua",
    "publish.schedule": "Programma un post", "publish.calendar": "Calendario contenuti",
    "publish.previews": "Anteprime piattaforme", "publish.print": "Ordina stampe",
    "publish.mockups": "Mockup prodotto", "publish.plans": "Piani", "publish.marketplace": "Mercato dei modelli",
    "welcome.title": "Cosa stai creando?", "welcome.name": "Il tuo nome o attività",
    "welcome.start": "Inizia a progettare", "welcome.help": "Aiutami a iniziare",
  },
  nl: {
    "tab.templates": "Sjablonen", "tab.content": "Inhoud", "tab.photo": "Foto", "tab.assets": "Media",
    "tab.style": "Stijl", "tab.size": "Grootte", "tab.designs": "Ontwerpen", "tab.layers": "Lagen",
    "tab.add": "Toevoegen", "tab.brand": "Merk", "tab.ai": "Slimme hulp", "tab.bulk": "Bulk",
    "tab.motion": "Beweging", "tab.share": "Delen", "tab.publish": "Publiceren", "tab.platform": "Platform",
    save: "Opslaan", export: "Exporteren", offline: "Offline", language: "Taal",
    "publish.schedule": "Bericht plannen", "publish.calendar": "Contentkalender",
    "publish.previews": "Platformvoorbeelden", "publish.print": "Print bestellen",
    "publish.mockups": "Productmockups", "publish.plans": "Abonnementen", "publish.marketplace": "Sjablonenmarkt",
    "welcome.title": "Wat ga je maken?", "welcome.name": "Je naam of bedrijf",
    "welcome.start": "Start met ontwerpen", "welcome.help": "Help me op weg",
  },
  ar: {
    "tab.templates": "القوالب", "tab.content": "المحتوى", "tab.photo": "الصورة", "tab.assets": "الوسائط",
    "tab.style": "النمط", "tab.size": "الحجم", "tab.designs": "التصاميم", "tab.layers": "الطبقات",
    "tab.add": "إضافة", "tab.brand": "العلامة", "tab.ai": "مساعدة ذكية", "tab.bulk": "بالجملة",
    "tab.motion": "الحركة", "tab.share": "مشاركة", "tab.publish": "نشر", "tab.platform": "المنصة",
    save: "حفظ", export: "تصدير", offline: "غير متصل", language: "اللغة",
    "publish.schedule": "جدولة منشور", "publish.calendar": "تقويم المحتوى",
    "publish.previews": "معاينة المنصات", "publish.print": "طلب الطباعة",
    "publish.mockups": "نماذج المنتجات", "publish.plans": "الخطط", "publish.marketplace": "سوق القوالب",
    "welcome.title": "ماذا تصمم؟", "welcome.name": "اسمك أو نشاطك التجاري",
    "welcome.start": "ابدأ التصميم", "welcome.help": "ساعدني على البدء",
  },
  ur: {
    "tab.templates": "ٹیمپلیٹس", "tab.content": "مواد", "tab.photo": "تصویر", "tab.assets": "وسائل",
    "tab.style": "انداز", "tab.size": "سائز", "tab.designs": "ڈیزائن", "tab.layers": "تہیں",
    "tab.add": "شامل کریں", "tab.brand": "برانڈ", "tab.ai": "سمارٹ مدد", "tab.bulk": "بلک",
    "tab.motion": "حرکت", "tab.share": "شیئر", "tab.publish": "شائع کریں", "tab.platform": "پلیٹ فارم",
    save: "محفوظ کریں", export: "ایکسپورٹ", offline: "آف لائن", language: "زبان",
    "publish.schedule": "پوسٹ شیڈول کریں", "publish.calendar": "مواد کا کیلنڈر",
    "publish.previews": "پلیٹ فارم جھلک", "publish.print": "پرنٹ آرڈر کریں",
    "publish.mockups": "پروڈکٹ موک اپ", "publish.plans": "پلانز", "publish.marketplace": "ٹیمپلیٹ مارکیٹ",
    "welcome.title": "آپ کیا بنا رہے ہیں؟", "welcome.name": "آپ کا نام یا کاروبار",
    "welcome.start": "ڈیزائن شروع کریں", "welcome.help": "شروع کرنے میں مدد کریں",
  },
  hi: {
    "tab.templates": "टेम्पलेट", "tab.content": "सामग्री", "tab.photo": "फ़ोटो", "tab.assets": "मीडिया",
    "tab.style": "शैली", "tab.size": "आकार", "tab.designs": "डिज़ाइन", "tab.layers": "परतें",
    "tab.add": "जोड़ें", "tab.brand": "ब्रांड", "tab.ai": "स्मार्ट मदद", "tab.bulk": "बल्क",
    "tab.motion": "मोशन", "tab.share": "साझा करें", "tab.publish": "प्रकाशित करें", "tab.platform": "प्लेटफ़ॉर्म",
    save: "सहेजें", export: "निर्यात", offline: "ऑफ़लाइन", language: "भाषा",
    "publish.schedule": "पोस्ट शेड्यूल करें", "publish.calendar": "सामग्री कैलेंडर",
    "publish.previews": "प्लेटफ़ॉर्म झलक", "publish.print": "प्रिंट ऑर्डर करें",
    "publish.mockups": "प्रोडक्ट मॉकअप", "publish.plans": "प्लान", "publish.marketplace": "टेम्पलेट बाज़ार",
    "welcome.title": "आप क्या बना रहे हैं?", "welcome.name": "आपका नाम या व्यवसाय",
    "welcome.start": "डिज़ाइन शुरू करें", "welcome.help": "शुरू करने में मदद करें",
  },
  ja: {
    "tab.templates": "テンプレート", "tab.content": "コンテンツ", "tab.photo": "写真", "tab.assets": "素材",
    "tab.style": "スタイル", "tab.size": "サイズ", "tab.designs": "デザイン", "tab.layers": "レイヤー",
    "tab.add": "追加", "tab.brand": "ブランド", "tab.ai": "スマートヘルプ", "tab.bulk": "一括作成",
    "tab.motion": "モーション", "tab.share": "共有", "tab.publish": "公開", "tab.platform": "プラットフォーム",
    save: "保存", export: "書き出し", offline: "オフライン", language: "言語",
    "publish.schedule": "投稿を予約", "publish.calendar": "コンテンツカレンダー",
    "publish.previews": "プラットフォームプレビュー", "publish.print": "印刷を注文",
    "publish.mockups": "商品モックアップ", "publish.plans": "プラン", "publish.marketplace": "テンプレート市場",
    "welcome.title": "何を作りますか？", "welcome.name": "名前または屋号",
    "welcome.start": "デザインを始める", "welcome.help": "始め方を教えて",
  },
}

export const translate = (lang: LangId, key: StringKey): string => STRINGS[lang]?.[key] ?? STRINGS.en[key]

export const isRtl = (lang: LangId): boolean => !!LANGUAGES.find((l) => l.id === lang)?.rtl

/**
 * Localised starter words: a fresh design in this language starts
 * with a headline, lede and call to action that read naturally there,
 * instead of English sample copy.
 */
export const LOCALISED_SAMPLE: Partial<Record<LangId, Partial<Content>>> = {
  es: {
    headline: { lead: "Hecho con cariño,", accent: "para ti." },
    lede: "Cuéntanos qué ofreces y por qué a la gente le encanta.",
    cta: { title: "Ven a vernos", body: "Abierto todos los días.", button: "Reservar" },
  },
  fr: {
    headline: { lead: "Fait avec soin,", accent: "pour vous." },
    lede: "Dites ce que vous proposez et pourquoi on vous aime.",
    cta: { title: "Venez nous voir", body: "Ouvert tous les jours.", button: "Réserver" },
  },
  de: {
    headline: { lead: "Mit Liebe gemacht,", accent: "für dich." },
    lede: "Erzähl, was du anbietest und warum Leute es lieben.",
    cta: { title: "Komm vorbei", body: "Jeden Tag geöffnet.", button: "Buchen" },
  },
  pt: {
    headline: { lead: "Feito com carinho,", accent: "para si." },
    lede: "Conte o que oferece e porque as pessoas adoram.",
    cta: { title: "Visite-nos", body: "Aberto todos os dias.", button: "Reservar" },
  },
  it: {
    headline: { lead: "Fatto con cura,", accent: "per te." },
    lede: "Racconta cosa offri e perché la gente lo ama.",
    cta: { title: "Vieni a trovarci", body: "Aperti tutti i giorni.", button: "Prenota" },
  },
  nl: {
    headline: { lead: "Met zorg gemaakt,", accent: "voor jou." },
    lede: "Vertel wat je aanbiedt en waarom mensen ervan houden.",
    cta: { title: "Kom langs", body: "Elke dag open.", button: "Boeken" },
  },
  ar: {
    headline: { lead: "صُنع بعناية،", accent: "من أجلك." },
    lede: "أخبر الناس بما تقدمه ولماذا يحبونه.",
    cta: { title: "زورونا", body: "مفتوح كل يوم.", button: "احجز الآن" },
  },
  ur: {
    headline: { lead: "محبت سے بنایا گیا،", accent: "آپ کے لیے۔" },
    lede: "بتائیں آپ کیا پیش کرتے ہیں اور لوگ اسے کیوں پسند کرتے ہیں۔",
    cta: { title: "تشریف لائیں", body: "ہر روز کھلا ہے۔", button: "بک کریں" },
  },
  hi: {
    headline: { lead: "प्यार से बनाया,", accent: "आपके लिए।" },
    lede: "बताएं आप क्या पेश करते हैं और लोग इसे क्यों पसंद करते हैं।",
    cta: { title: "आइए मिलिए", body: "हर दिन खुला है।", button: "बुक करें" },
  },
  ja: {
    headline: { lead: "心を込めて、", accent: "あなたへ。" },
    lede: "何を提供しているか、なぜ愛されているかを伝えましょう。",
    cta: { title: "ぜひお越しください", body: "毎日営業中。", button: "予約する" },
  },
}

const LANG_KEY = "paperlume:lang"

function readLang(): LangId {
  if (typeof localStorage === "undefined") return "en"
  const v = localStorage.getItem(LANG_KEY)
  return LANGUAGES.some((l) => l.id === v) ? (v as LangId) : "en"
}

type LangState = {
  lang: LangId
  setLang: (lang: LangId) => void
}

export const useLang = create<LangState>()((set) => ({
  lang: readLang(),
  setLang: (lang) => {
    if (typeof localStorage !== "undefined") localStorage.setItem(LANG_KEY, lang)
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang
      document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr"
    }
    set({ lang })
  },
}))

/** The translator for components: `const t = useT(); t("save")`. */
export function useT(): (key: StringKey) => string {
  const lang = useLang((s) => s.lang)
  return (key) => translate(lang, key)
}
