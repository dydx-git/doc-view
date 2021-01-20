export const getData = async (postURL) => {
  const response = fetch(postURL, {
    method: 'POST',
    credentials: "include"
  });
  return response;
}