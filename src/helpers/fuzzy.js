export const fuzzy = function(items, key) {
    // Returns a method that you can use to create your own reusable fuzzy search.
  
    return function(query) {
      const words  = query.toLowerCase().split(' ');
  
      return items.filter(function(item) {
        const normalizedTerm = item[key].toLowerCase();
  
        return words.every(function(word) {
          return (normalizedTerm.indexOf(word) > -1);
        });
      });
    };
  };