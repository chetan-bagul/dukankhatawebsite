// Translate the public site's navigation and page copy.

import { financialReportsEnabled } from "../featureFlags";
export const publicMessages = {
  en: {
    about: "About Dukankhata",
    aboutTitle: "A clearer picture of your everyday business.",
    aboutIntro:
      "Dukankhata helps small shop owners keep sales, customer credit, stock and expenses together in one digital ledger.",
    purpose: "Built around the shop owner's day",
    purposeText:
      "From recording the morning's first sale to checking the books at closing time, the platform brings everyday business information into a single workspace.",
    values: [
      ["Simple to use", "Clear forms and readable summaries designed for mobile screens."],
      [
        "Your business in one place",
        "Daily entries, customer balances, inventory and expense records.",
      ],
      ["Local language support", "Work in English, Hindi or Marathi."],
      [
        "Informed decisions",
        financialReportsEnabled
          ? "Review your records and financial reports as your business grows."
          : "Review your sales and collections on the Overview page.",
      ],
    ],
    shops: "Designed for everyday businesses",
    shopTypes: [
      ["Tea & coffee shops", "Manage ingredients, recipes and daily sales."],
      ["Grocery & retail shops", "Keep an overview of stock, sales and customer credit."],
      ["Small food businesses", "Record products, purchases and operating expenses."],
    ],
    cta: "Explore what Dukankhata can do for your shop.",
    start: "Get Started",
    demo: "Explore Demo",
    contact: "Contact Us",
    contactTitle: "How can we help?",
    contactIntro: "Find answers to common questions about managing your business with Dukankhata.",
    help: "Help and support",
    helpText: financialReportsEnabled
      ? "For questions about your account, daily entries or reports, use the support information below."
      : "For questions about your account, daily entries or collections, use the support information below.",
    email: "Email support",
    emailUnavailable: "The support email address has not been configured yet.",
    emailConfigured: "Contact support using your preferred email application.",
    emailAction: "Send an email",
    resources: "Browse resources",
    resourcesText: "Explore the product demonstration and feature overview.",
    faq: "Common questions",
    questions: [
      [
        "How do I record daily sales?",
        "Sign in, open Add Day Entry, enter your sales and payment details, then save the entry.",
      ],
      [
        "How can I check customer credit?",
        "Open Credit Customers to review credit sales, repayments and outstanding balances.",
      ],
      [
        financialReportsEnabled
          ? "Where can I find financial reports?"
          : "Where can I see daily collections?",
        financialReportsEnabled
          ? "Open your dashboard and select Financial Reports to review available summaries."
          : "Open Overview and select a date range to see sales and collections.",
      ],
      [
        "Can I change the language?",
        "Use the language selector in the navigation bar or mobile menu.",
      ],
      [
        "Can I test the app before signing in?",
        "The public homepage includes a dashboard demonstration using sample data. No real shop records are changed.",
      ],
    ],
    account: "Already using Dukankhata?",
    signIn: "Sign In",
    home: "Home",
  },
  hi: {
    about: "Dukankhata के बारे में",
    aboutTitle: "आपके रोज़मर्रा के व्यवसाय की स्पष्ट जानकारी।",
    aboutIntro:
      "Dukankhata छोटे दुकानदारों को बिक्री, ग्राहक उधार, स्टॉक और खर्च एक डिजिटल खाते में रखने में मदद करता है।",
    purpose: "दुकानदार के दिन को ध्यान में रखकर बनाया गया",
    purposeText:
      "सुबह की पहली बिक्री से लेकर दुकान बंद करने के समय हिसाब देखने तक, रोज़मर्रा की व्यावसायिक जानकारी एक जगह मिलती है।",
    values: [
      ["आसान उपयोग", "मोबाइल के लिए सरल फॉर्म और पढ़ने योग्य सारांश।"],
      ["सारा व्यवसाय एक जगह", "दैनिक एंट्री, ग्राहक उधार, स्टॉक और खर्च।"],
      ["स्थानीय भाषा का समर्थन", "अंग्रेज़ी, हिंदी या मराठी में काम करें।"],
      [
        "जानकारी के साथ निर्णय",
        financialReportsEnabled
          ? "व्यवसाय बढ़ने पर अपने रिकॉर्ड और रिपोर्ट देखें।"
          : "ओवरव्यू में अपनी बिक्री और वसूली देखें।",
      ],
    ],
    shops: "रोज़मर्रा के व्यवसायों के लिए",
    shopTypes: [
      ["चाय और कॉफी की दुकानें", "सामग्री, रेसिपी और दैनिक बिक्री का प्रबंधन।"],
      ["किराना और खुदरा दुकानें", "स्टॉक, बिक्री और ग्राहक उधार पर नज़र रखें।"],
      ["छोटे खाद्य व्यवसाय", "उत्पाद, खरीद और संचालन खर्च दर्ज करें।"],
    ],
    cta: "देखें Dukankhata आपकी दुकान की कैसे मदद कर सकता है।",
    start: "शुरू करें",
    demo: "डेमो देखें",
    contact: "संपर्क",
    contactTitle: "हम आपकी कैसे मदद कर सकते हैं?",
    contactIntro: "Dukankhata से व्यवसाय के प्रबंधन से जुड़े सामान्य सवालों के जवाब पाएँ।",
    help: "सहायता",
    helpText: financialReportsEnabled
      ? "खाते, दैनिक एंट्री या रिपोर्ट से जुड़े प्रश्नों के लिए नीचे की सहायता जानकारी देखें।"
      : "खाते, दैनिक एंट्री या वसूली के लिए नीचे दी गई सहायता जानकारी देखें।",
    email: "ईमेल सहायता",
    emailUnavailable: "सहायता ईमेल अभी कॉन्फ़िगर नहीं किया गया है।",
    emailConfigured: "अपने पसंदीदा ईमेल ऐप से सहायता टीम से संपर्क करें।",
    emailAction: "ईमेल भेजें",
    resources: "संसाधन देखें",
    resourcesText: "उत्पाद डेमो और सुविधाओं की जानकारी देखें।",
    faq: "सामान्य प्रश्न",
    questions: [
      [
        "दैनिक बिक्री कैसे दर्ज करूँ?",
        "साइन इन करें, दैनिक एंट्री खोलें, बिक्री और भुगतान दर्ज करके सहेजें।",
      ],
      ["ग्राहक उधार कैसे देखें?", "ग्राहक उधार में बिक्री, भुगतान और बकाया देखें।"],
      [
        financialReportsEnabled ? "वित्तीय रिपोर्ट कहाँ हैं?" : "दैनिक वसूली कहाँ देखूँ?",
        financialReportsEnabled
          ? "डैशबोर्ड में वित्तीय रिपोर्ट चुनें।"
          : "डैशबोर्ड पर तारीख चुनकर बिक्री और वसूली देखें।",
      ],
      ["भाषा कैसे बदलूँ?", "नेविगेशन या मोबाइल मेनू में भाषा चुनें।"],
      [
        "क्या साइन इन किए बिना डेमो देख सकता हूँ?",
        "हाँ, होम पेज पर उदाहरण डेटा का डैशबोर्ड है। वास्तविक रिकॉर्ड नहीं बदलते।",
      ],
    ],
    account: "क्या पहले से Dukankhata इस्तेमाल करते हैं?",
    signIn: "साइन इन",
    home: "होम",
  },
  mr: {
    about: "Dukankhata बद्दल",
    aboutTitle: "दैनंदिन व्यवसायाचे स्पष्ट चित्र.",
    aboutIntro:
      "Dukankhata लहान दुकानदारांना विक्री, ग्राहक उधारी, साठा आणि खर्च एकाच डिजिटल खात्यात ठेवण्यास मदत करते.",
    purpose: "दुकानदाराच्या दिवसाला लक्षात घेऊन तयार केलेले",
    purposeText:
      "सकाळच्या पहिल्या विक्रीपासून दुकान बंद करतानाच्या हिशोबापर्यंत व्यवसायाची माहिती एकाच ठिकाणी मिळते.",
    values: [
      ["सोपे वापर", "मोबाइलसाठी सोपे फॉर्म आणि वाचनीय सारांश."],
      ["संपूर्ण व्यवसाय एकाच ठिकाणी", "दैनंदिन नोंदी, ग्राहक उधारी, साठा आणि खर्च."],
      ["स्थानिक भाषांचे समर्थन", "इंग्रजी, हिंदी किंवा मराठीत काम करा."],
      [
        "माहितीपूर्ण निर्णय",
        financialReportsEnabled
          ? "व्यवसाय वाढताना नोंदी आणि आर्थिक अहवाल पहा."
          : "डॅशबोर्डवर विक्री आणि जमा पहा.",
      ],
    ],
    shops: "दैनंदिन व्यवसायांसाठी",
    shopTypes: [
      ["चहा आणि कॉफी दुकाने", "साहित्य, पाककृती आणि दैनंदिन विक्री व्यवस्थापित करा."],
      ["किराणा आणि किरकोळ दुकाने", "साठा, विक्री आणि ग्राहक उधारीचा मागोवा घ्या."],
      ["लहान खाद्य व्यवसाय", "उत्पादने, खरेदी आणि संचालन खर्च नोंदवा."],
    ],
    cta: "Dukankhata तुमच्या दुकानासाठी काय करू शकते ते पहा.",
    start: "सुरू करा",
    demo: "डेमो पाहा",
    contact: "संपर्क",
    contactTitle: "आम्ही तुम्हाला कशी मदत करू शकतो?",
    contactIntro:
      "Dukankhata वापरून व्यवसाय व्यवस्थापित करण्याविषयी सामान्य प्रश्नांची उत्तरे शोधा.",
    help: "मदत आणि समर्थन",
    helpText: financialReportsEnabled
      ? "खाते, दैनंदिन नोंदी किंवा अहवालांसंबंधी प्रश्नांसाठी खालील मदत माहिती पहा."
      : "खाते, दैनंदिन नोंदी किंवा जमा याबाबत खालील मदत माहिती पहा.",
    email: "ईमेल मदत",
    emailUnavailable: "मदतीसाठी ईमेल पत्ता अद्याप कॉन्फिगर केलेला नाही.",
    emailConfigured: "तुमच्या पसंतीच्या ईमेल अॅपमधून संपर्क साधा.",
    emailAction: "ईमेल पाठवा",
    resources: "संसाधने पहा",
    resourcesText: "उत्पादनाचा डेमो आणि वैशिष्ट्ये पहा.",
    faq: "सामान्य प्रश्न",
    questions: [
      [
        "दैनंदिन विक्री कशी नोंदवू?",
        "साइन इन करा, दैनंदिन नोंद उघडा, विक्री आणि देयके नोंदवून जतन करा.",
      ],
      ["ग्राहक उधारी कशी पाहू?", "ग्राहक उधारी विभागात विक्री, परतफेड आणि थकबाकी पहा."],
      [
        financialReportsEnabled ? "आर्थिक अहवाल कुठे आहेत?" : "रोजची जमा कुठे पाहता येईल?",
        financialReportsEnabled
          ? "डॅशबोर्डमध्ये आर्थिक अहवाल निवडा."
          : "डॅशबोर्डवर तारीख निवडून विक्री आणि जमा पहा.",
      ],
      ["भाषा कशी बदलू?", "नेव्हिगेशन किंवा मोबाइल मेनूमधील भाषा निवडा."],
      [
        "साइन इन न करता डेमो पाहता येईल का?",
        "होय, मुख्यपृष्ठावर नमुना डेटा असलेला डॅशबोर्ड आहे. वास्तविक नोंदी बदलत नाहीत.",
      ],
    ],
    account: "आधीपासून Dukankhata वापरता?",
    signIn: "साइन इन",
    home: "मुख्यपृष्ठ",
  },
};
