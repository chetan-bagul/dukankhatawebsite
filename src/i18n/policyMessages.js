// Policy review copies. Confirm the operator, retention, processors and contact procedure
// before adopting these for the public service. All three versions must agree.
export const policyRoutes = [
  ["privacy-policy", "privacy"], ["terms", "terms"], ["cookie-policy", "cookies"], ["disclaimer", "disclaimer"],
];
export const policyMessages = {
  en: {
    title: "Policies", review: "Review draft — not final public terms. Operator details, retention and request handling must be confirmed before public launch.",
    support: "Questions or privacy requests: ", contact: "Contact us", read: "Review our policies",
    privacy: ["Privacy Policy", [
      ["Information handled", "Dukan Khata stores the account name and email, shop details, sales, expenses, inventory, recipes and credit records that users enter. Customer contact details and balances may also be present. Passwords are used for authentication; never enter passwords or bank credentials in notes."],
      ["Why it is used", "The information supports sign-in, shop management, transaction history, reports and service troubleshooting. Enter only the customer information necessary for your shop records and explain its use to those customers."],
      ["Storage and access", "The application uses a hosted backend and database, session cookies and browser storage. Shop records are intended to be scoped to the signed-in shop owner. Unresolved saves can remain in the current browser tab, and older browser-only records may remain on the device."],
      ["Requests and retention", "Contact support for access, correction or deletion requests and security concerns. Export important records before deleting browser data. The operator identity, verified request process, retention schedule and hosting provider disclosures must be finalized before public processing."],
    ]],
    terms: ["Terms and Conditions", [
      ["Use of the service", "Use Dukan Khata for lawful shop management and enter accurate information. Maintain control of your account and sign out on shared devices. Do not attempt to access another shop's data."],
      ["Business records", "Review sales, credit repayments, purchases, stock and expense records before relying on totals. Check transaction history if a save result is uncertain; do not record the same transaction again without checking."],
      ["Service operation", "Features may change and service interruptions may occur. Keep independent backups or exports of important business records. The operator, service availability, suspension and dispute terms require approval before public use."],
    ]],
    cookies: ["Cookie Policy", [
      ["Session cookies", "The backend uses a session cookie to recognize an authenticated account and a CSRF token to protect write requests. Sign out when finished, especially on a shared device."],
      ["Browser storage", "Language preference and shop selection may be kept locally. Pending transaction information in session storage supports safe retry, and legacy local records may also exist. Browser storage is not a secure vault."],
      ["Managing storage", "Review and export any local records and resolve pending saves before clearing site data. Blocking necessary cookies may prevent sign-in. Review the final hosting configuration and any analytics before publishing this policy."],
    ]],
    disclaimer: ["Disclaimer", [
      ["Shop management tool", "Dukan Khata helps organize business records. Calculations depend on recorded quantities, prices, costs and payments. Estimated costs and revenue are not guaranteed results."],
      ["Verify important records", "Confirm transactions, expenses and balances against your actual records before making business, accounting or tax decisions. Seek appropriate professional advice when required."],
      ["Support", "Report discrepancies, errors and privacy concerns using the contact page. These draft notices do not establish legal compliance or limit rights provided by applicable law."],
    ]],
  },
  mr: {
    title: "धोरणे", review: "पुनरावलोकनाचा मसुदा — अंतिम सार्वजनिक अटी नाहीत. सार्वजनिक वापरापूर्वी संचालकाची माहिती, माहिती जतन कालावधी व विनंती प्रक्रिया निश्चित करणे आवश्यक आहे.",
    support: "प्रश्न किंवा गोपनीयता विनंती: ", contact: "संपर्क", read: "आमची धोरणे पहा",
    privacy: ["गोपनीयता धोरण", [
      ["कोणती माहिती वापरली जाते", "खात्याचे नाव व ईमेल, दुकानाची माहिती, विक्री, खर्च, साठा, पाककृती आणि उधारी नोंदी जतन होतात. ग्राहकांची संपर्क माहिती व बाकी रक्कम असू शकते. पासवर्डचा वापर प्रमाणीकरणासाठी होतो; नोंदींमध्ये पासवर्ड किंवा बँक तपशील लिहू नका."],
      ["माहितीचा उपयोग", "साइन इन, दुकान व्यवस्थापन, व्यवहारांचा इतिहास, अहवाल आणि तांत्रिक मदतीसाठी माहिती वापरली जाते. दुकानासाठी आवश्यक तेवढीच ग्राहक माहिती घ्या व तिचा उपयोग ग्राहकांना समजावून सांगा."],
      ["साठवण व प्रवेश", "होस्ट केलेला सर्व्हर, डेटाबेस, सत्र कुकी आणि ब्राउझर स्टोरेज वापरले जाते. नोंदी संबंधित दुकान मालकापुरत्या असाव्यात. प्रलंबित नोंदी टॅबमध्ये आणि जुनी स्थानिक माहिती उपकरणावर राहू शकते."],
      ["विनंती व जतन कालावधी", "माहिती पाहणे, दुरुस्ती, हटवणे किंवा सुरक्षा प्रश्नासाठी संपर्क करा. स्थानिक नोंदी हटवण्याआधी निर्यात करा. संचालक, विनंती प्रक्रिया, जतन कालावधी आणि होस्टिंग माहिती निश्चित करणे बाकी आहे."],
    ]],
    terms: ["अटी आणि शर्ती", [
      ["सेवेचा वापर", "कायदेशीर दुकान व्यवस्थापनासाठी अचूक माहिती नोंदवा. खाते सुरक्षित ठेवा व सामायिक उपकरणावरून साइन आउट करा. इतर दुकानांची माहिती पाहण्याचा प्रयत्न करू नका."],
      ["व्यवहार नोंदी", "विक्री, उधारी, खरेदी, साठा आणि खर्च तपासा. जतन झाले का हे स्पष्ट नसल्यास इतिहास तपासल्याशिवाय पुन्हा नोंद करू नका."],
      ["सेवा संचालन", "सुविधांमध्ये बदल किंवा सेवा खंडित होऊ शकते. महत्त्वाच्या नोंदींची स्वतंत्र प्रत ठेवा. संचालक, सेवा उपलब्धता आणि विवाद अटी अंतिम करणे बाकी आहे."],
    ]],
    cookies: ["कुकी धोरण", [
      ["सत्र कुकी", "साइन इन केलेले खाते ओळखण्यासाठी सर्व्हर सत्र कुकी आणि बदल सुरक्षित करण्यासाठी CSRF टोकन वापरतो. सामायिक उपकरणावरून साइन आउट करा."],
      ["ब्राउझर स्टोरेज", "भाषा व दुकान निवड स्थानिक पातळीवर जतन होऊ शकते. सुरक्षित पुनःप्रयत्नासाठी प्रलंबित व्यवहार टॅबमध्ये राहू शकतात. जुन्या स्थानिक नोंदीही असू शकतात; हे सुरक्षित तिजोरी नाही."],
      ["स्टोरेज व्यवस्थापन", "साइट डेटा हटवण्याआधी स्थानिक नोंदी निर्यात करा आणि प्रलंबित व्यवहार तपासा. आवश्यक कुकी बंद केल्यास साइन इन होणार नाही. अंतिम होस्टिंग व विश्लेषण साधने तपासणे बाकी आहे."],
    ]],
    disclaimer: ["अस्वीकरण", [
      ["दुकान व्यवस्थापन", "Dukan Khata व्यवसाय नोंदी व्यवस्थित ठेवण्यास मदत करते. गणना नोंदवलेल्या प्रमाण, किंमत, खर्च व पेमेंटवर अवलंबून आहे. अंदाजित खर्च व उत्पन्नाची हमी नाही."],
      ["नोंदी तपासा", "व्यवसाय, लेखा किंवा कर निर्णय घेण्यापूर्वी खऱ्या नोंदींशी व्यवहार व शिल्लक पडताळा. आवश्यकतेनुसार व्यावसायिक सल्ला घ्या."],
      ["मदत", "त्रुटी आणि गोपनीयता प्रश्न संपर्क पानावर कळवा. या मसुद्यामुळे कायदेशीर अनुपालन सिद्ध होत नाही किंवा कायदेशीर हक्क कमी होत नाहीत."],
    ]],
  },
  hi: {
    title: "नीतियाँ", review: "समीक्षा के लिए मसौदा — अंतिम सार्वजनिक शर्तें नहीं। सार्वजनिक उपयोग से पहले संचालक का विवरण, डेटा रखने की अवधि और अनुरोध प्रक्रिया की पुष्टि आवश्यक है।",
    support: "प्रश्न या गोपनीयता अनुरोध: ", contact: "संपर्क करें", read: "हमारी नीतियाँ देखें",
    privacy: ["गोपनीयता नीति", [
      ["कौन-सी जानकारी उपयोग होती है", "खाते का नाम और ईमेल, दुकान का विवरण, बिक्री, खर्च, स्टॉक, रेसिपी और उधारी रिकॉर्ड सहेजे जाते हैं। ग्राहक संपर्क और बकाया राशि भी हो सकती है। पासवर्ड प्रमाणीकरण के लिए है; नोट्स में पासवर्ड या बैंक विवरण न डालें।"],
      ["जानकारी का उद्देश्य", "साइन इन, दुकान प्रबंधन, लेन-देन इतिहास, रिपोर्ट और तकनीकी सहायता के लिए जानकारी उपयोग होती है। केवल आवश्यक ग्राहक जानकारी रखें और ग्राहकों को उसका उद्देश्य बताएँ।"],
      ["भंडारण और पहुँच", "होस्टेड सर्वर और डेटाबेस, सत्र कुकी और ब्राउज़र स्टोरेज उपयोग होते हैं। रिकॉर्ड संबंधित दुकान मालिक तक सीमित होने चाहिए। लंबित सेव टैब में और पुराने स्थानीय रिकॉर्ड डिवाइस पर रह सकते हैं।"],
      ["अनुरोध और डेटा अवधि", "जानकारी देखने, सुधार, हटाने या सुरक्षा संबंधी प्रश्नों के लिए संपर्क करें। स्थानीय रिकॉर्ड हटाने से पहले निर्यात करें। संचालक, अनुरोध प्रक्रिया, डेटा अवधि और होस्टिंग विवरण की पुष्टि बाकी है।"],
    ]],
    terms: ["नियम और शर्तें", [
      ["सेवा उपयोग", "वैध दुकान प्रबंधन के लिए सही जानकारी दर्ज करें। खाता सुरक्षित रखें और साझा उपकरण पर साइन आउट करें। दूसरी दुकान की जानकारी तक पहुँचने की कोशिश न करें।"],
      ["व्यावसायिक रिकॉर्ड", "बिक्री, उधारी, खरीद, स्टॉक और खर्च के रिकॉर्ड जाँचें। यदि सेव का परिणाम स्पष्ट नहीं है तो इतिहास की जाँच किए बिना लेन-देन दोबारा दर्ज न करें।"],
      ["सेवा संचालन", "सुविधाएँ बदल सकती हैं और सेवा बाधित हो सकती है। महत्वपूर्ण रिकॉर्ड की स्वतंत्र प्रति रखें। संचालक, उपलब्धता और विवाद की शर्तें अंतिम करना बाकी है।"],
    ]],
    cookies: ["कुकी नीति", [
      ["सत्र कुकी", "साइन इन खाते को पहचानने के लिए सर्वर सत्र कुकी और बदलाव सुरक्षित रखने के लिए CSRF टोकन उपयोग करता है। साझा उपकरण पर साइन आउट करें।"],
      ["ब्राउज़र स्टोरेज", "भाषा और दुकान चयन स्थानीय रूप से रखे जा सकते हैं। सुरक्षित दोबारा प्रयास के लिए लंबित लेन-देन टैब में रह सकते हैं। पुराने स्थानीय रिकॉर्ड भी हो सकते हैं; यह सुरक्षित तिजोरी नहीं है।"],
      ["स्टोरेज प्रबंधन", "साइट डेटा मिटाने से पहले स्थानीय रिकॉर्ड निर्यात और लंबित सेव की जाँच करें। आवश्यक कुकी रोकने से साइन इन बाधित हो सकता है। अंतिम होस्टिंग और एनालिटिक्स की समीक्षा बाकी है।"],
    ]],
    disclaimer: ["अस्वीकरण", [
      ["दुकान प्रबंधन", "Dukan Khata व्यावसायिक रिकॉर्ड व्यवस्थित करने में मदद करता है। गणना दर्ज मात्रा, मूल्य, लागत और भुगतान पर निर्भर है। अनुमानित लागत और राजस्व की गारंटी नहीं है।"],
      ["रिकॉर्ड सत्यापित करें", "व्यवसाय, लेखांकन या कर निर्णय से पहले अपने वास्तविक रिकॉर्ड से लेन-देन और शेष राशि की पुष्टि करें। आवश्यकतानुसार उचित पेशेवर सलाह लें।"],
      ["सहायता", "त्रुटि और गोपनीयता संबंधी समस्या संपर्क पेज पर बताएँ। ये मसौदे कानूनी अनुपालन सिद्ध नहीं करते और कानून से मिलने वाले अधिकार कम नहीं करते।"],
    ]],
  },
};
