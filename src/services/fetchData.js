export const getData = async (postURL) => {
  return (async () => {
    const response = await fetch(postURL, {
      method: 'POST',
      credentials: "include"
    })
      .then((response) => response.json())
      .then((json) => json)
      .catch((error) => {
        return error;
      });
    return response;
  })();
};