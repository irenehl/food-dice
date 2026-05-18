import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import es from '@/locales/es.json';
import en from '@/locales/en.json';

const resources = {
  es: { translation: es },
  en: { translation: en },
};

// Get system language, default to Spanish
const systemLanguage = Localization.getLocales()[0]?.languageCode || 'es';
const language = systemLanguage === 'es' || systemLanguage === 'en' ? systemLanguage : 'es';

const instance = i18next;
instance
  .use(initReactI18next)
  .init({
    resources,
    lng: language,
    fallbackLng: 'es',
    compatibilityJSON: 'v3',
    interpolation: {
      escapeValue: false,
    },
  });

export default instance;

