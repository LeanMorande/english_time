// Compatibility entry point for the data modules.
// Existing consumers keep using the same global lexical names and window aliases.
const englishTimeVocabularyData = window.EnglishTimeVocabularyData;
const englishTimeNumberLevelData = window.EnglishTimeNumberLevelData;
const englishTimeGameCatalogData = window.EnglishTimeGameCatalogData;

if (!englishTimeVocabularyData || !englishTimeNumberLevelData || !englishTimeGameCatalogData) {
  throw new Error(
    "English Time data modules must load before js/data.js."
  );
}

const numberEnglishTens = englishTimeVocabularyData.numberEnglishTens;
const numberEnglishHundreds = englishTimeVocabularyData.numberEnglishHundreds;
const numberEnglishUnderTwenty = englishTimeVocabularyData.numberEnglishUnderTwenty;
const numberEnglishName = englishTimeVocabularyData.numberEnglishName;
const numberSpanishTens = englishTimeVocabularyData.numberSpanishTens;
const numberSpanishUnderTwenty = englishTimeVocabularyData.numberSpanishUnderTwenty;
const numberSpanishTwenty = englishTimeVocabularyData.numberSpanishTwenty;
const numberSpanishHundreds = englishTimeVocabularyData.numberSpanishHundreds;
const numberSpanishName = englishTimeVocabularyData.numberSpanishName;
const numberPortugueseTens = englishTimeVocabularyData.numberPortugueseTens;
const numberPortugueseUnderTwenty = englishTimeVocabularyData.numberPortugueseUnderTwenty;
const numberPortugueseHundreds = englishTimeVocabularyData.numberPortugueseHundreds;
const numberPortugueseName = englishTimeVocabularyData.numberPortugueseName;
const WORDS = englishTimeVocabularyData.words;

const englishTimeNumberCatalog = englishTimeNumberLevelData.catalog;
window.EnglishTimeNumberCatalog = englishTimeNumberCatalog;

const englishTimeTopics = englishTimeGameCatalogData.topics;
const englishTimeGames = englishTimeGameCatalogData.games;
window.EnglishTimeGameCatalog = englishTimeGameCatalogData.catalog;
