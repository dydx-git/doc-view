export const getData = async (postURL) => {
  const response = await fetch(postURL, {
    method: 'POST',
    credentials: "include"
  });
  return response.json();
}