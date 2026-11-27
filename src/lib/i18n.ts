import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'MedGo',
      tagline: 'Healthcare Solutions on the Go',
      nav: {
        home: 'Home',
        features: 'Features',
        howItWorks: 'How It Works',
        findCare: 'Find Healthcare',
        dashboard: 'Dashboard',
        symptoms: 'Describe Symptoms',
        consultations: 'Consultations',
        doctors: 'Find Doctors',
        facilities: 'Nearby Facilities',
        healthRecords: 'Health Records',
        reminders: 'Reminders',
        emergency: 'Emergency 112/108',
        login: 'Login',
        register: 'Get Started',
        logout: 'Log Out',
        admin: 'Admin Portal',
        demoAccess: 'Demo Login'
      },
      hero: {
        headline: 'Quality Healthcare, Wherever You Are.',
        subheadline:
          'Access doctors, specialists and essential healthcare services through an accessible, offline-first digital healthcare platform designed for every community.',
        ctaPrimary: 'Get Started Now',
        ctaSecondary: 'Find Nearby Healthcare',
        emergencyCall: 'Emergency Medical Help'
      },
      triage: {
        emergencyDetected: 'CRITICAL WARNING SIGN DETECTED',
        emergencySub: 'Your symptoms indicate a potential medical emergency requiring immediate in-person assessment.',
        call112: 'Call 112 (National Emergency)',
        call108: 'Call 108 (Ambulance)',
        findHospital: 'Locate Nearest Emergency Hospital',
        disclaimer: 'Prototype Decision Support: Not a final diagnosis. In an emergency, immediately seek local care.'
      },
      symptomForm: {
        title: 'Smart Symptom Intake',
        step1: 'Primary Symptoms',
        step2: 'Duration & Severity',
        step3: 'Vital Signs (Optional)',
        step4: 'Review & Submit',
        primaryPlaceholder: 'Select or type what you are experiencing...',
        severityMild: 'Mild (Normal daily activity possible)',
        severityModerate: 'Moderate (Noticeably limits activities)',
        severitySevere: 'Severe (Unable to perform daily tasks)',
        submitOnline: 'Submit for Doctor Review',
        submitOffline: 'Save Offline & Queue for Sync',
        savedOfflineSuccess: 'Saved to local device. Will automatically sync once connectivity returns.'
      },
      doctor: {
        workspace: 'Clinical Consultation Workspace',
        triageQueue: 'Patient Triage Queue',
        emergencyTag: 'EMERGENCY',
        priorityTag: 'PRIORITY',
        routineTag: 'ROUTINE',
        assessment: 'Clinical Assessment',
        provisionalDiagnosis: 'Provisional Diagnosis',
        treatmentInstructions: 'Treatment Instructions',
        prescription: 'Prescription',
        referral: 'Specialist Referral',
        submitAssessment: 'Record Clinical Assessment'
      },
      offline: {
        offlineMode: 'Offline Mode Active',
        offlineNotice: 'You are currently offline. MedGo allows full symptom entry, screening, and health records access.',
        pendingSyncCount: '{{count}} requests queued for sync',
        syncNow: 'Sync Now',
        onlineReady: 'Online & Synchronized'
      }
    }
  },
  te: {
    translation: {
      appName: 'మెడ్‌గో (MedGo)',
      tagline: 'ఎక్కడైనా, ఎప్పుడైనా ఆరోగ్య సేవలు',
      nav: {
        home: 'హోమ్',
        features: 'ఫీచర్లు',
        howItWorks: 'ఇది ఎలా పనిచేస్తుంది',
        findCare: 'వైద్యశాలలను కనుగొనండి',
        dashboard: 'డాష్‌బోర్డ్',
        symptoms: 'లక్షణాలు నమోదు చేయండి',
        consultations: 'వైద్య సంప్రదింపులు',
        doctors: 'వైద్యులు',
        facilities: 'సమీప ఆసుపత్రులు',
        healthRecords: 'ఆరోగ్య రికార్డులు',
        reminders: 'మందుల రిమైండర్లు',
        emergency: 'అత్యవసర సహాయం 112/108',
        login: 'లాగిన్',
        register: 'ప్రారంభించండి',
        logout: 'లాగ్ అవుట్',
        admin: 'నిర్వాహక పోర్టల్',
        demoAccess: 'డెమో లాగిన్'
      },
      hero: {
        headline: 'నాణ్యమైన వైద్య సంరక్షణ, మీరు ఎక్కడున్నా సరే.',
        subheadline:
          'ఇంటర్నెట్ లేకపోయినా పనిచేసే డిజిటల్ ప్లాట్‌ఫారమ్ ద్వారా నిపుణులైన వైద్యులను, సమీప ఆసుపత్రులను సులభంగా సంప్రదించండి.',
        ctaPrimary: 'ఇప్పుడే ప్రారంభించండి',
        ctaSecondary: 'సమీప ఆసుపత్రులను కనుగొనండి',
        emergencyCall: 'అత్యవసర వైద్య సహాయం'
      },
      triage: {
        emergencyDetected: 'అత్యవసర ప్రమాద హెచ్చరిక!',
        emergencySub: 'మీ లక్షణాలు తీవ్రమైన ఆరోగ్య అత్యవసర పరిస్థితిని సూచిస్తున్నాయి. వెంటనే సమీప ఆసుపత్రికి వెళ్ళండి.',
        call112: '112 కు కాల్ చేయండి',
        call108: '108 అంబులెన్స్ కాల్',
        findHospital: 'సమీప ఎమర్జెన్సీ ఆసుపత్రి',
        disclaimer: 'గమనిక: ఇది ప్రాథమిక సూచన మాత్రమే, తుది నిర్ధారణ కాదు. అత్యవసర సమయాల్లో ఆలస్యం చేయకండి.'
      },
      symptomForm: {
        title: 'లక్షణాల నమోదు',
        step1: 'ప్రధాన లక్షణాలు',
        step2: 'వ్యవధి & తీవ్రత',
        step3: 'వైద్య సూచికలు (ఐచ్ఛికం)',
        step4: 'సమీక్షించి సమర్పించండి',
        primaryPlaceholder: 'మీ ఆరోగ్య సమస్యను ఎంచుకోండి లేదా టైప్ చేయండి...',
        severityMild: 'స్వల్పం',
        severityModerate: 'మధ్యస్థం',
        severitySevere: 'తీవ్రం',
        submitOnline: 'వైద్యుని సమీక్షకు పంపండి',
        submitOffline: 'ఆఫ్‌లైన్‌లో భద్రపరచండి',
        savedOfflineSuccess: 'మీ పరికరంలో భద్రపరచబడింది. ఇంటర్నెట్ రాగానే డాక్టర్‌కు చేరుతుంది.'
      },
      doctor: {
        workspace: 'క్లినికల్ సంప్రదింపు వర్క్‌స్పేస్',
        triageQueue: 'రోగుల ప్రాధాన్యత జాబితా',
        emergencyTag: 'అత్యవసరం',
        priorityTag: 'ప్రాధాన్యత',
        routineTag: 'సాధారణం',
        assessment: 'వైద్య నిర్ధారణ & చికిత్స',
        provisionalDiagnosis: 'తాత్కాలిక నిర్ధారణ',
        treatmentInstructions: 'చికిత్స సూచనలు',
        prescription: 'మందుల చీటి (Prescription)',
        referral: 'నిపుణుల సిఫార్సు',
        submitAssessment: 'వైద్యుల నివేదికను సమర్పించండి'
      },
      offline: {
        offlineMode: 'ఆఫ్‌లైన్ మోడ్ సక్రియం',
        offlineNotice: 'ఇంటర్నెట్ లేదు. లక్షణాలు రాయడం, అత్యవసర సాయం, పాత రికార్డులను ఎప్పుడైనా చూడవచ్చు.',
        pendingSyncCount: '{{count}} అభ్యర్థనలు సమకాలీకరణ కోసం వేచి ఉన్నాయి',
        syncNow: 'ఇప్పుడే సింక్ చేయండి',
        onlineReady: 'ఆన్‌లైన్ సిద్ధంగా ఉంది'
      }
    }
  },
  hi: {
    translation: {
      appName: 'मेड्गो (MedGo)',
      tagline: 'हर कदम पर स्वास्थ्य समाधान',
      nav: {
        home: 'होम',
        features: 'विशेषताएं',
        howItWorks: 'यह कैसे काम करता है',
        findCare: 'स्वास्थ्य केंद्र खोजें',
        dashboard: 'डैशबोर्ड',
        symptoms: 'लक्षण बताएं',
        consultations: 'परामर्श',
        doctors: 'डॉक्टर खोजें',
        facilities: 'निकटतम अस्पताल',
        healthRecords: 'स्वास्थ्य रिकॉर्ड',
        reminders: 'दवा रिमाइंडर',
        emergency: 'आपातकालीन 112/108',
        login: 'लॉग इन',
        register: 'शुरू करें',
        logout: 'लॉग आउट',
        admin: 'प्रशासक पोर्टल',
        demoAccess: 'डेमो लॉगिन'
      },
      hero: {
        headline: 'गुणवत्तापूर्ण स्वास्थ्य सेवा, आप जहां भी हों।',
        subheadline:
          'इंटरनेट न होने पर भी काम करने वाले डिजिटल प्लेटफॉर्म के जरिए विशेषज्ञ डॉक्टरों और नजदीकी अस्पतालों से तुरंत जुड़ें।',
        ctaPrimary: 'अभी शुरू करें',
        ctaSecondary: 'निकटतम अस्पताल खोजें',
        emergencyCall: 'आपातकालीन सहायता'
      },
      triage: {
        emergencyDetected: 'आपातकालीन चेतावनी संकेत!',
        emergencySub: 'आपके लक्षण गंभीर आपातकालीन स्थिति का संकेत देते हैं। तुरंत स्थानीय अस्पताल पहुंचें।',
        call112: '112 डायल करें',
        call108: '108 एम्बुलेंस डायल करें',
        findHospital: 'निकटतम आपातकालीन अस्पताल',
        disclaimer: 'सूचना: यह केवल प्रारंभिक स्क्रीनिंग है, डॉक्टर का विकल्प नहीं।'
      },
      symptomForm: {
        title: 'लक्षण प्रविष्टि',
        step1: 'मुख्य लक्षण',
        step2: 'अवधि और गंभीरता',
        step3: 'वाइटल्स (वैकल्पिक)',
        step4: 'समीक्षा और सबमिट',
        primaryPlaceholder: 'अपने लक्षणों का चयन करें या लिखें...',
        severityMild: 'हल्का',
        severityModerate: 'मध्यम',
        severitySevere: 'गंभीर',
        submitOnline: 'डॉक्टर को भेजें',
        submitOffline: 'ऑफ़लाइन सहेजें',
        savedOfflineSuccess: 'फ़ोन में सुरक्षित हो गया। इंटरनेट आते ही डॉक्टर को भेज दिया जाएगा।'
      },
      doctor: {
        workspace: 'क्लिनिकल परामर्श कार्यक्षेत्र',
        triageQueue: 'मरीज़ प्राथमिकता कतार',
        emergencyTag: 'आपातकाल',
        priorityTag: 'प्राथमिकता',
        routineTag: 'सामान्य',
        assessment: 'क्लिनिकल मूल्यांकन',
        provisionalDiagnosis: 'संभावित निदान',
        treatmentInstructions: 'उपचार निर्देश',
        prescription: 'दवा का पर्चा',
        referral: 'विशेषज्ञ रेफरल',
        submitAssessment: 'मूल्यांकन दर्ज करें'
      },
      offline: {
        offlineMode: 'ऑफ़लाइन मोड सक्रिय',
        offlineNotice: 'आप ऑफ़लाइन हैं। आप अभी भी लक्षण लिख सकते हैं और रिकॉर्ड देख सकते हैं।',
        pendingSyncCount: '{{count}} अनुरोध सिंक की प्रतीक्षा में',
        syncNow: 'अभी सिंक करें',
        onlineReady: 'ऑनलाइन सक्रिय'
      }
    }
  }
};

const savedLanguage = localStorage.getItem('medgo_language') || 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export default i18n;
