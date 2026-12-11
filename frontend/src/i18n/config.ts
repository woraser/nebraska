import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

i18next.use(LanguageDetector);

import activity from './locales/zh/activity.json';
import applications from './locales/zh/applications.json';
import channels from './locales/zh/channels.json';
import common from './locales/zh/common.json';
import frequent from './locales/zh/frequent.json';
import groups from './locales/zh/groups.json';
import header from './locales/zh/header.json';
import instances from './locales/zh/instances.json';
import layouts from './locales/zh/layouts.json';
import missing from './locales/zh/missing.json';
import packages from './locales/zh/packages.json';

i18next
  // detect user language https://github.com/i18next/i18next-browser-languageDetector
  .use(initReactI18next)
  // i18next options: https://www.i18next.com/overview/configuration-options
  .init({
    resources: {
      zh: {
        missing,
        activity,
        applications,
        channels,
        common,
        frequent,
        groups,
        header,
        instances,
        layouts,
        packages,
      },
    },
    debug: import.meta.env.NODE_ENV === 'development',
    fallbackLng: 'zh',
    supportedLngs: ['zh'],
    // nonExplicitSupportedLngs: true,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    // https://react.i18next.com/latest/i18next-instance
    // https://www.i18next.com/overview/configuration-options
    react: {
      useSuspense: false, // not needed unless loading from public/locales
      //   bindI18nStore: 'added'
    },
    nsSeparator: '|',
    keySeparator: false,
  });

// https://www.i18next.com/translation-function/formatting
void i18next.changeLanguage('zh');
document.documentElement.lang = 'zh-CN';

i18next.services.formatter?.add('number', (value, lng) => {
  return new Intl.NumberFormat(lng).format(value);
});

i18next.services.formatter?.add('date', (value, lng) => {
  return new Intl.DateTimeFormat(lng, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(value);
});

export default i18next;
