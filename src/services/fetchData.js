export const getData = (postURL) => {
  return (async () => {
    const response = await fetch(postURL, {
      method: 'post',
      headers: new Headers({
        'Authorization': 
      })
    })
      .then((response) => response.json())
      .then((json) => json)
      .catch((error) => {
        return error;
      });
    return response;
  })();
};
