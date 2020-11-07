export const submitData = async (postURL, body) => {
  if (typeof postURL === 'undefined') {
    console.log('no postURL given');
    return;
  }
  return (async () => {
    const response = await fetch(postURL, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: JSON.stringify(body),
    })
      .then((response) => response.json())
      .then((json) => json)
      .catch((error) => {
        return error;
      });

    return response;
  })();
};
