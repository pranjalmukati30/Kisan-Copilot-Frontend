import type { Language, NavRoute } from '../types';

export interface AppStrings {
  brandName: string;
  brandSub: string;
  growTogether: string;
  simpleMode: string;
  standardMode: string;
  welcomeTagline: string;
  welcomeSub: string;
  getStarted: string;
  nav: Record<NavRoute, string>;
  mobileNav: {
    home: string;
    chat: string;
    detect: string;
    weather: string;
    farm: string;
  };
  dashboard: {
    greeting: string;
    greetingSub: string;
    farmDetailsBtn: string;
    todaysWeather: string;
    humidity: string;
    wind: string;
    rain: string;
    forecastBtn: string;
    cropStatus: string;
    healthy: string;
    attention: string;
    todaysAdvice: string;
    adviceText: string;
    listenBtn: string;
    stopBtn: string;
    urgentAlert: string;
    alertPreview: string;
    viewDetails: string;
    myCrops: string;
    viewAll: string;
    stageLabel: string;
    cropDiseaseCheck: string;
    uploadHint: string;
    uploadBtn: string;
    kisanHelper: string;
    helperGreeting: string;
    askPlaceholder: string;
  };
  chat: {
    title: string;
    subtitle: string;
    initialBotGreeting: string;
    initialUserQ: string;
    initialBotA: string;
    exampleAdvice: string;
    speakAnswer: string;
    stopSpeaking: string;
    suggestedHeading: string;
    suggested: string[];
    placeholder: string;
    contextTitle: string;
    exampleContext: string;
    cropLabel: string;
    stageLabel: string;
    sowingLabel: string;
    locationLabel: string;
    conditionsLabel: string;
    conditionsValue: string;
    listening: string;
  };
  detect: {
    title: string;
    subtitle: string;
    photoPreview: string;
    takePhoto: string;
    uploadImage: string;
    readyText: string;
    analyzeBtn: string;
    analyzingBtn: string;
    possibleIssue: string;
    exampleConfidence: string;
    sampleMeter: string;
    illustrativeBanner: string;
    whyTitle: string;
    nextStepsTitle: string;
    monitorTitle: string;
    askKisanAI: string;
    farmContext: string;
  };
  weather: {
    title: string;
    subtitle: string;
    todaysWeather: string;
    illustrativeBadge: string;
    cropContext: string;
    recentRain: string;
    forecastTitle: string;
    exampleDataNote: string;
    adviceTitle: string;
    adviceBadge: string;
    irrigation: string;
    checkFirst: string;
    irrigationDesc: string;
    sprayPlanning: string;
    checkConditions: string;
    sprayDesc: string;
    diseaseRisk: string;
    monitor: string;
    diseaseDesc: string;
    askAiCta: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    banner: string;
    activeAlerts: string;
    highPriority: string;
    monitor: string;
    resolved: string;
    all: string;
    viewAdvice: string;
    selectedAlert: string;
    warningTitle: string;
    warningBody: string;
    whyFlagged: string;
    suggestedAction: string;
    askAi: string;
    markReviewed: string;
    reopenAlert: string;
  };
  experts: {
    title: string;
    subtitle: string;
    yourQuery: string;
    editQuery: string;
    suggestedExpert: string;
    viewAllExperts: string;
    availableToday: string;
    chooseMode: string;
    chatMode: string;
    chatModeSub: string;
    callMode: string;
    callModeSub: string;
    videoMode: string;
    videoModeSub: string;
    startConsultation: string;
    ongoingTitle: string;
    inProgress: string;
    viewChat: string;
    savedNote: string;
    howItWorks: string;
    howItWorksSub: string;
  };
  farm: {
    title: string;
    subtitle: string;
    totalLand: string;
    activeCrops: string;
    typesSuffix: string;
    overallHealth: string;
    cropProfiles: string;
    addCrop: string;
    growthStage: string;
    expectedHarvest: string;
    viewDetails: string;
    farmProgress: string;
    quickInsights: string;
    upcomingTasks: string;
    viewAll: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageTitle: string;
    displayModeTitle: string;
    locationTitle: string;
    installTitle: string;
    installDesc: string;
    replayWelcome: string;
  };
}

export const STRINGS: Record<Language, AppStrings> = {
  en: {
    brandName: 'Kisan-Copilot',
    brandSub: 'Smart Farming Assistant',
    growTogether: 'Grow Better Together',
    simpleMode: 'Simple Mode',
    standardMode: 'Detailed Mode',
    welcomeTagline: 'Smart Farming, Happy Farmer',
    welcomeSub: 'Your AI Farming Assistant',
    getStarted: 'Get Started',
    nav: {
      dashboard: 'Dashboard',
      chat: 'AI Farmer Chat',
      detect: 'Disease Screening',
      'crop-advisor': 'Crop Advisor',
      weather: 'Weather & Advisory',
      farm: 'My Farm',
      irrigation: 'Irrigation Advisor',
      soil: 'Soil & Fertilizer',
      alerts: 'Risk Alerts',
      experts: 'Help & Resources',
      profile: 'My Profile',
      settings: 'Settings',
    },
    mobileNav: {
      home: 'Home',
      chat: 'AI Chat',
      detect: 'Detect',
      weather: 'Weather',
      farm: 'Farm',
    },
    dashboard: {
      greeting: 'Namaste Kisan Bhai!',
      greetingSub: 'Your complete farm insights are right here.',
      farmDetailsBtn: 'My Farm Details',
      todaysWeather: "Today's Weather",
      humidity: 'Humidity',
      wind: 'Wind',
      rain: 'Rainfall',
      forecastBtn: '7-day forecast',
      cropStatus: 'Crop Health',
      healthy: 'Healthy',
      attention: 'Monitor',
      todaysAdvice: "Today's Advice (AI)",
      adviceText: 'Lightly irrigate your wheat crop this week and inspect lower leaves regularly.',
      listenBtn: 'Listen',
      stopBtn: 'Stop',
      urgentAlert: 'Urgent Alert',
      alertPreview: 'Yellow spots observed on tomato leaves. Please inspect closely.',
      viewDetails: 'View details',
      myCrops: 'My Crops',
      viewAll: 'View all',
      stageLabel: 'Growth stage',
      cropDiseaseCheck: 'Disease Check',
      uploadHint: 'Take or upload a crop leaf photo',
      uploadBtn: 'Upload Photo',
      kisanHelper: 'Kisan Assistant',
      helperGreeting: 'How can I help you today?',
      askPlaceholder: 'Ask me anything...',
    },
    chat: {
      title: 'AI Farmer Chat',
      subtitle: 'Advice for your crop, in your language',
      initialBotGreeting: 'Namaste! What farming question do you have today?',
      initialUserQ: 'When should I water my tomato crop?',
      initialBotA:
        'Your tomato crop is in the flowering stage. Recent rain may mean the soil is still moist. Check soil moisture before watering.',
      exampleAdvice: 'Example advice',
      speakAnswer: 'Speak answer',
      stopSpeaking: 'Stop audio',
      suggestedHeading: 'Suggested questions',
      suggested: [
        'Why are my leaves yellow?',
        'Is it safe to spray today?',
        'Which fertilizer should I use?',
      ],
      placeholder: 'Ask about your farm...',
      contextTitle: 'Your farm context',
      exampleContext: 'Example context',
      cropLabel: 'Crop',
      stageLabel: 'Crop stage',
      sowingLabel: 'Sowing date',
      locationLabel: 'Location',
      conditionsLabel: 'Conditions',
      conditionsValue: 'High humidity / Recent rain',
      listening: 'Listening... speak now',
    },
    detect: {
      title: 'Crop Disease Detection',
      subtitle: 'Upload a crop photo to check for possible issues.',
      photoPreview: 'Photo preview',
      takePhoto: 'Take Photo',
      uploadImage: 'Upload Image',
      readyText: 'Image ready for analysis',
      analyzeBtn: 'Analyze Crop',
      analyzingBtn: 'Analyzing photo...',
      possibleIssue: 'Possible issue',
      exampleConfidence: 'example confidence',
      sampleMeter: 'Sample meter',
      illustrativeBanner: 'Illustrative result — not a confirmed diagnosis.',
      whyTitle: 'Why it may occur',
      nextStepsTitle: 'Suggested next steps',
      monitorTitle: 'Monitor',
      askKisanAI: 'Ask Kisan AI',
      farmContext: 'Farm context',
    },
    weather: {
      title: 'Weather & Advisory',
      subtitle: 'Plan farm activities around local weather.',
      todaysWeather: "Today's weather",
      illustrativeBadge: 'Illustrative weather data',
      cropContext: 'Crop context',
      recentRain: 'Recent rain',
      forecastTitle: '7-day forecast',
      exampleDataNote: 'Example data (not a live prediction)',
      adviceTitle: 'Weather-aware farm advice',
      adviceBadge: 'Example advice (not a live prediction)',
      irrigation: 'Irrigation',
      checkFirst: 'Check first',
      irrigationDesc: 'Check soil moisture after recent rainfall.',
      sprayPlanning: 'Spray planning',
      checkConditions: 'Check conditions',
      sprayDesc: 'Verify live rain and wind forecasts before spraying.',
      diseaseRisk: 'Disease risk',
      monitor: 'Monitor',
      diseaseDesc: 'High humidity may favor leaf disease. Inspect plants.',
      askAiCta: 'Ask Kisan AI for personalized advice',
    },
    alerts: {
      title: 'Risk Alerts',
      subtitle: 'Stay informed about possible risks to your crops.',
      banner: 'Example alerts · Not live predictions',
      activeAlerts: 'Active alerts',
      highPriority: 'High priority',
      monitor: 'Monitor',
      resolved: 'Resolved',
      all: 'All',
      viewAdvice: 'View advice',
      selectedAlert: 'Selected alert',
      warningTitle: 'Risk warning (not a confirmed diagnosis)',
      warningBody:
        'This indicates a higher chance of disease under current conditions. It is not confirmation that your crop is infected.',
      whyFlagged: 'Why this was flagged',
      suggestedAction: 'Suggested action',
      askAi: 'Ask Kisan AI',
      markReviewed: 'Mark as reviewed',
      reopenAlert: 'Reopen alert',
    },
    experts: {
      title: 'Expert Help',
      subtitle: 'Get trusted advice from agricultural experts',
      yourQuery: 'Your Query',
      editQuery: 'Edit Query',
      suggestedExpert: 'Suggested Expert',
      viewAllExperts: 'View All Experts',
      availableToday: 'Available Today',
      chooseMode: 'Choose Consultation Mode',
      chatMode: 'Chat',
      chatModeSub: '(Recommended)',
      callMode: 'Call',
      callModeSub: '(Voice Support)',
      videoMode: 'Video Call',
      videoModeSub: '(Live Session)',
      startConsultation: 'Start Consultation',
      ongoingTitle: 'Ongoing Consultation',
      inProgress: 'In Progress',
      viewChat: 'View Chat',
      savedNote: 'Your query is also saved for future reference.',
      howItWorks: 'How It Works?',
      howItWorksSub: 'Get expert help in 4 simple steps!',
    },
    farm: {
      title: 'My Farm',
      subtitle: 'Your farm details, crop profile and progress at a glance',
      totalLand: 'Total Land',
      activeCrops: 'Active Crops',
      typesSuffix: 'Types',
      overallHealth: 'Overall Health',
      cropProfiles: 'Crop Profiles',
      addCrop: 'Add Crop',
      growthStage: 'Growth Stage',
      expectedHarvest: 'Expected Harvest',
      viewDetails: 'View Details',
      farmProgress: 'Farm Progress',
      quickInsights: 'Quick Insights',
      upcomingTasks: 'Upcoming Tasks',
      viewAll: 'View All',
    },
    settings: {
      title: 'Settings & Language',
      subtitle: 'Customize your language, view density, farm location, and app installation.',
      languageTitle: 'Preferred Language',
      displayModeTitle: 'Display Density',
      locationTitle: 'Default Farm Location',
      installTitle: 'Install Kisan Copilot App',
      installDesc: 'Add Kisan Copilot to your home screen for quick offline access in the field.',
      replayWelcome: 'View Welcome Screen',
    },
  },
  hi: {
    brandName: 'Kisan-Copilot',
    brandSub: 'स्मार्ट खेती सहायक',
    growTogether: 'साथ बढ़ें, समृद्ध किसान',
    simpleMode: 'सरल मोड',
    standardMode: 'विस्तृत मोड',
    welcomeTagline: 'स्मार्ट खेती, खुशहाल किसान',
    welcomeSub: 'आपका AI खेती सहायक',
    getStarted: 'शुरू करें',
    nav: {
      dashboard: 'डैशबोर्ड (होम)',
      chat: 'किसान AI चैट',
      detect: 'रोग पहचान',
      'crop-advisor': 'फसल सुझाव',
      weather: 'मौसम व सलाह',
      farm: 'मेरा खेत',
      irrigation: 'सिंचाई सलाह',
      soil: 'मृदा व उर्वरक',
      alerts: 'जोखिम अलर्ट',
      experts: 'सहायता व संसाधन',
      profile: 'मेरी प्रोफ़ाइल',
      settings: 'सेटिंग्स',
    },
    mobileNav: {
      home: 'होम',
      chat: 'AI चैट',
      detect: 'पहचान',
      weather: 'मौसम',
      farm: 'मेरा खेत',
    },
    dashboard: {
      greeting: 'नमस्ते किसान भाई!',
      greetingSub: 'आपके खेत की जानकारी यहाँ है।',
      farmDetailsBtn: 'मेरे खेत की जानकारी',
      todaysWeather: 'आज का मौसम',
      humidity: 'आर्द्रता',
      wind: 'हवा की गति',
      rain: 'बारिश',
      forecastBtn: '7 दिन का पूर्वानुमान',
      cropStatus: 'फसल की स्थिति',
      healthy: 'स्वस्थ',
      attention: 'ध्यान दें',
      todaysAdvice: 'आज की सलाह (AI से)',
      adviceText: 'गेहूँ की फसल में इस सप्ताह हल्की सिंचाई करें और पत्तों की जांच करें।',
      listenBtn: 'सुनें',
      stopBtn: 'रोकें',
      urgentAlert: 'जरूरी अलर्ट',
      alertPreview: 'टमाटर के पत्तों पर पीले धब्बे दिख रहे हैं। कृपया नजदीक से निरीक्षण करें।',
      viewDetails: 'विवरण देखें',
      myCrops: 'मेरी फसलें',
      viewAll: 'सभी देखें',
      stageLabel: 'विकास अवस्था',
      cropDiseaseCheck: 'फसल रोग पहचानें',
      uploadHint: 'फसल की फोटो लें या अपलोड करें',
      uploadBtn: 'फोटो अपलोड करें',
      kisanHelper: 'किसान सहायक',
      helperGreeting: 'मैं आपकी कैसे मदद कर सकता हूँ?',
      askPlaceholder: 'मुझसे पूछें...',
    },
    chat: {
      title: 'किसान AI चैट',
      subtitle: 'आपकी भाषा में आपकी फसल के लिए सही सलाह',
      initialBotGreeting: 'नमस्ते! आपका क्या सवाल है?',
      initialUserQ: 'टमाटर की फसल में पानी कब देना है?',
      initialBotA:
        'आपकी टमाटर की फसल फूल आने की अवस्था में है। हाल की बारिश से मिट्टी में नमी हो सकती है। पानी देने से पहले मिट्टी की नमी जांच लें।',
      exampleAdvice: 'उदाहरण सलाह',
      speakAnswer: 'उत्तर सुनें',
      stopSpeaking: 'आवाज़ रोकें',
      suggestedHeading: 'सुझाए गए सवाल',
      suggested: [
        'मेरे टमाटर में पत्ते पीले क्यों हो रहे हैं?',
        'क्या आज छिड़काव करना सुरक्षित है?',
        'कौन सी खाद डालनी चाहिए?',
      ],
      placeholder: 'यहाँ टाइप करें या बोलें...',
      contextTitle: 'आपके खेत की जानकारी',
      exampleContext: 'उदाहरण जानकारी',
      cropLabel: 'फसल',
      stageLabel: 'फसल अवस्था',
      sowingLabel: 'बोवाई की तारीख',
      locationLabel: 'स्थान',
      conditionsLabel: 'मौसम स्थिति',
      conditionsValue: 'उच्च आर्द्रता / हाल की बारिश',
      listening: 'सुन रहा हूँ... बोलें',
    },
    detect: {
      title: 'रोग पहचान',
      subtitle: 'संभावित बीमारी जांचने के लिए फसल की फोटो अपलोड करें।',
      photoPreview: 'फोटो पूर्वावलोकन',
      takePhoto: 'फोटो लें',
      uploadImage: 'फोटो अपलोड करें',
      readyText: 'जांच के लिए फोटो तैयार है',
      analyzeBtn: 'फसल जांचें',
      analyzingBtn: 'जांच हो रही है...',
      possibleIssue: 'संभावित रोग',
      exampleConfidence: 'विश्वास स्तर',
      sampleMeter: 'उदाहरण मीटर',
      illustrativeBanner: 'यह प्रारंभिक उदाहरण परिणाम है — पक्की जांच नहीं।',
      whyTitle: 'यह क्यों हो सकता है',
      nextStepsTitle: 'क्या करें?',
      monitorTitle: 'निगरानी रखें',
      askKisanAI: 'किसान AI से पूछें',
      farmContext: 'खेत की स्थिति',
    },
    weather: {
      title: 'मौसम की जानकारी',
      subtitle: 'स्थानीय मौसम के अनुसार खेती के काम तय करें।',
      todaysWeather: 'आज का मौसम',
      illustrativeBadge: 'उदाहरण मौसम डेटा',
      cropContext: 'फसल स्थिति',
      recentRain: 'हाल की बारिश',
      forecastTitle: '7 दिन का पूर्वानुमान',
      exampleDataNote: 'उदाहरण डेटा (लाइव पूर्वानुमान नहीं)',
      adviceTitle: 'मौसम आधारित सलाह',
      adviceBadge: 'उदाहरण सलाह',
      irrigation: 'सिंचाई',
      checkFirst: 'पहले जांचें',
      irrigationDesc: 'हाल की बारिश के बाद मिट्टी की नमी देखकर ही पानी दें।',
      sprayPlanning: 'छिड़काव योजना',
      checkConditions: 'मौसम देखें',
      sprayDesc: 'छिड़काव से पहले हवा की गति और बारिश की पुष्टि करें।',
      diseaseRisk: 'रोग का खतरा',
      monitor: 'निगरानी रखें',
      diseaseDesc: 'अधिक नमी से पत्तों के रोग बढ़ सकते हैं। पौधों की जांच करें।',
      askAiCta: 'व्यक्तिगत सलाह के लिए किसान AI से पूछें',
    },
    alerts: {
      title: 'जोखिम अलर्ट',
      subtitle: 'अपनी फसलों के संभावित खतरों से सतर्क रहें।',
      banner: 'उदाहरण अलर्ट · लाइव पूर्वानुमान नहीं',
      activeAlerts: 'सक्रिय अलर्ट',
      highPriority: 'उच्च प्राथमिकता',
      monitor: 'निगरानी',
      resolved: 'हल हो गया',
      all: 'सभी',
      viewAdvice: 'सलाह देखें',
      selectedAlert: 'चुना गया अलर्ट',
      warningTitle: 'जोखिम चेतावनी (पक्की बीमारी पुष्टि नहीं)',
      warningBody:
        'वर्तमान मौसम में रोग की संभावना अधिक है। इसका अर्थ यह नहीं कि फसल संक्रमित हो चुकी है।',
      whyFlagged: 'यह चेतावनी क्यों दी गई',
      suggestedAction: 'सुझाए गए कदम',
      askAi: 'किसान AI से पूछें',
      markReviewed: 'देखा गया चिह्नित करें',
      reopenAlert: 'फिर से सक्रिय करें',
    },
    experts: {
      title: 'विशेषज्ञ सहायता',
      subtitle: 'कृषि विशेषज्ञों से भरोसेमंद सलाह प्राप्त करें',
      yourQuery: 'आपका सवाल',
      editQuery: 'सवाल बदलें',
      suggestedExpert: 'सुझाए गए विशेषज्ञ',
      viewAllExperts: 'सभी विशेषज्ञ देखें',
      availableToday: 'आज उपलब्ध',
      chooseMode: 'बातचीत का तरीका चुनें',
      chatMode: 'चैट',
      chatModeSub: '(अनुशंसित)',
      callMode: 'कॉल',
      callModeSub: '(आवाज़ सहायता)',
      videoMode: 'वीडियो कॉल',
      videoModeSub: '(लाइव सत्र)',
      startConsultation: 'परामर्श शुरू करें',
      ongoingTitle: 'चल रहा परामर्श',
      inProgress: 'चालू है',
      viewChat: 'चैट देखें',
      savedNote: 'आपका सवाल भविष्य के संदर्भ के लिए सुरक्षित है।',
      howItWorks: 'यह कैसे काम करता है?',
      howItWorksSub: '4 आसान चरणों में विशेषज्ञ मदद!',
    },
    farm: {
      title: 'मेरे खेत की जानकारी',
      subtitle: 'खेत का विवरण, फसल प्रोफाइल और प्रगति एक नज़र में',
      totalLand: 'कुल ज़मीन',
      activeCrops: 'मुख्य फसलें',
      typesSuffix: 'प्रकार',
      overallHealth: 'कुल स्वास्थ्य',
      cropProfiles: 'फसल प्रोफाइल',
      addCrop: 'फसल जोड़ें',
      growthStage: 'विकास अवस्था',
      expectedHarvest: 'संभावित कटाई',
      viewDetails: 'विवरण देखें',
      farmProgress: 'खेत प्रगति',
      quickInsights: 'त्वरित सुझाव',
      upcomingTasks: 'आगामी कार्य',
      viewAll: 'सभी देखें',
    },
    settings: {
      title: 'सेटिंग्स और भाषा',
      subtitle: 'भाषा, मोड, खेत का स्थान और ऐप इंस्टॉलेशन प्रबंधित करें।',
      languageTitle: 'पसंदीदा भाषा',
      displayModeTitle: 'देखने का मोड',
      locationTitle: 'डिफ़ॉल्ट खेत का स्थान',
      installTitle: 'Kisan Copilot ऐप इंस्टॉल करें',
      installDesc: 'खेत में ऑफलाइन और तेज़ उपयोग के लिए होम स्क्रीन पर जोड़ें।',
      replayWelcome: 'स्वागत स्क्रीन फिर देखें',
    },
  },
  bho: {
    brandName: 'Kisan-Copilot',
    brandSub: 'रउआ के स्मार्ट खेती साथी',
    growTogether: 'संगे आगे बढ़ीं, खुशहाल किसान',
    simpleMode: 'सरल मोड',
    standardMode: 'पूरा मोड',
    welcomeTagline: 'स्मार्ट खेती, खुशहाल किसान',
    welcomeSub: 'रउआ के AI खेती साथी',
    getStarted: 'शुरू करीं',
    nav: {
      dashboard: 'डैशबोर्ड (घर)',
      chat: 'किसान AI बातचीत',
      detect: 'रोग पहचान',
      'crop-advisor': 'फसल सुझाव',
      weather: 'मौसम आ सलाह',
      farm: 'हमार खेत',
      irrigation: 'पटवन सलाह',
      soil: 'माटी आ खाद',
      alerts: 'जोखिम चेतावनी',
      experts: 'मदद आ संसाधन',
      profile: 'हमार प्रोफ़ाइल',
      settings: 'सेटिंग्स',
    },
    mobileNav: {
      home: 'होम',
      chat: 'AI बात',
      detect: 'पहचान',
      weather: 'मौसम',
      farm: 'खेत',
    },
    dashboard: {
      greeting: 'प्रणाम किसान भाई!',
      greetingSub: 'रउआ के खेत के सब जानकारी इहाँ बा।',
      farmDetailsBtn: 'खेत के जानकारी',
      todaysWeather: 'आज के मौसम',
      humidity: 'नमी',
      wind: 'बयार',
      rain: 'बरखा',
      forecastBtn: '7 दिन के हाल',
      cropStatus: 'फसल के हाल',
      healthy: 'बढ़िया',
      attention: 'ध्यान दीं',
      todaysAdvice: 'आज के सलाह (AI से)',
      adviceText: 'गेहूँ के खेत में एह हफ्ता हल्का पटवन करीं आ पत्ता के जांचत रहीं।',
      listenBtn: 'सुनीं',
      stopBtn: 'रोकीं',
      urgentAlert: 'जरूरी खबर',
      alertPreview: 'टमाटर के पत्ता पर पीला दाग लउकत बा। खेत जाके देख लीं।',
      viewDetails: 'आउर जानीं',
      myCrops: 'हमार फसल',
      viewAll: 'सब देखीं',
      stageLabel: 'अवस्था',
      cropDiseaseCheck: 'रोग जांच',
      uploadHint: 'फसल के फोटो खींचीं या डालीं',
      uploadBtn: 'फोटो डालीं',
      kisanHelper: 'किसान साथी',
      helperGreeting: 'बताईं, आज का मदद करीं?',
      askPlaceholder: 'कुछो पूछीं...',
    },
    chat: {
      title: 'किसान AI बातचीत',
      subtitle: 'अपना भाषा में फसल के सही सलाह',
      initialBotGreeting: 'प्रणाम! आज रउआ के का सवाल बा?',
      initialUserQ: 'टमाटर के फसल में पानी कब दीं?',
      initialBotA:
        'रउआ के टमाटर अब फूल दे रहल बा। हाल में बरखा भइल बा त माटी में नमी हो सकेला। पहिले माटी छूके देख लीं तबे पानी दीं।',
      exampleAdvice: 'उदाहरण सलाह',
      speakAnswer: 'जवाब सुनीं',
      stopSpeaking: 'चुप करीं',
      suggestedHeading: 'पूछे लायक सवाल',
      suggested: [
        'पत्ता काहे पीला पड़ रहल बा?',
        'आज दवाई छिड़कल ठीक रही?',
        'कवन खाद डालल जाव?',
      ],
      placeholder: 'इहाँ लिखीं या बोलीं...',
      contextTitle: 'रउआ के खेत के हाल',
      exampleContext: 'उदाहरण जानकारी',
      cropLabel: 'फसल',
      stageLabel: 'अवस्था',
      sowingLabel: 'बोआई के दिन',
      locationLabel: 'जगह',
      conditionsLabel: 'मौसम हाल',
      conditionsValue: 'बढ़ल नमी / हाल के बरखा',
      listening: 'सुनत बानी... बोलीं',
    },
    detect: {
      title: 'रोग पहचान',
      subtitle: 'फसल के बीमारी जांचे खातिर फोटो डालीं।',
      photoPreview: 'फोटो देखीं',
      takePhoto: 'फोटो खींचीं',
      uploadImage: 'फोटो चुनीं',
      readyText: 'जांच खातिर फोटो तैयार बा',
      analyzeBtn: 'फसल जांचीं',
      analyzingBtn: 'जांच होत बा...',
      possibleIssue: 'हो सकेला ई रोग बा',
      exampleConfidence: 'अंदाजा भरोसेमंद',
      sampleMeter: 'नमूना मीटर',
      illustrativeBanner: 'ई बस अंदाजा बा — पक्का जांच खातिर विशेषज्ञ से मिलीं।',
      whyTitle: 'काहे हो सकेला',
      nextStepsTitle: 'का करे के चाहीं',
      monitorTitle: 'नजर रखीं',
      askKisanAI: 'किसान AI से पूछीं',
      farmContext: 'खेत के हाल',
    },
    weather: {
      title: 'मौसम आ सलाह',
      subtitle: 'मौसम देख के खेती के काम बनाईं।',
      todaysWeather: 'आज के मौसम',
      illustrativeBadge: 'उदाहरण मौसम डेटा',
      cropContext: 'फसल हाल',
      recentRain: 'हाल के बरखा',
      forecastTitle: '7 दिन के हाल',
      exampleDataNote: 'उदाहरण डेटा (असली लाइव ना)',
      adviceTitle: 'मौसम के हिसाब से सलाह',
      adviceBadge: 'उदाहरण सलाह',
      irrigation: 'पटवन',
      checkFirst: 'पहिले देखीं',
      irrigationDesc: 'बरखा के बाद माटी के नमी देख के ही पानी दीं।',
      sprayPlanning: 'दवाई छिड़काव',
      checkConditions: 'हवा देखीं',
      sprayDesc: 'छिड़काव से पहिले बयार आ बरखा के पता कर लीं।',
      diseaseRisk: 'रोग के डर',
      monitor: 'नजर रखीं',
      diseaseDesc: 'नमी में पत्ता पर दाग लग सकेला। रोज जांच करीं।',
      askAiCta: 'सही सलाह खातिर किसान AI से पूछीं',
    },
    alerts: {
      title: 'जोखिम चेतावनी',
      subtitle: 'फसल पर आवे वाला खतरा से पहिले से सचेत रहीं।',
      banner: 'उदाहरण चेतावनी · लाइव ना',
      activeAlerts: 'चलत अलर्ट',
      highPriority: 'बड़ खतरा',
      monitor: 'नजर रखीं',
      resolved: 'ठीक भइल',
      all: 'सब',
      viewAdvice: 'सलाह देखीं',
      selectedAlert: 'चुनल अलर्ट',
      warningTitle: 'खतरा के खबर (पक्का बीमारी ना)',
      warningBody: 'अभी के मौसम में रोग लागे के चांस ज्यादा बा। घबराईं मत, बस ध्यान रखीं।',
      whyFlagged: 'काहे चेतावनी दिहल गइल',
      suggestedAction: 'का करीं',
      askAi: 'किसान AI से पूछीं',
      markReviewed: 'देख लिहनी',
      reopenAlert: 'फेर से खोलीं',
    },
    experts: {
      title: 'विशेषज्ञ मदद',
      subtitle: 'बड़ कृषि विशेषज्ञ लोग से भरोसेमंद सलाह लीं',
      yourQuery: 'रउआ के सवाल',
      editQuery: 'सवाल बदलीं',
      suggestedExpert: 'बढ़िया विशेषज्ञ',
      viewAllExperts: 'सब विशेषज्ञ देखीं',
      availableToday: 'आज मिलिहें',
      chooseMode: 'बात करे के तरीका',
      chatMode: 'चैट',
      chatModeSub: '(सबसे बढ़िया)',
      callMode: 'कॉल',
      callModeSub: '(फोन से)',
      videoMode: 'वीडियो कॉल',
      videoModeSub: '(आमने-सामने)',
      startConsultation: 'बात शुरू करीं',
      ongoingTitle: 'चल रहल बात',
      inProgress: 'चालू बा',
      viewChat: 'चैट देखीं',
      savedNote: 'रउआ के सवाल आगे खातिर भी सेव बा।',
      howItWorks: 'ई कइसे काम करेला?',
      howItWorksSub: '4 आसान तरीका में मदद!',
    },
    farm: {
      title: 'हमार खेत',
      subtitle: 'खेत के सब हिसाब-किताब आ फसल के हाल एक जगह',
      totalLand: 'कुल जमीन',
      activeCrops: 'लागल फसल',
      typesSuffix: 'किस्म',
      overallHealth: 'पूरा सेहत',
      cropProfiles: 'फसल के हाल',
      addCrop: 'नया फसल जोड़ीं',
      growthStage: 'फसल के अवस्था',
      expectedHarvest: 'कटाई के समय',
      viewDetails: 'आउर देखीं',
      farmProgress: 'खेत के तरक्की',
      quickInsights: 'जल्दी के बात',
      upcomingTasks: 'आगे के काम',
      viewAll: 'सब देखीं',
    },
    settings: {
      title: 'सेटिंग्स आ भाषा',
      subtitle: 'अपना पसंद के भाषा, जगह आ ऐप इंस्टॉल करीं।',
      languageTitle: 'भाषा चुनीं',
      displayModeTitle: 'देखला के तरीका',
      locationTitle: 'खेत के जगह',
      installTitle: 'ऐप मोबाइल में डालीं',
      installDesc: 'बिना नेट के भी जल्दी खोले खातिर होम स्क्रीन पर जोड़ीं।',
      replayWelcome: 'स्वागत पन्ना फिर देखीं',
    },
  },
};
