import fuzzysort from "fuzzysort";

export const fuzzy = function (items, key, itemsString) {
  // Returns a method that you can use to create your own reusable fuzzy search.
  return function (query) {
    const words = query.toLowerCase().split(' ');
    const correctedWords = [];
    words.forEach(word => {
      if (word.length <= 3) {
        correctedWords.push(word);
        return;
      }
      const result = fuzzysort.go(word, itemsString, {
        limit: 1,
        allowTypo: true
      });
      if (result.total > 0) {
        correctedWords.push(result[0].target.toLowerCase().substring(0, word.length));
      } else {
        correctedWords.push(word)
      }
    });
    console.log(correctedWords);
    return items.filter(function (item) {
      const normalizedTerm = item[key].toLowerCase();
      return correctedWords.every(function (word) {
        return (normalizedTerm.indexOf(word) > -1);
      });
    });
  };
};